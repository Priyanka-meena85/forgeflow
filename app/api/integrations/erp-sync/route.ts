import { NextRequest, NextResponse } from "next/server";
import { getSession, isOrgAdmin } from "@/lib/auth";
import { processErpSyncBatch, type ErpProductSpec, type ErpSyncResult } from "@/lib/erpSyncEngine";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!isOrgAdmin(session.user.role)) {
      return NextResponse.json({ error: "Only owners and administrators can do this." }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }
    const { sourceSystem, specs, existingHashes } = body as Record<string, unknown>;

    if (!Array.isArray(specs) || specs.length === 0) {
      return NextResponse.json({ error: "specs must be a non-empty array of technical product specifications." }, { status: 400 });
    }
    if (specs.length > 500 || !specs.every((s) => s && typeof s === "object" && !Array.isArray(s))) {
      return NextResponse.json({ error: "specs must contain at most 500 specification objects." }, { status: 400 });
    }
    if (JSON.stringify(specs).length > 2_000_000) {
      return NextResponse.json({ error: "specs payload is too large." }, { status: 413 });
    }
    if (existingHashes !== undefined && (typeof existingHashes !== "object" || existingHashes === null || Array.isArray(existingHashes))) {
      return NextResponse.json({ error: "existingHashes must be an object." }, { status: 400 });
    }

    const validSources: ErpSyncResult["sourceSystem"][] = [
      "SAP_COMMERCE_CLOUD",
      "AKENEO_PIM",
      "SALSIFY",
      "CUSTOM_ERP_WEBHOOK",
    ];

    const source: ErpSyncResult["sourceSystem"] = validSources.includes(sourceSystem as ErpSyncResult["sourceSystem"])
      ? (sourceSystem as ErpSyncResult["sourceSystem"])
      : "CUSTOM_ERP_WEBHOOK";

    const orgId = session.user.organizationId || "seed-org-industrial";
    const result = await processErpSyncBatch(
      source,
      specs as ErpProductSpec[],
      (existingHashes as Record<string, string> | undefined) || {},
      orgId,
      session.user.id
    );

    return NextResponse.json({
      success: true,
      result,
    });
  } catch (err: unknown) {
    console.error("integrations/erp-sync error:", err);
    return NextResponse.json({ error: "ERP synchronization failed" }, { status: 500 });
  }
}
