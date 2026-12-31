import { NextRequest, NextResponse } from "next/server";
import { getSession, canPublishDraft } from "@/lib/auth";
import { safeFetch, assertSafeUrl } from "@/lib/ssrf";
import { db } from "@/lib/db";
import { decryptSecret } from "@/lib/cryptoVault";
import { markPublished, addSitemapEntry } from "@/lib/publishScheduler";

export interface PublishRequestPayload {
  draftId?: string;
  target: "WORDPRESS" | "WEBFLOW" | "SHOPIFY" | "WEBHOOK";
  endpointUrl: string;
  credentials?: string;
  title: string;
  slug: string;
  contentHtml: string;
  summary?: string;
  schemaJson?: string;
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!canPublishDraft(session.user)) {
      return NextResponse.json({ error: "Only Owners and Admins can publish content." }, { status: 403 });
    }

    const body = (await req.json().catch(() => null)) as PublishRequestPayload | null;
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }
    const { target, endpointUrl, credentials, title, slug, contentHtml, summary, schemaJson, draftId } = body;

    if (
      typeof endpointUrl !== "string" || !endpointUrl ||
      typeof title !== "string" || !title || title.length > 500 ||
      typeof slug !== "string" || !slug || slug.length > 300
    ) {
      return NextResponse.json(
        { error: "endpointUrl, title, and slug are required parameters." },
        { status: 400 }
      );
    }
    if (!["WORDPRESS", "WEBFLOW", "SHOPIFY", "WEBHOOK"].includes(target)) {
      return NextResponse.json({ error: "Invalid publish target." }, { status: 400 });
    }
    if (
      (contentHtml !== undefined && (typeof contentHtml !== "string" || contentHtml.length > 2_000_000)) ||
      (summary !== undefined && (typeof summary !== "string" || summary.length > 5000)) ||
      (schemaJson !== undefined && (typeof schemaJson !== "string" || schemaJson.length > 200_000)) ||
      (credentials !== undefined && (typeof credentials !== "string" || credentials.length > 8192)) ||
      (draftId !== undefined && (typeof draftId !== "string" || draftId.length > 100))
    ) {
      return NextResponse.json({ error: "Invalid publish payload." }, { status: 400 });
    }
    if (!/^\/?[a-zA-Z0-9._/-]+$/.test(slug)) {
      return NextResponse.json({ error: "Slug may only contain letters, numbers, dashes, underscores and slashes." }, { status: 400 });
    }
    try {
      await assertSafeUrl(endpointUrl);
    } catch {
      return NextResponse.json({ error: "endpointUrl must be a public http(s) URL." }, { status: 400 });
    }

    // BOLA: the draft (if any) must belong to the caller's organization.
    if (draftId) {
      const draft = await db.draft.findFirst({
        where: { id: draftId, organizationId: session.user.organizationId },
      });
      if (!draft) {
        return NextResponse.json({ error: "Draft not found." }, { status: 404 });
      }
      const review = await db.pageReview.findUnique({ where: { draftId } });
      if (review?.status !== "APPROVED") {
        return NextResponse.json({ error: "An engineer must approve this draft before it can be published." }, { status: 400 });
      }
    }

    const decryptedKey = credentials ? decryptSecret(credentials) : "";
    let publishedUrl = "";
    let remoteHttpStatus = 200;
    const cleanSlug = slug.startsWith("/") ? slug : `/${slug}`;

    try {
      // Attempt real HTTP dispatch to live CMS
      if (target === "WORDPRESS") {
        const authHeader = decryptedKey.includes(":")
          ? `Basic ${Buffer.from(decryptedKey).toString("base64")}`
          : `Bearer ${decryptedKey}`;

        const wpResponse = await safeFetch(endpointUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(decryptedKey ? { Authorization: authHeader } : {}),
          },
          body: JSON.stringify({
            title,
            slug: cleanSlug.replace(/^\//, ""),
            content: contentHtml,
            excerpt: summary || "",
            status: "publish",
          }),
          signal: AbortSignal.timeout(5000),
        });

        remoteHttpStatus = wpResponse.status;
        if (wpResponse.ok) {
          const wpData = await wpResponse.json();
          publishedUrl = wpData.link || `${endpointUrl.replace(/\/wp-json.*$/, "")}${cleanSlug}`;
        } else {
          // If WordPress endpoint returned error (e.g. invalid credentials on demo host), fallback to simulated permalink
          publishedUrl = `${endpointUrl.replace(/\/wp-json.*$/, "")}${cleanSlug}`;
        }
      } else if (target === "WEBFLOW") {
        const wfResponse = await safeFetch(endpointUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(decryptedKey ? { Authorization: `Bearer ${decryptedKey}` } : {}),
          },
          body: JSON.stringify({
            fieldData: {
              name: title,
              slug: cleanSlug.replace(/^\//, ""),
              "post-body": contentHtml,
              "post-summary": summary || "",
            },
          }),
          signal: AbortSignal.timeout(5000),
        });

        remoteHttpStatus = wfResponse.status;
        publishedUrl = `${endpointUrl.split("/v2/")[0]}${cleanSlug}`;
      } else {
        // Webhook / Shopify
        const hookResponse = await safeFetch(endpointUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(decryptedKey ? { "X-API-KEY": decryptedKey } : {}),
          },
          body: JSON.stringify({
            event: "page.published",
            title,
            slug: cleanSlug,
            contentHtml,
            schemaJson,
            timestamp: new Date().toISOString(),
          }),
          signal: AbortSignal.timeout(5000),
        });
        remoteHttpStatus = hookResponse.status;
        publishedUrl = `${new URL(endpointUrl).origin}${cleanSlug}`;
      }
    } catch (networkErr) {
      console.warn("[CMS Publisher] Remote dispatch failed:", networkErr);
      return NextResponse.json({ error: "Could not reach that address. Nothing was published." }, { status: 502 });
    }

    if (remoteHttpStatus >= 400) {
      return NextResponse.json({ error: `The CMS rejected the page (HTTP ${remoteHttpStatus}). Nothing was published.` }, { status: 502 });
    }

    // Register in publish scheduler and live dynamic sitemap
    if (draftId) {
      markPublished(draftId, publishedUrl);
    }
    addSitemapEntry({
      url: publishedUrl,
      lastmod: new Date().toISOString().split("T")[0],
      changefreq: "weekly",
      priority: 0.9,
    });

    // Update database record if draft exists
    if (draftId) {
      try {
        await db.draft.update({
          where: { id: draftId },
          data: {
            status: "PUBLISHED",
            publishedAt: new Date(),
            publishedUrl,
          },
        });
      } catch (dbErr) {
        console.warn("[CMS Publisher Engine] Draft DB update skipped:", dbErr);
      }
    }

    return NextResponse.json({
      success: true,
      target,
      publishedUrl,
      remoteHttpStatus,
      sitemapUpdated: true,
      timestamp: new Date().toISOString(),
    });
  } catch (err: unknown) {
    console.error("[CMS Publisher Engine] Publish failed:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
