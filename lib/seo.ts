import type { Metadata } from "next";

/**
 * Central SEO configuration. Every public page builds its metadata through
 * `buildMetadata()` so canonical URLs, Open Graph (WhatsApp / LinkedIn / Facebook),
 * Twitter cards and robots directives stay consistent.
 */

function resolveSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://forgeflow.ai";
  return raw.replace(/\/+$/, "");
}

export const SITE = {
  name: "ForgeFlow",
  legalName: "ForgeFlow Industrial AEO",
  url: resolveSiteUrl(),
  tagline: "Industrial SEO & AEO for Equipment Manufacturers",
  description:
    "Turn complex engineering specs into pipeline-generating search rankings. Pre-built industrial taxonomies, 8 structural QA gates, human engineer review, and native AEO schema for Google AI Overviews, ChatGPT and Perplexity.",
  locale: "en_US",
  twitterHandle: process.env.NEXT_PUBLIC_TWITTER_HANDLE?.trim() || undefined,
  logo: "/logo-icon.png",
  ogImage: "/opengraph-image",
  keywords: [
    "industrial SEO",
    "answer engine optimization",
    "AEO for manufacturers",
    "B2B manufacturing marketing",
    "technical SEO",
    "equipment manufacturer content",
    "AI Overviews optimization",
    "ChatGPT citations",
    "Perplexity SEO",
    "industrial content platform",
  ],
} as const;

export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE.url}${path.startsWith("/") ? "" : "/"}${path}`;
}

interface BuildMetadataInput {
  title: string;
  description: string;
  /** Path of the page, e.g. "/pricing". Used for canonical + og:url. */
  path: string;
  /** Social share title (defaults to title). */
  ogTitle?: string;
  ogDescription?: string;
  /** Absolute or root-relative image; defaults to the generated OG image. */
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  keywords?: string[];
  /** Private / utility pages: keep out of the index but let crawlers follow links. */
  noIndex?: boolean;
}

export function buildMetadata(input: BuildMetadataInput): Metadata {
  const url = absoluteUrl(input.path);
  const image = absoluteUrl(input.image || SITE.ogImage);
  const ogTitle = input.ogTitle || input.title;
  const ogDescription = input.ogDescription || input.description;

  return {
    title: input.title,
    description: input.description,
    keywords: input.keywords ? [...input.keywords] : undefined,
    alternates: { canonical: url },
    robots: input.noIndex
      ? { index: false, follow: true, googleBot: { index: false, follow: true } }
      : undefined,
    openGraph: {
      type: input.type || "website",
      url,
      siteName: SITE.name,
      locale: SITE.locale,
      title: ogTitle,
      description: ogDescription,
      images: [{ url: image, width: 1200, height: 630, alt: input.imageAlt || ogTitle }],
      ...(input.type === "article"
        ? {
            publishedTime: input.publishedTime,
            modifiedTime: input.modifiedTime || input.publishedTime,
            authors: input.authors,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDescription,
      images: [image],
      site: SITE.twitterHandle,
      creator: SITE.twitterHandle,
    },
  };
}

/** Search-engine ownership verification (Google Search Console, Bing Webmaster Tools, Yandex). */
export function verificationMetadata(): Metadata["verification"] {
  const google = process.env.GOOGLE_SITE_VERIFICATION?.trim();
  const bing = process.env.BING_SITE_VERIFICATION?.trim();
  const yandex = process.env.YANDEX_SITE_VERIFICATION?.trim();
  const other: Record<string, string> = {};
  if (bing) other["msvalidate.01"] = bing;
  if (!google && !yandex && !bing) return undefined;
  return {
    google: google || undefined,
    yandex: yandex || undefined,
    other: Object.keys(other).length ? other : undefined,
  };
}

// -----------------------------------------------------------------------------
// JSON-LD builders (schema.org)
// -----------------------------------------------------------------------------

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE.url}/#organization`,
    name: SITE.name,
    legalName: SITE.legalName,
    url: SITE.url,
    logo: absoluteUrl(SITE.logo),
    description: SITE.description,
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE.url}/#website`,
    name: SITE.name,
    url: SITE.url,
    inLanguage: "en",
    publisher: { "@id": `${SITE.url}/#organization` },
  };
}

export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function articleJsonLd(input: {
  title: string;
  description: string;
  path: string;
  datePublished: string;
  dateModified?: string;
  author: string;
  section?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: input.title,
    description: input.description,
    url: absoluteUrl(input.path),
    mainEntityOfPage: absoluteUrl(input.path),
    datePublished: input.datePublished,
    dateModified: input.dateModified || input.datePublished,
    articleSection: input.section,
    image: absoluteUrl(SITE.ogImage),
    author: { "@type": "Organization", name: input.author },
    publisher: { "@id": `${SITE.url}/#organization` },
  };
}

export function faqJsonLd(items: Array<{ q: string; a: string }>, path?: string) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    ...(path ? { url: absoluteUrl(path) } : {}),
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}
