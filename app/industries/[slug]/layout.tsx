import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { getIndustryBySlug } from "@/lib/industriesDirectory";
import { breadcrumbJsonLd, buildMetadata } from "@/lib/seo";

function truncate(text: string, max: number) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,.;:]$/, "")}…`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const sector = getIndustryBySlug(slug);
  if (!sector) {
    return { title: "Industry Not Found | ForgeFlow", robots: { index: false } };
  }
  return buildMetadata({
    title: `${sector.title} SEO & AEO Content | ForgeFlow — ${sector.standard}`,
    description: truncate(
      `Engineer-verified SEO & AEO content for ${sector.title} manufacturers. ${sector.capsuleText} Covers ${sector.equipment} with ${sector.standard} compliance.`,
      158,
    ),
    path: `/industries/${sector.slug}`,
    ogTitle: `${sector.title} — Industrial AEO Content | ForgeFlow`,
    keywords: [sector.title, sector.shortTitle, sector.standard, sector.equipment, "industrial SEO", "AEO"],
  });
}

export default async function IndustrySectorLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const sector = getIndustryBySlug(slug);
  return (
    <>
      {sector && (
        <JsonLd
          data={breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Industries", path: "/industries" },
            { name: sector.title, path: `/industries/${sector.slug}` },
          ])}
        />
      )}
      {children}
    </>
  );
}
