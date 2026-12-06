import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Create Account | ForgeFlow Industrial AEO",
  description: "Start your 14-day free pilot of ForgeFlow. No credit card required. Pre-built industrial taxonomies for 7 verticals.",
  path: "/auth/register",
});

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
