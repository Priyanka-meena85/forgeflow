import { db } from "@/lib/db";
import { isEngineerReviewer } from "@/lib/auth";

/** Turns a team member's email into the userId a reviewer profile is bound to. */
export async function resolveReviewerUser(
  email: unknown,
  organizationId: string,
  reviewerId?: string,
): Promise<{ userId: string } | { error: string }> {
  if (typeof email !== "string" || !email.trim()) return { error: "A team member email is required." };
  const member = await db.user.findUnique({ where: { email: email.trim().toLowerCase() } });
  if (!member || member.organizationId !== organizationId) return { error: "No team member has that email." };
  if (!isEngineerReviewer(member.role)) return { error: "That team member needs the Reviewer or Admin role." };
  const profiles = await db.expertReviewer.findMany({ where: { organizationId } });
  if (profiles.some((p) => p.userId === member.id && p.id !== reviewerId)) {
    return { error: "That team member already has a reviewer profile." };
  }
  return { userId: member.id };
}
