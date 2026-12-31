/** Prices and limits shown anywhere in the product come from here. Stripe prices must match. */
export const PLANS = [
  { id: "pilot", name: "Industrial Pilot", annual: 799, monthly: 999, pageLimit: 50, seats: 5 },
  { id: "growth", name: "Growth OEM", annual: 1499, monthly: 1799, pageLimit: 200, seats: 15 },
  { id: "enterprise", name: "Enterprise", annual: 3499, monthly: 3999, pageLimit: 1000, seats: null },
] as const;

export type PlanId = (typeof PLANS)[number]["id"];

export const usd = (value: number) => `$${value.toLocaleString("en-US")}`;
export const pagesLabel = (pageLimit: number) => `${pageLimit.toLocaleString("en-US")} pages / month`;

/** Only things the product really does today. */
export const PLAN_POINTS: Record<PlanId, string[]> = {
  pilot: ["Draft generation from industrial taxonomies", "Engineer review and sign-off", "Schema and HTML export"],
  growth: ["Everything in Pilot", "Publish to WordPress, Webflow or a webhook", "Website enquiry capture"],
  enterprise: ["Everything in Growth", "Tamper-evident audit log", "Invoice or purchase-order billing"],
};
