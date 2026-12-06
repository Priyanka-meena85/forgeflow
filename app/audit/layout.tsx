import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Free Industrial AEO & SEO Audit | ForgeFlow",
  description: "Scan your manufacturing website for free. Check technical SEO, schema markup and AI answer engine readiness for ChatGPT, Perplexity and Google AI Overviews.",
  path: "/audit",
});

export default function AuditLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
