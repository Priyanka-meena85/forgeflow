import { NextResponse } from "next/server";
import { getSession, isOrgAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { verifyChain, type ChainRow } from "@/lib/auditChain";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!isOrgAdmin(session.user.role)) {
      return NextResponse.json({ error: "Only Owners and Admins can view the audit chain." }, { status: 403 });
    }

    const rows = (await db.auditLog.findMany({
      where: { organizationId: session.user.organizationId, seq: { not: null } },
      orderBy: { seq: "asc" },
    })) as ChainRow[];

    return NextResponse.json({
      success: true,
      integrity: { ...verifyChain(rows), totalEntries: rows.length, verifiedAt: new Date().toISOString() },
      keyed: Boolean(process.env.AUDIT_CHAIN_SECRET),
      headHash: rows.at(-1)?.hash ?? null,
      recentEntries: rows.slice(-10).map((r) => ({ seq: r.seq, action: r.action, resourceType: r.resourceType, createdAt: r.createdAt, hash: r.hash })),
    });
  } catch (err: unknown) {
    console.error("[api/compliance/audit-verify] Request failed:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
