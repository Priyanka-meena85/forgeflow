import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Sign In | ForgeFlow Industrial AEO",
  description: "Sign in to your ForgeFlow workspace to manage industrial AEO campaigns, publishing queues and answer engine analytics.",
  path: "/auth/login",
  noIndex: true,
});

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
