import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Book an Enterprise Demo | ForgeFlow Industrial AEO & SEO",
  description: "Schedule a 1-on-1 demonstration of ForgeFlow. See real-time answer engine tracking, CAD schema extraction and DIN/JIS standards crosswalk in action.",
  path: "/demo",
});

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
