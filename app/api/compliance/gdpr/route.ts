import { NextRequest, NextResponse } from "next/server";
import { getSession, isOrgAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!isOrgAdmin(session.user.role)) {
      return NextResponse.json({ error: "Only Owners and Admins can export tenant data." }, { status: 403 });
    }

    const orgId = session.user.organizationId || "seed-org-industrial";
    const org = await db.organization.findUnique({ where: { id: orgId } });
    const users = await db.user.findMany({ where: { organizationId: orgId } });
    const drafts = await db.draft.findMany({ where: { organizationId: orgId } });

    const exportBundle = {
      exportTimestamp: new Date().toISOString(),
      complianceStandard: "GDPR Article 20 / CCPA Right to Portability",
      organization: org,
      teamMembers: users.map((u) => ({ id: u.id, email: u.email, name: u.name, role: u.role })),
      specifications: drafts.map((d) => ({
        id: d.id,
        title: d.title,
        keyword: d.keyword,
        status: d.status,
        createdAt: d.createdAt,
      })),
    };

    return new NextResponse(JSON.stringify(exportBundle, null, 2), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="forgeflow-tenant-export-${orgId}.json"`,
      },
    });
  } catch (err: unknown) {
    console.error("[api/compliance/gdpr] Request failed:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "OWNER") {
      return NextResponse.json({ error: "Only the organization Owner can request a permanent data purge." }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const { confirmationText } = (body || {}) as { confirmationText?: unknown };

    if (confirmationText !== "CONFIRM_PERMANENT_PURGE") {
      return NextResponse.json(
        { error: "Confirmation text must match 'CONFIRM_PERMANENT_PURGE' to execute Article 17 Right to be Forgotten." },
        { status: 400 },
      );
    }

    const orgId = session.user.organizationId || "seed-org-industrial";

    await recordAuditLog({
      organizationId: orgId,
      userId: session.user.id,
      userRole: session.user.role,
      action: "GDPR_ARTICLE_17_ERASURE_REQUESTED",
      resourceType: "ORGANIZATION",
      resourceId: orgId,
      metadata: { initiatedBy: session.user.email },
      details: { summary: "Erasure requested under GDPR Article 17. Data has not been deleted yet." },
    });

    return NextResponse.json({
      success: true,
      message: "Your erasure request has been recorded. No data has been deleted yet; it must be processed manually.",
      status: "REQUESTED",
    });
  } catch (err: unknown) {
    console.error("[api/compliance/gdpr] Request failed:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
