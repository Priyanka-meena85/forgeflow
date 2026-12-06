import type { MetadataRoute } from "next";
import { SITE } from "@/lib/seo";

const PRIVATE_PATHS = [
  "/api/",
  "/dashboard",
  "/admin",
  "/workspace",
  "/accept-invite",
  "/verify-email",
  "/reset-password",
  "/forgot-password",
  "/auth/login",
];

// AI answer-engine crawlers we *want* reading public content (AEO visibility).
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Perplexity-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE_PATHS },
      { userAgent: AI_CRAWLERS, allow: ["/", "/llms.txt"], disallow: PRIVATE_PATHS },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
