import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import Link from "next/link";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";

export const metadata: Metadata = buildMetadata({
  title: "Security & Data Handling | ForgeFlow",
  description: "How ForgeFlow protects accounts and workspace data, and which certifications it does not hold.",
  path: "/trust",
});

const CONTROLS = [
  ["Sign-in", "Passwords are stored only as salted hashes. Two-factor codes and a signed-in device list are available."],
  ["Access", "Role-based permissions, with workspace data scoped to your organization."],
  ["Stored credentials", "CMS keys are encrypted with AES-256-GCM."],
  ["Accountability", "Changes and approvals are written to a tamper-evident audit log."],
];

export default function TrustCenterPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-humanist">
      <PublicNavbar />
      <main className="flex-1 px-4 sm:px-6 py-12 sm:py-16">
        <div className="max-w-5xl mx-auto space-y-10">
          <header className="text-center max-w-2xl mx-auto space-y-3">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Security and data handling</h1>
            <p className="text-sm sm:text-base text-slate-600">How your workspace is protected today.</p>
          </header>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {CONTROLS.map(([title, text]) => (
              <section key={title} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
                <h2 className="text-base font-bold">{title}</h2>
                <p className="mt-2 text-sm text-slate-600">{text}</p>
              </section>
            ))}
          </div>
          <section className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-900">
            <h2 className="font-bold">Certifications</h2>
            <p className="mt-1">ForgeFlow does not currently hold SOC 2, ISO 27001 or ITAR certification. Do not upload export-controlled data.</p>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
            <h2 className="font-bold text-slate-900">Services that process data</h2>
            <p className="mt-1">Stripe handles payments, Resend sends email, and Google Gemini processes the text you submit to AI features. Data is also stored with the hosting and database providers of this deployment.</p>
          </section>
          <p className="text-center">
            <Link href="/auth/register" className="btn-primary-premium inline-block px-6 py-3 text-sm">Create free account</Link>
          </p>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
