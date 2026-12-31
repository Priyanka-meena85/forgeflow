import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { PLANS, usd } from "@/lib/plans";

export const metadata: Metadata = buildMetadata({
  title: "Pricing & Plans | ForgeFlow — Industrial AEO & SEO Content Engine",
  description: `Industrial SEO and AEO plans from ${usd(PLANS[0].annual)}/month billed annually. ${PLANS.map((p) => `${p.name} ${usd(p.annual)}`).join(", ")}.`,
  path: "/pricing",
});

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
