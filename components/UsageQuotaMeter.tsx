"use client";

import { useEffect, useState } from "react";

type Usage = { planName: string; monthlyUsed: number; monthlyLimit: number; remaining: number; percentUsed: number; subscriptionStatus: string };

export function UsageQuotaMeter() {
  const [usage, setUsage] = useState<Usage | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/billing/usage", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error();
        setUsage((await res.json()).billing);
      })
      .catch(() => setMessage("Could not load your usage. Reload to try again."));
  }, []);

  const openPortal = async () => {
    setMessage("");
    try {
      const res = await fetch("/api/billing/portal", { method: "POST" });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error);
      window.location.assign(data.url);
    } catch (error) {
      setMessage(error instanceof Error && error.message ? error.message : "The billing portal is not available.");
    }
  };

  return (
    <section className="card-premium rounded-2xl p-5 sm:p-6 space-y-4">
      <h2 className="text-base font-bold text-slate-900">Usage this billing cycle</h2>
      {usage && (
        <>
          <p className="text-xs text-slate-600">
            {usage.planName} plan ({usage.subscriptionStatus})
          </p>
          <p className="text-2xl font-black text-slate-900">
            {usage.monthlyUsed} <span className="text-sm font-semibold text-slate-500">of {usage.monthlyLimit} pages</span>
          </p>
          <div className="h-2 rounded-full bg-slate-100" role="progressbar" aria-label="Pages used" aria-valuenow={usage.percentUsed} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-2 rounded-full bg-sky-600" style={{ width: `${usage.percentUsed}%` }} />
          </div>
          <p className="text-xs text-slate-600">{usage.remaining} pages remaining.</p>
        </>
      )}
      {!usage && !message && <p className="text-xs text-slate-500">Loading…</p>}
      {message && <p role="status" className="text-xs text-rose-700">{message}</p>}
      <button type="button" onClick={() => void openPortal()} className="btn-secondary-premium px-4 py-2 text-xs">
        Manage billing
      </button>
    </section>
  );
}
