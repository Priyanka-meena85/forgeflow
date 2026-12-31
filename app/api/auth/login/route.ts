import { sendVerificationEmail } from "@/lib/email";
import { generateSecureToken } from "@/lib/tokens";
import { NextResponse, after } from "next/server";
import { createSession, isUserDisabled, verifyPasswordOrDummy } from "@/lib/auth";
import { db } from "@/lib/db";
import { errorResponse } from "@/lib/http";
import { checkRateLimit, clearFailures, getClientIp, getFailureCount, RATE_LIMITS, recordFailure } from "@/lib/rateLimit";
import { decryptSecret } from "@/lib/cryptoVault";
import { consumeRecoveryCode, verifyTotp } from "@/lib/totp";
import { logger } from "@/lib/logger";

// Per-account lockout: 5 failed attempts per 15 minutes, independent of client IP
// (stops distributed credential stuffing against a single account).
const ACCOUNT_LIMIT = 5;
const ACCOUNT_WINDOW_SECONDS = 15 * 60;

type LoginUser = {
  id: string;
  email: string;
  name: string | null;
  role: string;
  passwordHash: string;
  emailVerified: Date | string | null;
  organizationId: string;
  verificationRequired?: boolean | null;
  mfaEnabled?: boolean | null;
  mfaSecret?: string | null;
  mfaRecoveryCodes?: string | null;
  deactivatedAt?: Date | null;
  deletedAt?: Date | null;
  organization?: {
    id: string;
    name: string;
    plan: string;
    industry?: string | null;
    website?: string | null;
  } | null;
};

async function resendVerification(userId: string, email: string) {
  try {
    if (!(await checkRateLimit(`resend-verify:${userId}`, 3, 60 * 60)).success) return;
    await db.verificationToken.deleteMany({ where: { userId } });
    const { token, tokenHash } = generateSecureToken();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await db.verificationToken.create({ data: { tokenHash, userId, email, expiresAt } });
    await sendVerificationEmail({ to: email, token, name: email });
  } catch (error) {
    console.error("Could not resend verification email:", error);
  }
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rateCheck = await checkRateLimit(`login:${ip}`, RATE_LIMITS.AUTH.limit, RATE_LIMITS.AUTH.windowSeconds);
    if (!rateCheck.success) {
      return errorResponse("Too many login attempts. Please wait a minute before trying again.", 429);
    }

    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body !== "object") return errorResponse("Invalid request body.", 400);
    const { email, password, mfaCode } = body as Record<string, unknown>;
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      email.length > 254 ||
      password.length > 256
    ) {
      return errorResponse("Email and password are required.", 400);
    }

    const normalizedEmail = email.trim().toLowerCase();
    const accountKey = `login-account:${normalizedEmail}`;
    if ((await getFailureCount(accountKey)) >= ACCOUNT_LIMIT) {
      return errorResponse(
        "This account is temporarily locked after repeated failed sign-in attempts. Try again in 15 minutes or reset your password.",
        429,
      );
    }

    const user = (await db.user.findUnique({
      where: { email: normalizedEmail },
      include: { organization: true },
    })) as LoginUser | null;

    const passwordOk = await verifyPasswordOrDummy(password, user?.passwordHash);
    // An unverified signup is answered exactly like a wrong password (see register).
    const unverified = Boolean(user?.verificationRequired && !user.emailVerified);
    if (user && passwordOk && unverified) {
      // Sent after the response, so the reply and its timing match a wrong password.
      after(() => resendVerification(user.id, user.email));
    }
    if (!user || !passwordOk || unverified) {
      await recordFailure(accountKey, ACCOUNT_WINDOW_SECONDS);
      logger.warn("auth.login_failed", { metadata: { ip, reason: user ? "bad_password" : "unknown_email" } });
      return errorResponse("Email or password is incorrect. If you just signed up, check your email for the verification link.", 401);
    }

    if (isUserDisabled(user)) {
      // Only revealed after a correct password, so it doesn't enable account enumeration.
      return errorResponse("This account has been deactivated by your organization's administrator.", 403);
    }

    // Multi-factor authentication (TOTP or one-time recovery code)
    if (user.mfaEnabled && user.mfaSecret) {
      if (typeof mfaCode !== "string" || !mfaCode.trim()) {
        return NextResponse.json(
          { mfaRequired: true, error: "Enter the 6-digit code from your authenticator app." },
          { status: 401 },
        );
      }
      const code = mfaCode.trim();
      let mfaOk = verifyTotp(decryptSecret(user.mfaSecret), code);

      if (!mfaOk && !/^\d{6}$/.test(code) && user.mfaRecoveryCodes) {
        const hashed = JSON.parse(user.mfaRecoveryCodes) as string[];
        const remaining = consumeRecoveryCode(code, hashed);
        if (remaining) {
          mfaOk = true;
          await db.user.update({
            where: { id: user.id },
            data: { mfaRecoveryCodes: JSON.stringify(remaining) },
          });
          logger.info("auth.mfa_recovery_code_used", { metadata: { userId: user.id, remaining: remaining.length } });
        }
      }

      if (!mfaOk) {
        await recordFailure(accountKey, ACCOUNT_WINDOW_SECONDS);
        logger.warn("auth.mfa_failed", { metadata: { userId: user.id, ip } });
        return NextResponse.json(
          { mfaRequired: true, error: "Invalid authentication code. Please try again." },
          { status: 401 },
        );
      }
    }

    await clearFailures(accountKey);
    await createSession(user.id);
    logger.info("auth.login_success", { metadata: { userId: user.id, mfa: Boolean(user.mfaEnabled) } });

    const emailVerified =
      user.emailVerified instanceof Date
        ? user.emailVerified.toISOString()
        : user.emailVerified ?? null;

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        emailVerified,
        mfaEnabled: Boolean(user.mfaEnabled),
        organization: {
          id: user.organization?.id ?? user.organizationId,
          name: user.organization?.name ?? "Enterprise Tenant",
          plan: user.organization?.plan ?? "free",
          industry: user.organization?.industry ?? null,
          website: user.organization?.website ?? null,
        },
      },
    });
  } catch (error) {
    logger.error("auth.login_error", { error });
    return errorResponse("Authentication failed. Please try again.", 500);
  }
}
