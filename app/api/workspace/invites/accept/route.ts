import { NextResponse } from "next/server";
import { InvitationStatus } from "@prisma/client";
import { createSession, hashPassword, revokeAllSessions, validatePasswordStrength, verifyPassword } from "@/lib/auth";
import { db } from "@/lib/db";
import { hashToken } from "@/lib/tokens";
import { errorResponse } from "@/lib/http";
import { checkRateLimit, getClientIp, RATE_LIMITS } from "@/lib/rateLimit";

export async function POST(request: Request) {
  try {
    // Public, token-authenticated endpoint: throttle token guessing.
    const rl = await checkRateLimit(
      `invite-accept:${getClientIp(request)}`,
      RATE_LIMITS.AUTH.limit,
      RATE_LIMITS.AUTH.windowSeconds,
    );
    if (!rl.success) return errorResponse("Too many attempts. Please try again later.", 429);

    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body !== "object") return errorResponse("Invalid request body.", 400);

    const { token, name, password } = body as Record<string, unknown>;
    if (typeof token !== "string" || !token.trim() || token.length > 256) {
      return errorResponse("Invitation token is required.", 400);
    }
    if (typeof password !== "string" || password.length > 256) {
      return errorResponse("Password is required.", 400);
    }

    const tokenHash = hashToken(token.trim());
    const invitation = await db.invitation.findUnique({
      where: { tokenHash },
      include: { organization: true },
    });

    if (!invitation || invitation.status !== InvitationStatus.PENDING) {
      return errorResponse("This invitation is invalid or has already been used.", 400);
    }

    if (invitation.expiresAt < new Date()) {
      await db.invitation.update({
        where: { id: invitation.id },
        data: { status: InvitationStatus.EXPIRED },
      });
      return errorResponse("This invitation has expired. Please ask the administrator to invite you again.", 410);
    }

    if (name !== undefined && name !== null && (typeof name !== "string" || name.length > 100)) {
      return errorResponse("Name must be 100 characters or fewer.", 400);
    }
    const displayName = typeof name === "string" && name.trim().length > 0 ? name.replace(/[<>]/g, "").trim() : null;

    // Check if a user with this email already exists in system
    let user = await db.user.findUnique({
      where: { email: invitation.email },
    });

    if (user) {
      // Existing account: the person must prove they own it with their CURRENT password.
      // (Previously the invite silently overwrote the password — anyone holding an invite link
      // for an existing email could take over that account.)
      if (!(await verifyPassword(password, user.passwordHash))) {
        return errorResponse(
          "An account with this email already exists. Enter your existing ForgeFlow password to join this workspace.",
          401,
        );
      }
      if (user.organizationId !== invitation.organizationId && user.role === "OWNER") {
        return errorResponse(
          "You own another ForgeFlow workspace. Transfer ownership there before joining a different workspace.",
          409,
        );
      }
      user = await db.user.update({
        where: { id: user.id },
        data: {
          organizationId: invitation.organizationId,
          role: invitation.role,
          name: displayName || user.name,
          emailVerified: new Date(),
        },
        include: { organization: true },
      });
      // Role/tenant changed: end sessions that carried the old context.
      await revokeAllSessions(user.id);
    } else {
      const strengthError = validatePasswordStrength(password, invitation.email);
      if (strengthError) return errorResponse(strengthError, 400);
      const passwordHash = await hashPassword(password);
      // Create new team user
      user = await db.user.create({
        data: {
          email: invitation.email,
          name: displayName,
          passwordHash,
          role: invitation.role,
          organizationId: invitation.organizationId,
          emailVerified: new Date(),
        },
        include: { organization: true },
      });
    }

    // Mark invitation accepted
    await db.invitation.update({
      where: { id: invitation.id },
      data: { status: InvitationStatus.ACCEPTED },
    });

    // Create session and log in. Accounts with 2FA must go through the normal sign-in instead,
    // otherwise an invite link plus password would bypass the second factor.
    const requiresSignIn = user.mfaEnabled;
    if (!requiresSignIn) await createSession(user.id);

    // Audit log
    await db.auditLog.create({
      data: {
        organizationId: invitation.organizationId,
        userId: user.id,
        action: "INVITATION_ACCEPTED",
        resourceType: "User",
        resourceId: user.id,
        metadataJson: JSON.stringify({ email: user.email, role: invitation.role }),
      },
    });

    const org = await db.organization.findUnique({
      where: { id: invitation.organizationId },
    });

    return NextResponse.json({
      success: true,
      requiresSignIn,
      message: `You have successfully joined ${org?.name ?? "the organization"}.${requiresSignIn ? " Sign in with your two-factor code to continue." : ""}`,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        organization: {
          id: org?.id ?? user.organizationId,
          name: org?.name ?? "Enterprise Tenant",
          plan: org?.plan ?? "enterprise",
        },
      },
    });
  } catch (error) {
    console.error("Accept invite error:", error);
    return errorResponse("Failed to accept invitation. Please try again.", 500);
  }
}
