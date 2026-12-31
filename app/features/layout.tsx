import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Platform Features | ForgeFlow — Industrial AEO Suite",
  description: "Industrial draft generation, engineer sign-off, JSON-LD, CMS publishing and enquiry capture for equipment manufacturers.",
  path: "/features",
});

export default function FeaturesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
