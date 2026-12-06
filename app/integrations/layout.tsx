import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "CMS & System Integrations | ForgeFlow — WordPress, Webflow, Shopify",
  description: "1-click publishing to WordPress, Webflow, Shopify B2B and Contentful, plus SAP ERP sync and a developer REST API for industrial OEM content.",
  path: "/integrations",
});

export default function IntegrationsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
