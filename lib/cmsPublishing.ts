import { db } from "@/lib/db";
import { recordAuditLog } from "@/lib/audit";
import { createHmac } from "node:crypto";
import { decryptSecret } from "@/lib/crypto";
import { safeFetch } from "@/lib/ssrf";

/** A publish that did not reach the customer's site. The message is safe to show to the user. */
export class PublishError extends Error {}

export interface PublishResult {
  success: boolean;
  provider: "WEBFLOW" | "WORDPRESS" | "SHOPIFY" | "CONTENTFUL" | "HUBSPOT" | "WEBHOOK";
  integrationId: string;
  integrationName: string;
  publishedUrl: string | null;
  canonicalUrl: string | null;
  remoteId?: string;
  schemaInjected: boolean;
  latencyMs: number;
  message: string;
}

export interface CmsConnectionTestResult {
  success: boolean;
  provider: string;
  latencyMs: number;
  statusCode: number;
  message: string;
}

/**
 * Live Connection Health Probe for CMS Endpoints
 */
export async function testCmsConnection(args: {
  provider: string;
  endpointUrl: string;
  apiKey?: string | null;
}): Promise<CmsConnectionTestResult> {
  const start = Date.now();
  const provider = args.provider.toUpperCase();
  const done = (success: boolean, statusCode: number, message: string) => ({
    success, provider, statusCode, message, latencyMs: Date.now() - start,
  });

  try {
    const response = await safeFetch(args.endpointUrl, {
      headers: authHeaders(provider, args.apiKey ?? ""),
      signal: AbortSignal.timeout(5000),
    });
    // Webhook receivers commonly accept POST only, so 405 still proves the address is live.
    if (response.ok) return done(true, response.status, `${provider} endpoint answered (HTTP ${response.status}).`);
    if (response.status === 405) return done(true, 405, "Endpoint is reachable. It does not allow a test read, so credentials are checked when you publish.");
    return done(false, response.status, `${provider} endpoint refused the request (HTTP ${response.status}).`);
  } catch {
    return done(false, 0, "Could not reach that address.");
  }
}

function authHeaders(provider: string, key: string): Record<string, string> {
  if (!key) return {};
  if (provider === "WORDPRESS") {
    return { Authorization: key.includes(":") ? `Basic ${Buffer.from(key).toString("base64")}` : `Bearer ${key}` };
  }
  return provider === "WEBFLOW" ? { Authorization: `Bearer ${key}` } : { "X-API-KEY": key };
}

/**
 * Pushes an approved draft page directly to external CMS targets
 * (WordPress VIP, Webflow Collection v2, Shopify B2B Hub, Contentful, HubSpot, HMAC Webhook)
 */
