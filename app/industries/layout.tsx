import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Industrial Verticals Directory | ForgeFlow — Pre-Built Sector Taxonomies",
  description: "Pre-built industrial vertical taxonomies: HVAC & Refrigeration (ASHRAE 90.1), Food & Beverage (3-A Sanitary), Automotive Tier-1 (IATF 16949), Precision CNC (ISO 230-3), Plastics, Hydraulics and Heavy Mining.",
  path: "/industries",
});

export default function IndustriesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
