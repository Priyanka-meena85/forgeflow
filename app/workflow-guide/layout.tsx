import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "User Workflow Guide & Role Playbook | ForgeFlow",
  description: "Complete visual working guide and role-based workflows for ForgeFlow: pre-login discovery, post-login execution, and SOPs for Owner, Admin, Author, Reviewer, and Member.",
  openGraph: {
    title: "ForgeFlow User Workflow Guide & Multi-Role Playbook",
    description: "Visual standard operating procedures and workflows for industrial SEO and AEO content engineering.",
    type: "website",
  },
};

export default function WorkflowGuideLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
