import Link from "next/link";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";

const INTEGRATIONS = [
  ["WordPress", "Publish through the WordPress REST API with an application password."],
  ["Webflow", "Create items through the Webflow CMS API."],
  ["Signed webhook", "Receive each approved page as JSON with an HMAC signature, for any other system."],
  ["HTML export", "Download a page with its JSON-LD and post it anywhere."],
];

export default function IntegrationsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-humanist">
      <PublicNavbar />
      <main className="flex-1 px-4 sm:px-6 py-12 sm:py-16">
        <div className="max-w-5xl mx-auto space-y-10">
          <header className="text-center max-w-2xl mx-auto space-y-3">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Integrations</h1>
            <p className="text-sm sm:text-base text-slate-600">Where your approved pages can go.</p>
          </header>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {INTEGRATIONS.map(([title, text]) => (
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
