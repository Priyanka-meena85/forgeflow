import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

/**
 * SCIM 2.0 bearer-token authentication.
 *
 * Tokens are configured server-side and each is bound to exactly one tenant:
 *   SCIM_TOKENS="orgId1:token1,orgId2:token2"
 * or for a single tenant:
 *   SCIM_BEARER_TOKEN="token"  +  SCIM_ORGANIZATION_ID="orgId"
 *
 * Fails closed when nothing is configured. The organization is always derived
 * from the token, never from the request.
 */

const SCIM_HEADERS = { "Content-Type": "application/scim+json" };

export function scimError(status: number, detail: string, headers: Record<string, string> = {}) {
  return NextResponse.json(
    { schemas: ["urn:ietf:params:scim:api:messages:2.0:Error"], status: String(status), detail },
    { status, headers: { ...SCIM_HEADERS, ...headers } },
  );
}

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}

function configuredTokens(): Array<{ organizationId: string; token: string }> {
  const entries: Array<{ organizationId: string; token: string }> = [];
  const multi = process.env.SCIM_TOKENS?.trim();
  if (multi) {
    for (const pair of multi.split(",")) {
      const idx = pair.indexOf(":");
      if (idx <= 0) continue;
      const organizationId = pair.slice(0, idx).trim();
      const token = pair.slice(idx + 1).trim();
      if (organizationId && token.length >= 32) entries.push({ organizationId, token });
    }
  }
  const single = process.env.SCIM_BEARER_TOKEN?.trim();
  const singleOrg = process.env.SCIM_ORGANIZATION_ID?.trim();
  if (single && singleOrg && single.length >= 32) entries.push({ organizationId: singleOrg, token: single });
  return entries;
}

export type ScimAuthResult = { ok: true; organizationId: string } | { ok: false; response: NextResponse };

export async function authenticateScim(req: Request): Promise<ScimAuthResult> {
  const ip = getClientIp(req);
  const rl = await checkRateLimit(`scim:${ip}`, 300, 60);
  if (!rl.success) {
    return { ok: false, response: scimError(429, "Too many requests.", { "Retry-After": "60" }) };
  }

  const authHeader = req.headers.get("authorization") || "";
  const presented = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!presented) {
    return { ok: false, response: scimError(401, "Valid SCIM Bearer token required.") };
  }

  const presentedDigest = digest(presented);
  let matchedOrg: string | null = null;
  for (const entry of configuredTokens()) {
    // Constant-time comparison on fixed-length digests.
    if (timingSafeEqual(presentedDigest, digest(entry.token)) && !matchedOrg) {
      matchedOrg = entry.organizationId;
    }
  }

  if (!matchedOrg) {
    return { ok: false, response: scimError(401, "Valid SCIM Bearer token required.") };
  }
  return { ok: true, organizationId: matchedOrg };
}
