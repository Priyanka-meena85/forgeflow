import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "ForgeFlow vs Clearscope: Comparison for Industrial B2B SEO",
  description: "Why manufacturing OEMs and industrial marketers choose ForgeFlow over Clearscope: CAD STEP extraction, DIN/JIS crosswalks and AEO answer engine tracking compared.",
  path: "/vs/clearscope",
});

export default function ClearscopeComparisonLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
