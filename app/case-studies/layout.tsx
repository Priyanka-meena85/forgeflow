import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Industrial Case Studies & ROI Benchmarks | ForgeFlow",
  description: "Real-world data and verifiable ROI metrics from manufacturing OEMs, Tier-1 automotive suppliers and precision tooling teams optimizing for AI answer engines.",
  path: "/case-studies",
});

export default function CaseStudiesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
