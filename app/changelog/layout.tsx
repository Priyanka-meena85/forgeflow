import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Engineering Changelog | ForgeFlow Industrial AEO",
  description: "Release notes, feature launches and infrastructure updates for the ForgeFlow Industrial AEO & SEO platform.",
  path: "/changelog",
});

export default function ChangelogLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
