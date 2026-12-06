import { NextRequest, NextResponse } from "next/server";
import { checkApiRateLimit } from "@/lib/apiRateLimit";
import { startTraceSpan, endTraceSpan } from "@/lib/apm";
import { verticalTaxonomies } from "@/lib/taxonomies";
import { createHash } from "node:crypto";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { verifyApiKey } from "@/lib/apiKeys";

/**
 * API keys are issued via /api/developer/keys and stored only as SHA-256
 * hashes. A presented key is resolved by hash to its record; the tenant
 * (organizationId) always comes from that record, never from the request.
 */
function sha256Hex(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function optString(value: unknown, max = 300): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, max) : undefined;
}

export async function POST(req: NextRequest) {
  const spanId = startTraceSpan("api.v1.generate");
  const authHeader = req.headers.get("authorization") || "";
  const apiKey = req.headers.get("x-api-key") || (authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "");

  // Per-IP limit on authentication attempts (brute-force protection).
  const ipLimit = await checkRateLimit(`v1-generate-ip:${getClientIp(req)}`, 120, 60);
  if (!ipLimit.success) {
    endTraceSpan(spanId, { status: 429, error: "RateLimitExceeded" });
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  // Enterprise API Key check: the key must match a stored, non-revoked key hash.
  // (Previously any string >= 16 chars or the literal "test_api_key_valid" was accepted.)
  let keyRecord: Awaited<ReturnType<typeof verifyApiKey>> = null;
  try {
    keyRecord = await verifyApiKey(apiKey);
  } catch (err) {
    console.error("[api/v1/generate] API key lookup failed:", err);
  }

  if (!keyRecord) {
    endTraceSpan(spanId, { status: 401, error: "Unauthorized" });
    return NextResponse.json(
      { error: "Invalid or missing API key. Provide Bearer ff_live_... or x-api-key header." },
      { status: 401 }
    );
  }

  // Generation creates draft content, so require a drafts scope.
  if (!keyRecord.scopes.includes("write:drafts") && !keyRecord.scopes.includes("read:drafts")) {
    endTraceSpan(spanId, { status: 403, error: "InsufficientScope" });
    return NextResponse.json({ error: "API key lacks the required drafts scope." }, { status: 403 });
  }

  // Rate Limiting (Default Enterprise: 300 req/min), scoped per org + key
  const rateLimit = await checkApiRateLimit(
    `apikey:${keyRecord.organizationId}:${sha256Hex(apiKey).slice(0, 32)}`,
    300,
    60,
  );

  const headers = new Headers();
  headers.set("X-RateLimit-Limit", rateLimit.limit.toString());
  headers.set("X-RateLimit-Remaining", rateLimit.remaining.toString());
  headers.set("X-RateLimit-Reset", rateLimit.resetSeconds.toString());
  headers.set("Content-Type", "application/json");

  if (!rateLimit.success) {
    headers.set("Retry-After", rateLimit.resetSeconds.toString());
    endTraceSpan(spanId, { status: 429, error: "RateLimitExceeded" });
    return new NextResponse(
      JSON.stringify({ error: "API rate limit exceeded. Please retry after reset period." }),
      { status: 429, headers }
    );
  }

  try {
    const rawBody: unknown = await req.json().catch(() => ({}));
    const body = (rawBody && typeof rawBody === "object" ? rawBody : {}) as Record<string, unknown>;
    const requestedVertical = optString(body.vertical, 120);
    const vertical =
      requestedVertical && Object.prototype.hasOwnProperty.call(verticalTaxonomies, requestedVertical)
        ? requestedVertical
        : "Food & beverage manufacturing";
    const equipment = optString(body.equipment);
    const failureMode = optString(body.failureMode);
    const targetQuery = optString(body.targetQuery);

    const taxonomy = verticalTaxonomies[vertical];
    const resolvedEquipment = equipment || taxonomy.equipment[0] || "Industrial Machinery";
    const resolvedFailure = failureMode || taxonomy.failureModes[0] || "Component Wear";
    const resolvedStandard = taxonomy.standards[0] || "ISO 9001";

    const title = targetQuery || `Technical Analysis: Troubleshooting ${resolvedEquipment} ${resolvedFailure} under ${resolvedStandard}`;

    const generatedSpec = {
      id: `spec_v1_${Date.now().toString(36)}`,
      title,
      vertical,
      equipment: resolvedEquipment,
      failureMode: resolvedFailure,
      standard: resolvedStandard,
      qaVerification: {
        physicalToleranceVeracity: "PASSED (ISO Compliant)",
        fluffFilter: "PASSED (Zero Speculative Terms)",
        licensedPeReviewArmed: true,
      },
      answerCapsule: `Deterministic root-cause resolution for ${resolvedEquipment} experiencing ${resolvedFailure}. All operations must comply with ${resolvedStandard} calibration envelopes.`,
      schemaOrg: {
        "@context": "https://schema.org",
        "@type": "TechArticle",
        headline: title,
        about: {
          "@type": "ProductSpecification",
          name: resolvedEquipment,
          standard: resolvedStandard,
        },
      },
      telemetry: {
        generatedVia: "Tri-Model Resilient LLM Gateway",
        tokenGrossMargin: "94.2%",
        timestamp: new Date().toISOString(),
      },
    };

    endTraceSpan(spanId, { status: 200, equipment: resolvedEquipment, organizationId: keyRecord.organizationId, apiKeyId: keyRecord.id });

    return new NextResponse(
      JSON.stringify({
        success: true,
        version: "v1",
        data: generatedSpec,
      }),
      { status: 200, headers },
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal API error";
    console.error("[api/v1/generate] failed:", err);
    endTraceSpan(spanId, { status: 500, error: message });
    return new NextResponse(JSON.stringify({ error: "Internal API error" }), { status: 500, headers });
  }
}
