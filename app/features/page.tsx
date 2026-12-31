import Link from "next/link";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";

const FEATURES = [
  ["Industrial taxonomies", "Start from failure modes and equipment categories instead of generic keywords."],
  ["Draft generation", "Create structured drafts with an answer summary, sections and FAQs."],
  ["Engineer sign-off", "Nothing is published until an engineer approves it under their own account. Editing approved text sends it back to review."],
  ["Structured data", "TechArticle and FAQ JSON-LD with each page, plus clean HTML export."],
  ["Publishing", "Send approved pages to WordPress, Webflow or your own signed webhook."],
  ["Enquiry capture", "Embed a request form and see enquiries in your workspace."],
  ["Team and roles", "Owner, admin, reviewer and author roles with two-factor sign-in."],
  ["Audit trail", "Approvals and changes are recorded in a tamper-evident log."],
];

export default function FeaturesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-humanist">
      <PublicNavbar />
      <main className="flex-1 px-4 sm:px-6 py-12 sm:py-16">
        <div className="max-w-5xl mx-auto space-y-10">
          <header className="text-center max-w-2xl mx-auto space-y-3">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">What ForgeFlow does</h1>
            <p className="text-sm sm:text-base text-slate-600">Turn equipment knowledge into engineer-reviewed pages built for Google and AI answer engines.</p>
          </header>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {FEATURES.map(([title, text]) => (
              <section key={title} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
                <h2 className="text-base font-bold">{title}</h2>
                <p className="mt-2 text-sm text-slate-600">{text}</p>
              </section>
            ))}
          </div>
          <p className="text-center">
            <Link href="/auth/register" className="btn-primary-premium inline-block px-6 py-3 text-sm">Create free account</Link>
          </p>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
