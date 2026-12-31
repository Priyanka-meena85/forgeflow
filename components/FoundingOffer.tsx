import { FOUNDING_OFFER, FOUNDING_TEXT } from "@/lib/plans";

export function FoundingOffer() {
  if (!FOUNDING_OFFER) return null;
  return (
    <p className="rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-center text-sm font-semibold text-emerald-900">
      {FOUNDING_TEXT}
    </p>
  );
}