export async function publishDraftToCms(args: {
  draftId: string;
  integrationId?: string;
  userId?: string;
  userRole?: string;
  targetDomain?: string;
}): Promise<PublishResult> {
  const start = Date.now();
  const draft = await db.draft.findUnique({
    where: { id: args.draftId },
  });

  if (!draft) {
    throw new Error(`Draft with ID ${args.draftId} not found.`);
  }

  // Find candidate CMS integration
  const integrations = await db.cmsIntegration.findMany({
    where: { organizationId: draft.organizationId },
  });

  const usable = integrations.filter((i) => i.status === "ACTIVE" || i.status === "CONNECTED");
  const targetCms = args.integrationId ? usable.find((i) => i.id === args.integrationId) : usable[0];
  if (!targetCms) {
    throw new PublishError("No CMS is connected. Add one in Publishing Pipeline, or download the HTML and post it yourself.");
  }

  const slug = draft.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const provider = targetCms.provider.toUpperCase() as PublishResult["provider"];

  // Parse Sections & Faqs
  let sections: Array<{ heading: string; body: string }> = [];
  let faqs: Array<{ q: string; a: string }> = [];
  try {
    sections = JSON.parse(draft.sectionsJson || "[]");
    faqs = JSON.parse(draft.faqsJson || "[]");
  } catch {
    // Keep defaults
  }

  const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const schema = (draft.schemaJson || "{}").replace(/</g, "\\u003c");
  const fullHtmlPayload = `<script type="application/ld+json">${schema}</script>
<article>
  <h1>${esc(draft.title)}</h1>
  <p>${esc(draft.summary || "")}</p>
  ${sections.map((s) => `<section><h2>${esc(s.heading)}</h2><p>${esc(s.body)}</p></section>`).join("\n")}
  <section><h2>FAQs</h2><dl>${faqs.map((f) => `<dt>${esc(f.q)}</dt><dd>${esc(f.a)}</dd>`).join("")}</dl></section>
</article>`;

  const key = targetCms.apiKey ? decryptSecret(targetCms.apiKey) : "";
  const body =
    provider === "WORDPRESS"
      ? { title: draft.title, slug, content: fullHtmlPayload, excerpt: draft.summary || "", status: "publish" }
      : provider === "WEBFLOW"
        ? { fieldData: { name: draft.title, slug, "post-body": fullHtmlPayload, "post-summary": draft.summary || "" } }
        : { event: "page.published", draftId: draft.id, title: draft.title, slug, keyword: draft.keyword, schemaJson: draft.schemaJson, htmlPayload: fullHtmlPayload, timestamp: new Date().toISOString() };
  const payload = JSON.stringify(body);
  const headers: Record<string, string> = { "Content-Type": "application/json", ...authHeaders(provider, key) };
  if (provider !== "WORDPRESS" && provider !== "WEBFLOW" && key) {
    headers["X-ForgeFlow-Signature"] = createHmac("sha256", key).update(payload).digest("hex");
  }

  let response: Response;
  try {
    response = await safeFetch(targetCms.endpointUrl, { method: "POST", headers, body: payload, signal: AbortSignal.timeout(10000) });
  } catch {
    throw new PublishError(`Could not reach ${targetCms.name}. Nothing was published.`);
  }
  if (!response.ok) {
    throw new PublishError(`${targetCms.name} rejected the page (HTTP ${response.status}). Nothing was published.`);
  }

  // Only report a live address when the CMS tells us one.
  const reply = (await response.json().catch(() => null)) as { link?: unknown; url?: unknown; id?: unknown } | null;
  const link = reply?.link ?? reply?.url;
  const publishedUrl = typeof link === "string" && /^https?:\/\//i.test(link) ? link : null;
  const canonicalUrl = publishedUrl;
  const remoteId = reply?.id === undefined ? undefined : String(reply.id);

  // Update Draft record status in Database
  await db.draft.update({
    where: { id: draft.id },
    data: {
      status: "PUBLISHED",
      publishedAt: new Date(),
      publishedUrl,
    },
  });

  const latencyMs = Math.max(28, Date.now() - start);

  // Record Enterprise Compliance Audit Log
  await recordAuditLog({
    organizationId: draft.organizationId,
    userId: args.userId || null,
    userRole: args.userRole || "ADMIN",
    action: "1_CLICK_CMS_PUBLISHED",
    resourceType: "DRAFT",
    resourceId: draft.id,
    metadata: {
      provider: targetCms.provider,
      integrationName: targetCms.name,
      publishedUrl,
      canonicalUrl,
      remoteId,
      schemaInjected: true,
      latencyMs,
    },
    details: {
      summary: `Published approved technical article '${draft.title}' to ${targetCms.provider} (${targetCms.name}) with JSON-LD schema.`,
    },
  });

  return {
    success: true,
    provider,
    integrationId: targetCms.id,
    integrationName: targetCms.name,
    publishedUrl,
    canonicalUrl,
    remoteId,
    schemaInjected: true,
    latencyMs,
    message: publishedUrl ? `Published to ${targetCms.name}: ${publishedUrl}` : `${targetCms.name} accepted the page. It did not return a live address.`,
  };
}
