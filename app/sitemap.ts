import type { MetadataRoute } from "next";
import { INDUSTRIAL_SECTORS } from "@/lib/industriesDirectory";
import { BLOG_POSTS, blogPostIsoDate } from "@/lib/blogPosts";
import { absoluteUrl } from "@/lib/seo";

/**
 * XML sitemap served at /sitemap.xml — submit it in Google Search Console and
 * Bing Webmaster Tools.
 *
 * Only lists ForgeFlow's own public, indexable marketing URLs. Customer drafts are
 * published to the customer's own domains/CMS, so they belong in *their* sitemaps:
 * listing them here would leak tenant data and search engines reject cross-host URLs.
 */

// Stable "last updated" date for static marketing pages. Bump on meaningful content changes
// (using `new Date()` makes every URL look modified on each crawl, which search engines ignore).
const CONTENT_UPDATED = new Date("2026-12-06");

type Freq = NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;

const STATIC_ROUTES: Array<{ path: string; priority: number; changeFrequency: Freq }> = [
  { path: "/", priority: 1.0, changeFrequency: "weekly" },
  { path: "/features", priority: 0.9, changeFrequency: "weekly" },
  { path: "/industries", priority: 0.9, changeFrequency: "weekly" },
  { path: "/pricing", priority: 0.9, changeFrequency: "monthly" },
  { path: "/demo", priority: 0.9, changeFrequency: "monthly" },
  { path: "/audit", priority: 0.9, changeFrequency: "monthly" },
  { path: "/integrations", priority: 0.8, changeFrequency: "monthly" },
  { path: "/case-studies", priority: 0.8, changeFrequency: "weekly" },
  { path: "/blog", priority: 0.8, changeFrequency: "weekly" },
  { path: "/vs/clearscope", priority: 0.8, changeFrequency: "monthly" },
  { path: "/trust", priority: 0.7, changeFrequency: "monthly" },
  { path: "/partners", priority: 0.7, changeFrequency: "monthly" },
  { path: "/workflow-guide", priority: 0.6, changeFrequency: "monthly" },
  { path: "/changelog", priority: 0.6, changeFrequency: "weekly" },
  { path: "/auth/register", priority: 0.5, changeFrequency: "yearly" },
  { path: "/privacy", priority: 0.3, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.3, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: absoluteUrl(route.path),
    lastModified: CONTENT_UPDATED,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const industryRoutes: MetadataRoute.Sitemap = INDUSTRIAL_SECTORS.map((sector) => ({
    url: absoluteUrl(`/industries/${sector.slug}`),
    lastModified: CONTENT_UPDATED,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const blogRoutes: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => ({
    url: absoluteUrl(`/blog/${post.slug}`),
    lastModified: new Date(blogPostIsoDate(post)),
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  return [...staticRoutes, ...industryRoutes, ...blogRoutes];
}
