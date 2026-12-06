import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "ForgeFlow Mission Control | Industrial AEO Console",
  description: "Enterprise workspace for industrial taxonomies, AEO schema graphs, CAD tolerance inspection and publishing pipeline.",
  path: "/dashboard",
  noIndex: true,
});

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
