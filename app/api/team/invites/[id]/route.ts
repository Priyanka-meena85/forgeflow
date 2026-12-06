import { NextRequest, NextResponse } from "next/server";
import { getSession, canManageTeam } from "@/lib/auth";
import { revokeTeamInvitation } from "@/lib/team";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!canManageTeam(session.user)) {
      return NextResponse.json({ error: "Only Owners and Admins can revoke invitations." }, { status: 403 });
    }

    const { id } = await params;
    if (!id || id.length > 100) {
      return NextResponse.json({ error: "Invalid invitation id." }, { status: 400 });
    }
    const orgId = session.user.organizationId || "seed-org-industrial";

    await revokeTeamInvitation({
      invitationId: id,
      organizationId: orgId,
      revokedByUserId: session.user.id,
    });

    return NextResponse.json({
      success: true,
      message: "Invitation revoked successfully.",
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "";
    if (message.includes("not found")) {
      return NextResponse.json({ error: "Invitation not found." }, { status: 404 });
    }
    console.error("[team/invites] DELETE failed:", err);
    return NextResponse.json({ error: "Failed to revoke invitation" }, { status: 500 });
  }
}
