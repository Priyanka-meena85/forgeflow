import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Platform Features | ForgeFlow — Industrial AEO Suite",
  description: "Live AI answer engine simulator (Google AI Overviews, Perplexity, ChatGPT), deterministic engineering QA studio, 3D CAD inspector and 1-click headless CMS publishing for industrial OEMs.",
  path: "/features",
});

export default function FeaturesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
