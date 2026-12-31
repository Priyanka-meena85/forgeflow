import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "CMS & System Integrations | ForgeFlow — WordPress, Webflow, Shopify",
  description: "Publish engineer-approved industrial pages to WordPress, Webflow or a signed webhook, or export HTML.",
  path: "/integrations",
});

export default function IntegrationsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
