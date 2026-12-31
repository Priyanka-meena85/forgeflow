import { NextResponse } from "next/server";
import { Prisma, UserRole } from "@prisma/client";
import { hashPassword, validatePasswordStrength } from "@/lib/auth";
import { db } from "@/lib/db";
import { sendAccountExistsEmail, sendVerificationEmail } from "@/lib/email";
import { generateSecureToken } from "@/lib/tokens";
import { errorResponse } from "@/lib/http";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

type RegisterTx = {
  organization: {
    create: (args: { data: { name: string } }) => Promise<{ id: string; name: string; plan?: string }>;
  };
  user: {
    create: (args: {
      data: {
        email: string;
        name?: string | null;
        passwordHash: string;
        organizationId: string;
        role: UserRole;
        verificationRequired?: boolean;
      };
      include?: { organization: boolean };
    }) => Promise<{
      id: string;
      email: string;
      name?: string | null;
      role: UserRole;
      emailVerified: Date | null;
      organizationId: string;
      organization?: { id: string; name: string; plan: string } | null;
    }>;
  };
};

/** One reply for new and existing emails, so signup cannot be used to discover accounts. */
function accepted() {
  const verify = Boolean(process.env.RESEND_API_KEY?.trim());
  return NextResponse.json({
    ok: true,
    message: verify
      ? "Check your email to finish setting up your account."
      : "Your request was received. Sign in to continue.",
  });
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rateCheck = await checkRateLimit(`register:${ip}`, 5, 60);
    if (!rateCheck.success) {
      return errorResponse("Too many registration requests. Please wait a minute before trying again.", 429);
    }

    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body !== "object") return errorResponse("Invalid request body.", 400);

    const { email, password, companyName } = body as Record<string, unknown>;
    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof password !== "string" ||
      typeof companyName !== "string" ||
      companyName.trim().length < 2 ||
      companyName.trim().length > 100
    ) {
      return errorResponse("Enter a valid email address and company name.", 400);
    }
    const strengthError = validatePasswordStrength(password, email);
    if (strengthError) return errorResponse(strengthError, 400);

    const normalizedEmail = email.trim().toLowerCase();
    const passwordHash = await hashPassword(password);

    const emailConfigured = Boolean(process.env.RESEND_API_KEY?.trim());
    if (await db.user.findUnique({ where: { email: normalizedEmail } })) {
      await sendAccountExistsEmail(normalizedEmail);
      return accepted();
    }

    const user = await (db as unknown as { $transaction: <T>(fn: (tx: RegisterTx) => Promise<T>) => Promise<T> }).$transaction(async (tx: RegisterTx) => {
      const organization = await tx.organization.create({
        data: { name: companyName.trim() },
      });
      return tx.user.create({
        data: {
          email: normalizedEmail,
          name: companyName.trim(),
          passwordHash,
          organizationId: organization.id,
          role: UserRole.OWNER,
          verificationRequired: emailConfigured,
        },
        include: { organization: true },
      });
    });

    // Create Email Verification Token (24 hours expiry)
    const { token, tokenHash } = generateSecureToken();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await db.verificationToken.create({
      data: {
        tokenHash,
        userId: user.id,
        email: user.email,
        expiresAt,
      },
    });

    await sendVerificationEmail({ to: user.email, token, name: companyName });

    return accepted();
  } catch (error) {
    if (
      (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") ||
      (Boolean(error) && typeof error === "object" && (error as { code?: string }).code === "P2002")
    ) {
      return accepted(); // lost a race with a signup for the same email
    }
    console.error("Register error:", error);
    return errorResponse(
      "Failed to create workspace. Please try again.",
      500,
    );
  }
}
