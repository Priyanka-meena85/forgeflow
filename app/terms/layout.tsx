import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Terms of Service | ForgeFlow Industrial AEO & SEO SaaS",
  description: "Enterprise terms of service, acceptable use policy and SLA commitments for the ForgeFlow Industrial AEO platform.",
  path: "/terms",
});

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
