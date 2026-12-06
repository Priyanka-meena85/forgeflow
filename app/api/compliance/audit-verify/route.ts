import { NextResponse } from "next/server";
import { getSession, isOrgAdmin } from "@/lib/auth";
import { verifyChainIntegrity, getAuditChain } from "@/lib/tamperAudit";

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!isOrgAdmin(session.user.role)) {
      return NextResponse.json({ error: "Only Owners and Admins can view the audit chain." }, { status: 403 });
    }

    const integrity = verifyChainIntegrity();
    // The chain is global; only expose entries belonging to the caller's tenant.
    const chain = getAuditChain().filter((entry) => entry.organizationId === session.user.organizationId);

    return NextResponse.json({
      success: true,
      standard: "SOC 2 Type II / ISO 27001 Cryptographic Tamper-Evidence",
      integrity,
      recentChainedBlocks: chain.slice(-10),
    });
  } catch (err: unknown) {
    console.error("[api/compliance/audit-verify] Request failed:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
