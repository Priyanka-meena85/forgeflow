import { INDUSTRIAL_SECTORS } from "@/lib/industriesDirectory";
import { BLOG_POSTS } from "@/lib/blogPosts";
import { SITE, absoluteUrl } from "@/lib/seo";

/**
 * /llms.txt — the proposed llmstxt.org format: a curated Markdown map of the site for
 * AI tools. It is a hint for LLM agents, NOT a ranking signal or an indexing guarantee;
 * robots.txt, the sitemap and good content still do the real work.
 */
export const dynamic = "force-static";

export function GET() {
  const link = (title: string, path: string, note?: string) =>
    `- [${title}](${absoluteUrl(path)})${note ? `: ${note}` : ""}`;

  const body = `# ${SITE.name}

> ${SITE.description}

ForgeFlow is a B2B SaaS platform for industrial equipment manufacturers. It turns engineering
specifications (CAD/STEP files, spec sheets, standards such as ASHRAE, ISO, DIN and JIS) into
engineer-reviewed web content with schema.org markup, built to be cited by answer engines.

## Product

${link("Platform features", "/features", "AEO simulator, engineering QA gates, CAD inspector, CMS publishing")}
${link("Pricing", "/pricing", "Pilot, Growth and Enterprise plans; 14-day free pilot")}
${link("Integrations", "/integrations", "WordPress, Webflow, Shopify, Contentful, SAP ERP, REST API")}
${link("Free AEO audit", "/audit", "scan a manufacturing website for SEO and AI-search readiness")}
${link("Trust center", "/trust", "security, compliance and CAD data handling")}
${link("ForgeFlow vs Clearscope", "/vs/clearscope")}

## Industries

${INDUSTRIAL_SECTORS.map((s) => link(s.title, `/industries/${s.slug}`, `${s.standard}`)).join("\n")}

## Articles

${BLOG_POSTS.map((p) => link(p.title, `/blog/${p.slug}`, p.excerpt)).join("\n")}

## Optional

${link("Case studies", "/case-studies")}
${link("Partner program", "/partners")}
${link("Workflow guide", "/workflow-guide")}
${link("Changelog", "/changelog")}
${link("Privacy policy", "/privacy")}
${link("Terms of service", "/terms")}
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
