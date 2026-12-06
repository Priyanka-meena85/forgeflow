import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Pricing & Plans | ForgeFlow — Industrial AEO & SEO Content Engine",
  description: "Transparent pricing for industrial manufacturers. Industrial Pilot from $199/mo, Growth OEM $479/mo, Enterprise Global $1,199/mo. ROI calculator included. 14-day free pilot.",
  path: "/pricing",
});

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
