import { NextRequest, NextResponse } from "next/server";
import { getSession, isOrgAdmin } from "@/lib/auth";
import { assertSafeUrl, safeFetch } from "@/lib/ssrf";
import { recordAuditLog } from "@/lib/audit";
import { AVAILABLE_API_SCOPES as AVAILABLE_SCOPES, createApiKey, listApiKeys, revokeApiKey } from "@/lib/apiKeys";

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const orgId = session.user.organizationId || "seed-org-industrial";
    const keys = await listApiKeys(orgId);

    return NextResponse.json({
      success: true,
      keys,
      availableScopes: AVAILABLE_SCOPES,
    });
  } catch (err: unknown) {
    console.error("[api/developer/keys] Request failed:", err);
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
      return NextResponse.json({ error: "Only Owners and Admins can manage developer API keys." }, { status: 403 });
    }

    const orgId = session.user.organizationId || "seed-org-industrial";
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }
    const { name, scopes, action, webhookUrl } = body;

    // Webhook simulation test
    if (action === "test_webhook") {
      if (!webhookUrl || typeof webhookUrl !== "string") {
        return NextResponse.json({ error: "Provide a valid HTTP/HTTPS webhook target URL." }, { status: 400 });
      }
      try {
        await assertSafeUrl(webhookUrl);
      } catch {
        return NextResponse.json({ error: "Provide a valid public HTTP/HTTPS webhook target URL." }, { status: 400 });
      }

      const sentPayload = { event: "webhook.test", organizationId: orgId, timestamp: new Date().toISOString() };
      let status = 0;
      try {
        const response = await safeFetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(sentPayload),
          signal: AbortSignal.timeout(5000),
        });
        status = response.status;
      } catch {
        status = 0;
      }

      await recordAuditLog({
        organizationId: orgId,
        userId: session.user.id,
        userRole: session.user.role,
        action: "WEBHOOK_PING_TESTED",
        resourceType: "DEVELOPER_PORTAL",
        resourceId: webhookUrl,
        metadata: { target: webhookUrl, status },
      });

      if (status < 200 || status >= 300) {
        return NextResponse.json({ error: status ? `Your endpoint answered HTTP ${status}.` : "Could not reach that address." }, { status: 502 });
      }
      return NextResponse.json({ success: true, message: `Test delivered. Your endpoint answered HTTP ${status}.`, sentPayload });
    }

    // Key creation
    if (!name || typeof name !== "string" || !name.trim() || name.length > 100) {
      return NextResponse.json({ error: "API Key description name is required." }, { status: 400 });
    }
    if (
      scopes !== undefined &&
      (!Array.isArray(scopes) || scopes.some((s: unknown) => typeof s !== "string" || !AVAILABLE_SCOPES.includes(s)))
    ) {
      return NextResponse.json({ error: "Invalid API key scopes." }, { status: 400 });
    }

    // Only the SHA-256 hash is persisted; the plaintext key is returned once below.
    const { rawKey: rawToken, record: newKeyRecord } = await createApiKey({
      organizationId: orgId,
      name: name.trim(),
      scopes: Array.isArray(scopes) && scopes.length > 0 ? Array.from(new Set<string>(scopes)) : ["read:drafts"],
    });

    await recordAuditLog({
      organizationId: orgId,
      userId: session.user.id,
      userRole: session.user.role,
      action: "DEVELOPER_API_KEY_CREATED",
      resourceType: "API_KEY",
      resourceId: newKeyRecord.id,
      metadata: { keyName: newKeyRecord.name, scopes: newKeyRecord.scopes },
      details: { summary: `Provisioned developer API token: ${newKeyRecord.name}` },
    });

    return NextResponse.json({
      success: true,
      apiKey: rawToken, // Returned ONLY once upon creation
      record: {
        id: newKeyRecord.id,
        name: newKeyRecord.name,
        maskedKey: newKeyRecord.maskedKey,
        scopes: newKeyRecord.scopes,
        createdAt: newKeyRecord.createdAt,
      },
    });
  } catch (err: unknown) {
    console.error("[api/developer/keys] Request failed:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!isOrgAdmin(session.user.role)) {
      return NextResponse.json({ error: "Only Owners and Admins can revoke developer API keys." }, { status: 403 });
    }

    const orgId = session.user.organizationId || "seed-org-industrial";
    const { searchParams } = new URL(req.url);
    const keyId = searchParams.get("id");

    if (!keyId || keyId.length > 100) return NextResponse.json({ error: "API Key ID required" }, { status: 400 });

    if (!(await revokeApiKey(orgId, keyId))) {
      return NextResponse.json({ error: "API key not found." }, { status: 404 });
    }

    await recordAuditLog({
      organizationId: orgId,
      userId: session.user.id,
      userRole: session.user.role,
      action: "DEVELOPER_API_KEY_REVOKED",
      resourceType: "API_KEY",
      resourceId: keyId,
      metadata: { revokedKeyId: keyId },
      details: { summary: `Revoked developer API token ${keyId}` },
    });

    return NextResponse.json({ success: true, message: "API key permanently revoked." });
  } catch (err: unknown) {
    console.error("[api/developer/keys] Request failed:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
