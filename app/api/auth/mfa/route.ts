import { NextResponse } from "next/server";
import { getSessionUser, revokeAllSessions, verifyPassword, createSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { errorResponse } from "@/lib/http";
import { decryptSecret, encryptSecret } from "@/lib/cryptoVault";
import { checkRateLimit } from "@/lib/rateLimit";
import { buildOtpAuthUri, generateRecoveryCodes, generateTotpSecret, verifyTotp } from "@/lib/totp";
import { logger } from "@/lib/logger";

/**
 * Multi-factor authentication (TOTP) management for the signed-in user.
 *
 *   GET    → { mfaEnabled, recoveryCodesRemaining }
 *   POST   { action: "setup" }                 → new pending secret + otpauth:// URI
 *   POST   { action: "enable", code }          → activates MFA, returns one-time recovery codes
 *   POST   { action: "regenerate", code }      → new recovery codes
 *   DELETE { password, code }                  → disables MFA (requires password + current code)
 */

type MfaUser = {
  id: string;
  email: string;
  passwordHash: string;
  mfaEnabled?: boolean | null;
  mfaSecret?: string | null;
  mfaRecoveryCodes?: string | null;
};

function mfaFailure(error: unknown) {
  logger.error("auth.mfa_error", { error });
  if (error instanceof Error && error.message.startsWith("Missing or weak encryption secret")) {
    return errorResponse(
      "Two-factor authentication isn't available yet: the server's encryption key is not configured. Please contact your administrator.",
      503,
    );
  }
  return errorResponse("MFA request failed. Please try again.", 500);
}

async function requireUser() {
  const user = (await getSessionUser()) as MfaUser | null;
  return user;
}

export async function GET() {
  const user = await requireUser();
  if (!user) return errorResponse("Unauthorized", 401);
  const codes = user.mfaRecoveryCodes ? (JSON.parse(user.mfaRecoveryCodes) as string[]) : [];
  return NextResponse.json({
    mfaEnabled: Boolean(user.mfaEnabled),
    recoveryCodesRemaining: user.mfaEnabled ? codes.length : 0,
  });
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    if (!user) return errorResponse("Unauthorized", 401);
    if (!(await checkRateLimit(`mfa:${user.id}`, 10, 5 * 60)).success) {
      return errorResponse("Too many attempts. Please wait a few minutes.", 429);
    }

    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    const action = body?.action;
    const code = typeof body?.code === "string" ? body.code.trim() : "";

    if (action === "setup") {
      if (user.mfaEnabled) return errorResponse("MFA is already enabled. Disable it first to re-enroll.", 409);
      const secret = generateTotpSecret();
      await db.user.update({ where: { id: user.id }, data: { mfaSecret: encryptSecret(secret), mfaEnabled: false } });
      return NextResponse.json({ secret, otpauthUri: buildOtpAuthUri(secret, user.email) });
    }

    if (action === "enable") {
      if (user.mfaEnabled) return errorResponse("MFA is already enabled.", 409);
      if (!user.mfaSecret) return errorResponse("Start MFA setup first.", 400);
      if (!verifyTotp(decryptSecret(user.mfaSecret), code)) {
        return errorResponse("That code didn't match. Check your device clock and try again.", 400);
      }
      const recovery = generateRecoveryCodes();
      await db.user.update({
        where: { id: user.id },
        data: { mfaEnabled: true, mfaRecoveryCodes: JSON.stringify(recovery.hashed) },
      });
      // Rotate sessions: other devices must sign in again with MFA.
      await revokeAllSessions(user.id);
      await createSession(user.id);
      logger.audit("auth.mfa_enabled", { metadata: { userId: user.id } });
      return NextResponse.json({ mfaEnabled: true, recoveryCodes: recovery.plain });
    }

    if (action === "regenerate") {
      if (!user.mfaEnabled || !user.mfaSecret) return errorResponse("MFA is not enabled.", 400);
      if (!verifyTotp(decryptSecret(user.mfaSecret), code)) return errorResponse("Invalid authentication code.", 400);
      const recovery = generateRecoveryCodes();
      await db.user.update({ where: { id: user.id }, data: { mfaRecoveryCodes: JSON.stringify(recovery.hashed) } });
      return NextResponse.json({ recoveryCodes: recovery.plain });
    }

    return errorResponse("Unknown action.", 400);
  } catch (error) {
    return mfaFailure(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await requireUser();
    if (!user) return errorResponse("Unauthorized", 401);
    if (!(await checkRateLimit(`mfa:${user.id}`, 10, 5 * 60)).success) {
      return errorResponse("Too many attempts. Please wait a few minutes.", 429);
    }
    if (!user.mfaEnabled || !user.mfaSecret) return errorResponse("MFA is not enabled.", 400);

    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    const password = typeof body?.password === "string" ? body.password : "";
    const code = typeof body?.code === "string" ? body.code.trim() : "";
    if (!(await verifyPassword(password, user.passwordHash)) || !verifyTotp(decryptSecret(user.mfaSecret), code)) {
      return errorResponse("Password or authentication code is incorrect.", 400);
    }

    await db.user.update({
      where: { id: user.id },
      data: { mfaEnabled: false, mfaSecret: null, mfaRecoveryCodes: null },
    });
    await revokeAllSessions(user.id);
    await createSession(user.id);
    logger.audit("auth.mfa_disabled", { metadata: { userId: user.id } });
    return NextResponse.json({ mfaEnabled: false });
  } catch (error) {
    return mfaFailure(error);
  }
}
