import Link from "next/link";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";

export default function ClearscopeComparisonPage() {
  const COMPARISON_ROWS = [
    { feature: "Focus", forgeflow: "Industrial equipment manufacturers", clearscope: "General content optimization", note: "ForgeFlow starts from equipment and failure-mode taxonomies." },
    { feature: "Structured data", forgeflow: "TechArticle and FAQ JSON-LD with each page", clearscope: "Check the vendor’s current features", note: "Exported with clean HTML." },
    { feature: "Engineer sign-off", forgeflow: "Required before publishing", clearscope: "Check the vendor’s current features", note: "Edited text must be approved again." },
    { feature: "Publishing", forgeflow: "WordPress, Webflow or signed webhook", clearscope: "Check the vendor’s current features", note: "Or download the HTML." },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-humanist">
      <PublicNavbar />

      <main className="flex-1 py-16 sm:py-20 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto space-y-16">
          {/* Hero */}
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <span className="text-[11px] font-mono uppercase font-bold tracking-widest text-cyan-700 bg-cyan-50 border border-cyan-200 px-3 py-1 rounded-full">
              Platform Benchmark
            </span>
            <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
              ForgeFlow vs. Clearscope
            </h1>
            <p className="text-slate-500 text-sm sm:text-base leading-relaxed">
              Why manufacturing OEMs and industrial technical teams outgrow generic keyword graders and choose ForgeFlow for deterministic Answer Engine Optimization.
            </p>
          </div>

          {/* Comparison Matrix Table */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-mono uppercase">
                    <th className="p-4 sm:p-5 text-slate-500 font-bold">Capability</th>
                    <th className="p-4 sm:p-5 text-cyan-700 font-bold bg-cyan-50">
                      ForgeFlow Industrial AEO
                    </th>
                    <th className="p-4 sm:p-5 text-slate-500 font-bold">Clearscope</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.feature} className="hover:bg-slate-100 transition">
                      <td className="p-4 sm:p-5 font-bold text-slate-900 align-top">
                        <div>{row.feature}</div>
                        <div className="text-[11px] text-slate-500 font-normal mt-1 leading-normal">
                          {row.note}
                        </div>
                      </td>
                      <td className="p-4 sm:p-5 text-cyan-700 font-medium bg-cyan-50 align-top">
                        <div className="flex items-start gap-2">
                          <span className="css-icon-check text-cyan-700 shrink-0 mt-0.5"></span>
                          <span>{row.forgeflow}</span>
                        </div>
                      </td>
                      <td className="p-4 sm:p-5 text-slate-500 align-top">
                        <div className="flex items-start gap-2">
                          <span className="text-slate-600 shrink-0 font-bold">&times;</span>
                          <span>{row.clearscope}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Deep-Dive Why Sections */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
              <h2 className="text-xl font-bold text-slate-900">The Cost of Generic SEO Graders</h2>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                Tools like Clearscope were designed when search was ten blue links and keyword repetition boosted ranking. When applied to industrial manufacturing, they reward superficial marketing jargon and punish precise technical formulas.
              </p>
              <p className="text-slate-500 text-xs leading-relaxed">
                Answer engines like Perplexity ignore fluffy prose and cite structured, verified data schemas. ForgeFlow was built specifically to extract and syndicate this engineering precision.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
              <h2 className="text-xl font-bold text-slate-900">Engineered for Technical Credibility</h2>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                With ForgeFlow, your chief metallurgist or chief reliability engineer signs off on content within the platform before publication. Our Deterministic QA studio enforces zero-tolerance deviation on CAD geometry and ASTM alloy ratings.
              </p>
              <p className="text-slate-500 text-xs leading-relaxed">
                Result: Your brand becomes the authoritative reference that Perplexity and ChatGPT cite when engineers troubleshoot critical systems.
              </p>
            </div>
          </div>

          {/* CTA Bar */}
          <div className="bg-gradient-to-r from-white to-cyan-50 border border-cyan-200 rounded-2xl p-8 sm:p-12 text-center space-y-6">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              Ready to Upgrade to True Industrial AEO?
            </h2>
            <p className="text-slate-500 text-sm max-w-xl mx-auto">
              Migrate your industrial catalog to ForgeFlow in minutes. We provide automated PDF and STEP file ingestion during pilot onboarding.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/demo"
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition shadow-lg shadow-cyan-500/20"
              >
                Schedule Technical Migration Review &rarr;
              </Link>
              <Link
                href="/pricing"
                className="w-full sm:w-auto px-6 py-3 rounded-xl border border-slate-200 hover:bg-slate-200 text-slate-600 font-bold text-xs uppercase tracking-wider transition"
              >
                Explore Pricing Tiers
              </Link>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
