import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "User Workflow Guide & Role Playbook | ForgeFlow",
  description: "Visual working guide and role-based workflows for ForgeFlow: discovery, execution and SOPs for Owner, Admin, Author, Reviewer and Member.",
  path: "/workflow-guide",
});

export default function WorkflowGuideLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
