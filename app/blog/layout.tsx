import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Industrial AEO & Technical SEO Insights | ForgeFlow Blog",
  description: "Engineering guides, Answer Engine Optimization strategies and technical whitepapers on ranking manufacturing data in Perplexity, ChatGPT and Google AI Overviews.",
  path: "/blog",
});

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
