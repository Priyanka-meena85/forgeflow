import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Accept Workspace Invitation | ForgeFlow",
  description: "Join your team workspace on ForgeFlow.",
  path: "/accept-invite",
  noIndex: true,
});

export default function AcceptInviteLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
