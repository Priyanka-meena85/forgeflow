"use client";

import { useState } from "react";

interface SowData {
  sowId: string;
  createdAt: string;
  client: {
    companyName: string;
    contactName: string;
    email: string;
    estimatedCatalogSkus: number;
    primaryStandards: string[];
  };
  deliverables: string[];
  commercials: {
    implementationFee: string;
    monthlySubscription: string;
    targetDelivery: string;
  };
  status: string;
}

export function WhiteGloveOnboardingModal({
  isOpen,
  onClose,
  initialCompanyName,
}: {
  isOpen: boolean;
  onClose: () => void;
  initialCompanyName?: string;
}) {
  const [companyName, setCompanyName] = useState(initialCompanyName || "");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [catalogSize, setCatalogSize] = useState("250");
  const [loading, setLoading] = useState(false);
  const [sow, setSow] = useState<SowData | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/concierge/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName,
          contactName,
          email,
          catalogSize: parseInt(catalogSize, 10),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to register concierge engagement");
      }
      setSow(data.sow);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Submission failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-50 border border-slate-200 rounded-xl shadow-2xl p-5 sm:p-8 text-slate-900 my-auto max-h-[90dvh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div>
            <span className="px-2.5 py-0.5 text-xs font-mono bg-amber-50 text-amber-700 border border-amber-200 rounded">
              WHITE-GLOVE CONCIERGE
            </span>
            <h2 className="text-lg sm:text-xl font-bold mt-1 text-slate-900">
              Assisted Enterprise Implementation Sprint
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-600 text-sm p-1 rounded"
          >
            ✕
          </button>
        </div>

        {sow ? (
          <div className="mt-6 space-y-6">
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-700 text-sm">
              <strong className="block text-emerald-700 font-semibold mb-1">
                Statement of Work #{sow.sowId} Generated!
              </strong>
              Your dedicated Industrial Solutions Engineer will reach out within 2 business hours.
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3 bg-white border border-slate-200 rounded">
                <span className="font-mono text-slate-500 uppercase">Commercial Terms:</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                  <div>
                    <span className="text-slate-500">Implementation:</span>
                    <p className="font-bold text-slate-900">{sow.commercials.implementationFee}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Recurring Tier:</span>
                    <p className="font-bold text-slate-900">{sow.commercials.monthlySubscription}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Target delivery:</span>
                    <p className="font-bold text-slate-900">{sow.commercials.targetDelivery}</p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-slate-600 uppercase font-mono mb-2">Scope of Work:</h4>
                <ul className="space-y-1.5 list-disc list-inside text-slate-500">
                  {sow.deliverables.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded border border-slate-200 transition"
              >
                Print / Save SOW PDF
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded transition"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <p className="text-xs text-slate-500">
              Our Senior Solutions Engineers handle 100% of the heavy lifting: CAD parsing, GD&T tolerance mapping, and direct CMS schema injection for your enterprise catalog.
            </p>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-xs">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Company / OEM Name</label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Apex Hydraulic Motion LLC"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded text-sm text-slate-900 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Engineering Contact Name</label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="e.g. Marcus Vance"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded text-sm text-slate-900 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Corporate Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. m.vance@apexmotion.com"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded text-sm text-slate-900 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Catalog Size (Estimated SKUs / CAD Drawings)</label>
              <select
                value={catalogSize}
                onChange={(e) => setCatalogSize(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded text-sm text-slate-900 focus:outline-none focus:border-indigo-500"
              >
                <option value="100">Up to 100 SKUs (Pilot Sprint)</option>
                <option value="250">Up to 250 SKUs (Growth OEM)</option>
                <option value="500">Up to 500 SKUs (Enterprise Comprehensive)</option>
                <option value="1500">1,000+ SKUs (Custom Multi-Plant Implementation)</option>
              </select>
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 rounded border border-slate-200 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2 text-xs font-bold bg-amber-600 hover:bg-amber-500 text-black rounded transition disabled:opacity-50"
              >
                {loading ? "Generating SOW..." : "Generate Concierge SOW ($4,500)"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
