import { NextRequest, NextResponse } from "next/server";
import { getSession, isOrgAdmin } from "@/lib/auth";
import { assertSafeUrl } from "@/lib/ssrf";
import { db } from "@/lib/db";
import { recordAuditLog } from "@/lib/audit";
import { encryptSecret, maskSecret } from "@/lib/crypto";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const orgId = session.user.organizationId || "seed-org-industrial";
    const integrations = await db.cmsIntegration.findMany({
      where: { organizationId: orgId },
    });

    return NextResponse.json({
      success: true,
      count: integrations.length,
      integrations: integrations.map((i) => ({
        id: i.id,
        provider: i.provider,
        name: i.name,
        endpointUrl: i.endpointUrl,
        maskedApiKey: maskSecret(i.apiKey || ""),
        targetCollectionId: i.targetCollectionId,
        status: i.status,
        autoPublishApproved: i.autoPublishApproved,
        createdAt: i.createdAt,
      })),
    });
  } catch (err: unknown) {
    console.error("[CMS Integrations] Request failed:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!isOrgAdmin(session.user.role)) {
      return NextResponse.json({ error: "Only Owners and Admins can connect CMS integrations." }, { status: 403 });
    }

    const orgId = session.user.organizationId || "seed-org-industrial";
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    const { provider, name, endpointUrl, apiKey, targetCollectionId, autoPublishApproved } = body;

    if (
      typeof provider !== "string" || !provider || provider.length > 50 ||
      typeof name !== "string" || !name || name.length > 200 ||
      typeof endpointUrl !== "string" || !endpointUrl
    ) {
      return NextResponse.json({ error: "Provider, name, and endpointUrl are required." }, { status: 400 });
    }
    if (apiKey !== undefined && apiKey !== null && (typeof apiKey !== "string" || apiKey.length > 4096)) {
      return NextResponse.json({ error: "Invalid apiKey." }, { status: 400 });
    }
    if (targetCollectionId !== undefined && targetCollectionId !== null && (typeof targetCollectionId !== "string" || targetCollectionId.length > 200)) {
      return NextResponse.json({ error: "Invalid targetCollectionId." }, { status: 400 });
    }
    try {
      await assertSafeUrl(endpointUrl);
    } catch {
      return NextResponse.json({ error: "endpointUrl must be a public http(s) URL." }, { status: 400 });
    }

    // Encrypt CMS API Key at Rest with AES-256-GCM
    const encryptedApiKey = apiKey ? encryptSecret(apiKey) : null;

    const created = await db.cmsIntegration.create({
      data: {
        organizationId: orgId,
        provider: provider.toUpperCase(),
        name,
        endpointUrl,
        apiKey: encryptedApiKey,
        targetCollectionId: targetCollectionId || null,
        autoPublishApproved: Boolean(autoPublishApproved),
        status: "ACTIVE",
      },
    });

    await recordAuditLog({
      organizationId: orgId,
      userId: session.user.id,
      userRole: session.user.role,
      action: "CMS_INTEGRATION_CONNECTED",
      resourceType: "CMS_INTEGRATION",
      resourceId: created.id,
      metadata: { provider: created.provider, name: created.name },
      details: { summary: `Connected 1-Click Publishing destination: ${created.name} (${created.provider})` },
    });

    return NextResponse.json({
      success: true,
      message: `CMS integration '${created.name}' successfully connected.`,
      integration: {
        id: created.id,
        provider: created.provider,
        name: created.name,
        endpointUrl: created.endpointUrl,
        targetCollectionId: created.targetCollectionId,
        status: created.status,
        autoPublishApproved: created.autoPublishApproved,
        createdAt: created.createdAt,
      },
    }, { status: 201 });
  } catch (err: unknown) {
    console.error("[CMS Integrations] Request failed:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
