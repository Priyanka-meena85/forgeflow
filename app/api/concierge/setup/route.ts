import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { captureTelemetry } from "@/lib/telemetry";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { isValidEmail, sanitizeString } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const rl = await checkRateLimit(`concierge:${getClientIp(req)}`, 5, 600);
    if (!rl.success) {
      return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
    }

    const session = await getSession();
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }
    const raw = body as Record<string, unknown>;
    const companyName = sanitizeString(raw.companyName, 150);
    const contactName = sanitizeString(raw.contactName, 100);
    const email = sanitizeString(raw.email, 254).toLowerCase();
    const catalogSize = Math.min(Math.max(Math.floor(Number(raw.catalogSize) || 250), 1), 10_000_000);
    const primaryStandards = Array.isArray(raw.primaryStandards)
      ? raw.primaryStandards.slice(0, 20).map((s) => sanitizeString(s, 100)).filter(Boolean)
      : null;
    const launchDays = Math.floor(Number(raw.targetLaunchDays));
    const targetLaunchDays = Number.isFinite(launchDays) && launchDays > 0 && launchDays <= 365 ? launchDays : null;

    if (!companyName || !email) {
      return NextResponse.json({ error: "Company name and contact email are required." }, { status: 400 });
    }
    if (!isValidEmail(email)) {
      return NextResponse.json({ error: "Please provide a valid contact email." }, { status: 400 });
    }

    const sowId = `SOW-FORGEFLOW-${Date.now()}`;
    const sow = {
      sowId,
      createdAt: new Date().toISOString(),
      client: {
        companyName: String(companyName).trim(),
        contactName: String(contactName || "Engineering Director").trim(),
        email: String(email).trim().toLowerCase(),
        estimatedCatalogSkus: catalogSize,
        primaryStandards: primaryStandards && primaryStandards.length ? primaryStandards : ["ASME Y14.5", "ISO 10303", "DIN EN 10204"],
      },
      deliverables: [
        "Phase 1: Automated 3D CAD/STEP & PDF spec sheet ingestion and OCR extraction",
        "Phase 2: ASME Y14.5 GD&T tolerance & ISO material callout ontology mapping",
        "Phase 3: Schema.org Product & TechArticle JSON-LD injection across full catalog",
        "Phase 4: ChatGPT Search & Perplexity citation verification & displacement audit",
        "Phase 5: Reverse-IP Enterprise Deanonymization & RFQ Attribution dashboard provisioning",
      ],
      commercials: {
        implementationFee: "$4,500 (One-Time White-Glove Concierge Sprint)",
        monthlySubscription: "$1,499 / Month (Growth OEM Tier)",
        serviceLevelAgreement: "99.9% Uptime with Dedicated Solutions Engineer",
        targetDelivery: `${targetLaunchDays || 30} Business Days from Kickoff`,
      },
      status: "ENGAGEMENT_CONFIRMED",
    };

    const orgId = session?.user?.organizationId || "guest-concierge-lead";
    await recordAuditLog({
      organizationId: orgId,
      userId: session?.user?.id || "unauth-prospect",
      userRole: session?.user?.role || "GUEST",
      action: "CONCIERGE_ONBOARDING_REQUESTED",
      resourceType: "COMMERCIAL_SOW",
      resourceId: sowId,
      metadata: { companyName, email, catalogSize },
      details: { summary: `White-glove assisted onboarding requested for ${companyName} (${catalogSize} SKUs).` },
    });

    await captureTelemetry({
      level: "INFO",
      message: `Enterprise Concierge Onboarding Registered: ${companyName}`,
      context: { sowId, companyName, email },
    });

    return NextResponse.json({
      success: true,
      message: "White-Glove Assisted Onboarding engagement registered. Your Dedicated Industrial Solutions Engineer will reach out within 2 business hours.",
      sow,
    }, { status: 201 });
  } catch (err: unknown) {
    console.error("[api/concierge/setup] Request failed:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
