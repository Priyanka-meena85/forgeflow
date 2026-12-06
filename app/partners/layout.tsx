import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Partner & Agency Reseller Program | ForgeFlow",
  description: "Partner with ForgeFlow. Earn 20–25% recurring commissions, unlock co-marketing MDF funds and modernize your industrial clients for the AI search era.",
  path: "/partners",
});

export default function PartnersLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
