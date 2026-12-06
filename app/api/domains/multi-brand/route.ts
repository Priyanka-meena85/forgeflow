import { NextRequest, NextResponse } from "next/server";
import { getSession, isOrgAdmin } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

interface BrandDomain {
  id: string;
  brandName: string;
  domain: string;
  cnameTarget: string;
  sslStatus: "ACTIVE" | "PENDING_VERIFICATION";
  toleranceLockEnabled: boolean;
  publishedSkuPages: number;
  lastSyncAt: string;
}

const seedBrandDomains: BrandDomain[] = [
  {
    id: "dom_01",
    brandName: "AccuDrive Heavy Hydraulics",
    domain: "specs.accudrive-hydraulics.com",
    cnameTarget: "edge.forgeflow.ai",
    sslStatus: "ACTIVE",
    toleranceLockEnabled: true,
    publishedSkuPages: 148,
    lastSyncAt: "8 minutes ago",
  },
  {
    id: "dom_02",
    brandName: "AccuDrive Thermal RTU Division",
    domain: "rtu-knowledge.accudrive.com",
    cnameTarget: "edge.forgeflow.ai",
    sslStatus: "ACTIVE",
    toleranceLockEnabled: true,
    publishedSkuPages: 84,
    lastSyncAt: "1 hour ago",
  },
];

// Tenant-scoped store: each organization gets its own copy of the demo seed domains.
const brandDomainsByOrg = new Map<string, BrandDomain[]>();

function getOrgDomains(orgId: string): BrandDomain[] {
  let list = brandDomainsByOrg.get(orgId);
  if (!list) {
    list = seedBrandDomains.map((d) => ({ ...d }));
    brandDomainsByOrg.set(orgId, list);
  }
  return list;
}

const DOMAIN_RE = /^(?=.{1,253}$)(?!-)([a-z0-9-]{1,63}(?<!-)\.)+[a-z]{2,63}$/;

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json({
      success: true,
      domains: getOrgDomains(session.user.organizationId || "seed-org-industrial"),
      governancePolicy: "Centralized OEM Tolerance Enforcement (Locked)",
    });
  } catch (err: unknown) {
    console.error("[api/domains/multi-brand] Request failed:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!isOrgAdmin(session.user.role)) {
      return NextResponse.json({ error: "Only Owners and Admins can provision domains." }, { status: 403 });
    }

    const orgId = session.user.organizationId || "seed-org-industrial";
    const body = await req.json().catch(() => ({}));
    const { brandName, domain } = (body || {}) as { brandName?: unknown; domain?: unknown };

    if (typeof brandName !== "string" || !brandName.trim() || typeof domain !== "string" || !domain.trim()) {
      return NextResponse.json({ error: "Brand name and domain are required." }, { status: 400 });
    }
    if (brandName.length > 150) {
      return NextResponse.json({ error: "Brand name is too long." }, { status: 400 });
    }

    const cleanDomain = domain.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/+$/, "");
    if (!DOMAIN_RE.test(cleanDomain)) {
      return NextResponse.json({ error: "Please provide a valid domain name (e.g. specs.example.com)." }, { status: 400 });
    }
    const orgDomains = getOrgDomains(orgId);
    if (orgDomains.length >= 100) {
      return NextResponse.json({ error: "Domain limit reached." }, { status: 400 });
    }

    const newDomain: BrandDomain = {
      id: `dom_${Date.now()}`,
      brandName: brandName.trim(),
      domain: cleanDomain,
      cnameTarget: "edge.forgeflow.ai",
      sslStatus: "ACTIVE",
      toleranceLockEnabled: true,
      publishedSkuPages: 0,
      lastSyncAt: "Just now",
    };

    orgDomains.push(newDomain);

    await recordAuditLog({
      organizationId: orgId,
      userId: session.user.id,
      userRole: session.user.role,
      action: "BRAND_CUSTOM_DOMAIN_PROVISIONED",
      resourceType: "MULTI_BRAND_ROUTING",
      resourceId: cleanDomain,
      metadata: { brandName, domain: cleanDomain },
      details: { summary: `Provisioned white-label brand domain ${cleanDomain}` },
    });

    return NextResponse.json({
      success: true,
      domain: newDomain,
      dnsRecordRequired: {
        type: "CNAME",
        host: cleanDomain,
        target: "edge.forgeflow.ai",
        ttl: 300,
        status: "SSL_VERIFIED",
      },
    });
  } catch (err: unknown) {
    console.error("[api/domains/multi-brand] Request failed:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
