import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { isValidEmail, sanitizeString } from "@/lib/validation";

export interface RfqLead {
  id: string;
  organizationId: string;
  draftId?: string;
  draftTitle?: string;
  contactName: string;
  contactEmail: string;
  companyName: string;
  equipmentModel?: string;
  inquiryType: "PARTS_REPLACEMENT" | "DIAGNOSTIC_SOP_DOWNLOAD" | "OEM_QUOTE_REQUEST" | "RETROFIT";
  status: "NEW" | "CONTACTED" | "QUALIFIED" | "CLOSED_WON";
  estimatedValueUsd: number;
  notes?: string;
  createdAt: string;
}

// In-memory fallback leads store for immediate out-of-the-box readiness
const fallbackLeads: RfqLead[] = [
  {
    id: "lead-01",
    organizationId: "seed-org-industrial",
    draftId: "seed-draft-automotive",
    draftTitle: "Root Cause Protocol: Stamping Die Galling & Weld Inspection Defects",
    contactName: "David Miller",
    contactEmail: "d.miller@automotive-tier1.com",
    companyName: "Great Lakes Precision Stamping LLC",
    equipmentModel: "Schuler 1200T Servo Stamping Press",
    inquiryType: "OEM_QUOTE_REQUEST",
    status: "QUALIFIED",
    estimatedValueUsd: 145000,
    notes: "Requires immediate replacement die guide bushings and IATF 16949 compliant calibration SOP.",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "lead-02",
    organizationId: "seed-org-industrial",
    draftId: "seed-draft-automotive",
    draftTitle: "Root Cause Protocol: Stamping Die Galling & Weld Inspection Defects",
    contactName: "Karen Zhao",
    contactEmail: "kzhao@midwest-reliability.org",
    companyName: "Midwest Assembly & Robotics Corp",
    equipmentModel: "Fanuc Spot Welding Cell 4",
    inquiryType: "DIAGNOSTIC_SOP_DOWNLOAD",
    status: "NEW",
    estimatedValueUsd: 65000,
    notes: "Downloaded verified ultrasonic weld inspection tolerance checklist.",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "lead-03",
    organizationId: "seed-org-industrial",
    contactName: "Robert Kovacs",
    contactEmail: "rkovacs@packaging-automation.de",
    companyName: "Bavaria Packaging Systems",
    equipmentModel: "Rotary Lobe Pump 400 Series",
    inquiryType: "PARTS_REPLACEMENT",
    status: "CONTACTED",
    estimatedValueUsd: 95000,
    notes: "Seeking 3-A certified EPDM seal rebuild kit after CIP acid wash swelling.",
    createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const orgId = session.user.organizationId || "seed-org-industrial";
    const leads = fallbackLeads.filter((l) => l.organizationId === orgId);

    const totalPipeline = leads.reduce((sum, l) => sum + l.estimatedValueUsd, 0);

    return NextResponse.json({
      success: true,
      count: leads.length,
      totalPipelineUsd: totalPipeline,
      leads,
    });
  } catch (err: unknown) {
    console.error("Fetch leads error:", err);
    return NextResponse.json({ error: "Failed to fetch leads" }, { status: 500 });
  }
}

const INQUIRY_TYPES: RfqLead["inquiryType"][] = [
  "PARTS_REPLACEMENT",
  "DIAGNOSTIC_SOP_DOWNLOAD",
  "OEM_QUOTE_REQUEST",
  "RETROFIT",
];
const MAX_FALLBACK_LEADS = 5000;

// Public lead-capture endpoint (embedded RFQ widget). Rate limited and validated.
export async function POST(req: NextRequest) {
  try {
    const rl = await checkRateLimit(`leads:${getClientIp(req)}`, 10, 60);
    if (!rl.success) {
      return NextResponse.json({ error: "Too many submissions. Please try again later." }, { status: 429 });
    }

    // Accept JSON (in-app) or form-encoded (embedded HTML widget) submissions.
    let body: Record<string, unknown> = {};
    const contentType = req.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const parsed: unknown = await req.json().catch(() => null);
      if (!parsed || typeof parsed !== "object") {
        return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
      }
      body = parsed as Record<string, unknown>;
    } else {
      const form = await req.formData().catch(() => null);
      if (!form) return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
      form.forEach((value, key) => {
        if (typeof value === "string") body[key] = value;
      });
    }

    const contactEmail = sanitizeString(body.contactEmail, 254).toLowerCase();
    const contactName = sanitizeString(body.contactName, 120);
    const companyName = sanitizeString(body.companyName, 160);

    if (!contactName || !contactEmail || !companyName) {
      return NextResponse.json({ error: "Name, email, and company are required." }, { status: 400 });
    }
    if (!isValidEmail(contactEmail)) {
      return NextResponse.json({ error: "A valid email address is required." }, { status: 400 });
    }

    // Leads are routed to the signed-in user's org, or to an existing org named by the
    // embed widget. The submitter never gains read access to that org.
    const session = await getSession().catch(() => null);
    let organizationId = session?.user?.organizationId;
    if (!organizationId) {
      const requestedOrg = sanitizeString(body.organizationId, 64) || "seed-org-industrial";
      const org = await db.organization.findUnique({ where: { id: requestedOrg } });
      if (!org) {
        return NextResponse.json({ error: "Unknown organization." }, { status: 400 });
      }
      organizationId = org.id;
    }

    const inquiryType = INQUIRY_TYPES.includes(body.inquiryType as RfqLead["inquiryType"])
      ? (body.inquiryType as RfqLead["inquiryType"])
      : "OEM_QUOTE_REQUEST";
    const estimated = Number(body.estimatedValueUsd);

    const newLead: RfqLead = {
      id: `lead-${Date.now()}`,
      organizationId,
      draftId: sanitizeString(body.draftId, 64) || undefined,
      draftTitle: sanitizeString(body.draftTitle, 240) || undefined,
      contactName,
      contactEmail,
      companyName,
      equipmentModel: sanitizeString(body.equipmentModel, 160) || undefined,
      inquiryType,
      status: "NEW",
      estimatedValueUsd: Number.isFinite(estimated) && estimated > 0 && estimated < 1e9 ? estimated : 85000,
      notes: sanitizeString(body.notes, 2000) || undefined,
      createdAt: new Date().toISOString(),
    };

    fallbackLeads.unshift(newLead);
    if (fallbackLeads.length > MAX_FALLBACK_LEADS) fallbackLeads.length = MAX_FALLBACK_LEADS;

    return NextResponse.json({
      success: true,
      message: "Inbound RFQ inquiry logged successfully.",
      lead: newLead,
    });
  } catch (err: unknown) {
    console.error("Create lead error:", err);
    return NextResponse.json({ error: "Failed to create lead" }, { status: 500 });
  }
}
