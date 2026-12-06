import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy | ForgeFlow Industrial AEO & SEO SaaS",
  description: "ForgeFlow's commitment to industrial data privacy, GDPR, CCPA and enterprise CAD file governance.",
  path: "/privacy",
});

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
