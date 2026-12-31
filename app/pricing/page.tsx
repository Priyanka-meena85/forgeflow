import Link from "next/link";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { FoundingOffer } from "@/components/FoundingOffer";
import { PLANS, PLAN_POINTS, pagesLabel, usd } from "@/lib/plans";

export default function PricingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-humanist">
      <PublicNavbar />
      <main className="flex-1 px-4 sm:px-6 py-12 sm:py-16">
        <div className="max-w-5xl mx-auto space-y-10">
          <header className="text-center max-w-2xl mx-auto space-y-3">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Industrial SEO Subscription Plans</h1>
            <p className="text-sm sm:text-base text-slate-600">A fixed monthly price per page volume. New accounts start free, and you upgrade from Billing inside the app.</p>
          </header>
          <FoundingOffer />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {PLANS.map((plan) => (
              <section key={plan.id} id={plan.id} className={`flex flex-col rounded-3xl bg-white p-6 ${plan.id === "growth" ? "border-2 border-sky-600 shadow-lg" : "border border-slate-200 shadow-xs"}`}>
                <h2 className="text-base font-bold">{plan.name}</h2>
                <p className="mt-3 text-4xl font-black">{plan.monthly === null && <span className="text-sm font-medium text-slate-500">from </span>}{usd(plan.annual)}<span className="text-sm font-medium text-slate-500"> /month</span></p>
                <p className="text-xs text-slate-500">{plan.monthly === null ? "Annual contract only" : `Billed annually, or ${usd(plan.monthly)} month to month`}</p>
                <ul className="mt-4 mb-6 space-y-2 text-sm text-slate-600">
                  {[pagesLabel(plan.pageLimit), plan.seats ? `${plan.seats} team seats` : "Unlimited team seats", ...PLAN_POINTS[plan.id]].map((point) => (
                    <li key={point} className="flex items-center gap-2"><span className="css-icon-check text-emerald-600"></span>{point}</li>
                  ))}
                </ul>
                <Link href={plan.id === "enterprise" ? "/demo?tier=enterprise" : "/auth/register"} className="mt-auto block rounded-xl bg-sky-600 py-3 text-center text-sm font-bold text-white hover:bg-sky-700">
                  {plan.id === "enterprise" ? "Contact sales" : "Get started"}
                </Link>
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
