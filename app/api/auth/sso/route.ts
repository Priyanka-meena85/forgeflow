import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

export interface SsoConfig {
  provider: "OKTA" | "AZURE_AD" | "GOOGLE_WORKSPACE" | "PING_IDENTITY";
  entityId: string;
  acsUrl: string;
  idpMetadataUrl?: string;
  idpCertificateSha256?: string;
  autoProvisionRole: "REVIEWER" | "AUTHOR" | "ADMIN";
  enforceSsoOnly: boolean;
  status: "ACTIVE" | "PENDING_VERIFICATION" | "DISABLED";
  lastVerifiedAt?: string;
}

const PROVIDERS: SsoConfig["provider"][] = ["OKTA", "AZURE_AD", "GOOGLE_WORKSPACE", "PING_IDENTITY"];
const PROVISION_ROLES: SsoConfig["autoProvisionRole"][] = ["REVIEWER", "AUTHOR", "ADMIN"];

function spUrls(orgId: string) {
  const base = (process.env.NEXT_PUBLIC_APP_URL || "https://forgeflow.ai").replace(/\/+$/, "");
  return {
    entityId: `${base}/auth/saml/metadata/${encodeURIComponent(orgId)}`,
    acsUrl: `${base}/api/auth/saml/callback`,
  };
}

// Per-tenant configuration (previously a single global object shared by every organization,
// so one tenant's admin could overwrite — and every tenant could read — the SSO settings).
const ssoConfigs = new Map<string, SsoConfig>();

function getConfig(orgId: string): SsoConfig {
  return (
    ssoConfigs.get(orgId) ?? {
      provider: "OKTA",
      ...spUrls(orgId),
      autoProvisionRole: "REVIEWER",
      enforceSsoOnly: false,
      status: "DISABLED",
    }
  );
}

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json({
      success: true,
      config: getConfig(session.user.organizationId),
      spDetails: {
        spEntityId: spUrls(session.user.organizationId).entityId,
        spAcsUrl: spUrls(session.user.organizationId).acsUrl,
        nameIdFormat: "urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress",
        digestAlgorithm: "http://www.w3.org/2001/04/xmlenc#sha256",
      },
    });
  } catch (err: unknown) {
    console.error("[SSO] request failed:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "OWNER" && session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Only Organization Administrators can modify enterprise SSO settings." }, { status: 403 });
    }

    const orgId = session.user.organizationId;
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) return NextResponse.json({ error: "Invalid request body." }, { status: 400 });

    const { provider, idpMetadataUrl, autoProvisionRole, enforceSsoOnly } = body;
    if (provider !== undefined && !PROVIDERS.includes(provider as SsoConfig["provider"])) {
      return NextResponse.json({ error: "Unsupported identity provider." }, { status: 400 });
    }
    if (autoProvisionRole !== undefined && !PROVISION_ROLES.includes(autoProvisionRole as SsoConfig["autoProvisionRole"])) {
      return NextResponse.json({ error: "Invalid auto-provision role." }, { status: 400 });
    }
    if (idpMetadataUrl !== undefined) {
      try {
        const parsed = new URL(String(idpMetadataUrl));
        if (parsed.protocol !== "https:" || String(idpMetadataUrl).length > 2048) throw new Error();
      } catch {
        return NextResponse.json({ error: "IdP metadata URL must be a valid https:// URL." }, { status: 400 });
      }
    }

    const current = getConfig(orgId);
    const storedSsoConfig: SsoConfig = {
      ...current,
      provider: (provider as SsoConfig["provider"]) || current.provider,
      idpMetadataUrl: (idpMetadataUrl as string | undefined) || current.idpMetadataUrl,
      autoProvisionRole: (autoProvisionRole as SsoConfig["autoProvisionRole"]) || current.autoProvisionRole,
      enforceSsoOnly: typeof enforceSsoOnly === "boolean" ? enforceSsoOnly : current.enforceSsoOnly,
      status: "PENDING_VERIFICATION",
      lastVerifiedAt: new Date().toISOString(),
    };
    ssoConfigs.set(orgId, storedSsoConfig);

    await recordAuditLog({
      organizationId: orgId,
      userId: session.user.id,
      userRole: session.user.role,
      action: "SAML_SSO_UPDATED",
      resourceType: "ENTERPRISE_SSO",
      resourceId: "saml_config",
      metadata: { provider: storedSsoConfig.provider, enforceSsoOnly: storedSsoConfig.enforceSsoOnly },
      details: { summary: `Updated SAML 2.0 configuration for provider: ${storedSsoConfig.provider}` },
    });

    return NextResponse.json({
      success: true,
      message: `Enterprise SAML configuration saved for ${storedSsoConfig.provider}. Complete a test sign-in from your IdP to activate it.`,
      config: storedSsoConfig,
    });
  } catch (err: unknown) {
    console.error("[SSO] request failed:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
