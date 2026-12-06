import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { parseStepFileContent } from "@/lib/cadStepParser";
import { recordAuditLog } from "@/lib/audit";
import { sanitizeCadContent, type CadSecurityPolicy } from "@/lib/cadSecurityPolicy";
import { matchesMagicBytes, validateUploadMeta, UploadValidationError } from "@/lib/uploadSecurity";

const MAX_STEP_BYTES = 5 * 1024 * 1024;
const POLICY_KEYS: Array<keyof CadSecurityPolicy> = [
  "zeroRetentionMode",
  "obfuscatePartIdentifiers",
  "itarComplianceMode",
  "auditHashLogging",
];

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }
    const { stepContent, partName, securityPolicy, fileName } = body as Record<string, unknown>;

    if (!stepContent || typeof stepContent !== "string") {
      return NextResponse.json({ error: "STEP/CAD content text is required." }, { status: 400 });
    }

    // Safety boundary for in-memory string parsing (5MB max)
    if (Buffer.byteLength(stepContent, "utf8") > MAX_STEP_BYTES) {
      return NextResponse.json({
        error: "STEP file content exceeds maximum allowable direct payload size (5MB). For large assembly models, please use direct S3/R2 presigned storage ingestion.",
      }, { status: 413 });
    }

    // Optional original filename: must be a STEP file (no SVG/HTML/executables).
    if (fileName !== undefined && fileName !== null && fileName !== "") {
      try {
        validateUploadMeta({ fileName, allowed: ["step"], maxBytes: MAX_STEP_BYTES });
      } catch (e) {
        const msg = e instanceof UploadValidationError ? e.message : "Invalid file.";
        return NextResponse.json({ error: msg }, { status: 400 });
      }
    }

    // Magic bytes: ISO 10303-21 exchange files must start with "ISO-10303-21;".
    if (!matchesMagicBytes(stepContent, "step")) {
      return NextResponse.json({ error: "Content is not a valid ISO 10303-21 (STEP) file." }, { status: 415 });
    }

    if (partName !== undefined && (typeof partName !== "string" || partName.length > 200)) {
      return NextResponse.json({ error: "partName must be a string of at most 200 characters." }, { status: 400 });
    }

    // Apply enterprise CAD IP sanitization & zero-retention policy.
    // Only known boolean keys are accepted from the client.
    const policyOptions: Partial<CadSecurityPolicy> = {};
    if (securityPolicy && typeof securityPolicy === "object") {
      for (const key of POLICY_KEYS) {
        const v = (securityPolicy as Record<string, unknown>)[key];
        if (typeof v === "boolean") policyOptions[key] = v;
      }
    }
    const { certificate, safePartName } = sanitizeCadContent(
      stepContent,
      (typeof partName === "string" && partName.trim()) || "Servo Stamping Progressive Die Assembly",
      policyOptions
    );

    const parsed = parseStepFileContent(stepContent, safePartName);

    const orgId = session.user.organizationId || "seed-org-industrial";
    await recordAuditLog({
      organizationId: orgId,
      userId: session.user.id,
      userRole: session.user.role,
      action: "CAD_STEP_PARSED_TO_SCHEMA",
      resourceType: "CAD_ENGINE",
      resourceId: parsed.partNumber,
      metadata: {
        partName: parsed.partName,
        cadStandard: parsed.cadStandard,
        sanitizationCertificateId: certificate.certificateId,
      },
      details: {
        summary: `Extracted ${parsed.operatingTolerances.length} tolerance nodes and Schema.org graph. Purged raw CAD geometry under ITAR/ISO 27001 zero-retention policy.`,
      },
    });

    return NextResponse.json({
      success: true,
      parsed,
      securityCertificate: certificate,
    });
  } catch (err: unknown) {
    console.error("[tools/parse-step] failed:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
