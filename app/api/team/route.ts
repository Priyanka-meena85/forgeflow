import { NextRequest, NextResponse } from "next/server";
import { getSession, canManageTeam } from "@/lib/auth";
import { getOrganizationTeam, inviteTeamMember } from "@/lib/team";
import { UserRole } from "@prisma/client";
import { isValidEmail } from "@/lib/validation";

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const orgId = session.user.organizationId || "seed-org-industrial";
    const team = await getOrganizationTeam(orgId, session.user.id);

    return NextResponse.json({
      success: true,
      members: team.members,
      invitations: team.invitations,
    });
  } catch (err: unknown) {
    console.error("[team] GET failed:", err);
    return NextResponse.json({ error: "Failed to fetch team members" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Only OWNER and ADMIN can invite
    if (!canManageTeam(session.user)) {
      return NextResponse.json({ error: "Only Organization Owners and Admins can invite team members." }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    const { email, role } = (body && typeof body === "object" ? body : {}) as { email?: unknown; role?: unknown };

    if (typeof email !== "string" || !isValidEmail(email)) {
      return NextResponse.json({ error: "Valid email address is required." }, { status: 400 });
    }

    const validRoles: UserRole[] = [UserRole.REVIEWER, UserRole.AUTHOR, UserRole.ADMIN];
    const targetRole = validRoles.includes(role as UserRole) ? (role as UserRole) : UserRole.REVIEWER;

    const orgId = session.user.organizationId || "seed-org-industrial";
    const orgName = (session.user as { organizationName?: string; organization?: { name?: string } }).organizationName ||
      (session.user as { organizationName?: string; organization?: { name?: string } }).organization?.name ||
      "Industrial Reliability Systems";

    const result = await inviteTeamMember({
      organizationId: orgId,
      organizationName: orgName,
      invitedByUserId: session.user.id,
      invitedByUserName: session.user.name || session.user.email,
      email,
      role: targetRole,
    });

    return NextResponse.json({
      success: true,
      message: `Invitation successfully dispatched to ${email}`,
      invitationId: result.invitationId,
      emailSent: result.emailSent,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "";
    if (message.includes("already a member")) {
      return NextResponse.json({ error: "That user is already a member of this workspace." }, { status: 409 });
    }
    console.error("[team] POST invite failed:", err);
    return NextResponse.json({ error: "Failed to invite team member" }, { status: 500 });
  }
}
