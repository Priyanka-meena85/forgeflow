import { NextResponse } from "next/server";
import { hashPassword, revokeAllSessions, validatePasswordStrength } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { db } from "@/lib/db";
import { hashToken } from "@/lib/tokens";
import { errorResponse } from "@/lib/http";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (!(await checkRateLimit(`reset:${ip}`, 10, 15 * 60)).success) {
      return errorResponse("Too many attempts. Please wait a few minutes and try again.", 429);
    }

    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body !== "object") return errorResponse("Invalid request body.", 400);

    const { token, newPassword } = body as Record<string, unknown>;
    if (typeof token !== "string" || !token.trim()) {
      return errorResponse("Reset token is required.", 400);
    }
    if (typeof newPassword !== "string") {
      return errorResponse("A new password is required.", 400);
    }
    const strengthError = validatePasswordStrength(newPassword);
    if (strengthError) return errorResponse(strengthError, 400);

    const tokenHash = hashToken(token.trim());
    const resetRecord = await db.passwordResetToken.findUnique({
      where: { tokenHash },
    });

    if (!resetRecord) {
      return errorResponse("This password reset link is invalid or has already been used.", 400);
    }

    if (resetRecord.expiresAt < new Date()) {
      await db.passwordResetToken.delete({ where: { id: resetRecord.id } });
      return errorResponse("This password reset link has expired. Please request a new one.", 410);
    }

    const passwordHash = await hashPassword(newPassword);

    // Single use: whoever deletes the row wins, so two concurrent requests cannot both succeed.
    const claimed = await db.passwordResetToken.deleteMany({ where: { userId: resetRecord.userId } });
    if (claimed.count === 0) {
      return errorResponse("This password reset link is invalid or has already been used.", 400);
    }

    // Update password
    const user = await db.user.update({
      where: { id: resetRecord.userId },
      data: { emailVerified: new Date(), passwordHash, passwordChangedAt: new Date() },
      include: { organization: true },
    });

    // Invalidate all existing sessions for this user (security standard)
    await revokeAllSessions(user.id);

    // Audit log
    await db.auditLog.create({
      data: {
        organizationId: user.organizationId,
        userId: user.id,
        action: "PASSWORD_RESET_SUCCESS",
        resourceType: "User",
        resourceId: user.id,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Password has been successfully updated. You may now sign in with your new credentials.",
    });
  } catch (error) {
    console.error("Reset password error:", error);
    return errorResponse(
      "Failed to reset password. Please try again.",
      500,
    );
  }
}
