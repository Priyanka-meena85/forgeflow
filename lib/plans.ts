/** Prices and limits shown anywhere in the product come from here. Stripe prices must match. */
export const PLANS = [
  { id: "pilot", name: "Starter", annual: 399, monthly: 499, pageLimit: 20, seats: 5 },
  { id: "growth", name: "Growth", annual: 999, monthly: 1199, pageLimit: 60, seats: 15 },
  { id: "enterprise", name: "Enterprise", annual: 2500, monthly: null, pageLimit: 200, seats: null },
] as const;

export type PlanId = (typeof PLANS)[number]["id"];

export const usd = (value: number) => `$${value.toLocaleString("en-US")}`;
/** Enterprise is a quoted annual contract: its figures are a starting point, not a fixed price. */
export const pagesLabel = (pageLimit: number) => `${pageLimit.toLocaleString("en-US")}${pageLimit >= 200 ? "+" : ""} pages / month`;

/** Only things the product really does today. */
export const PLAN_POINTS: Record<PlanId, string[]> = {
  pilot: ["Draft generation from industrial taxonomies", "Engineer review and sign-off", "Schema and HTML export"],
  growth: ["Everything in Starter", "Publish to WordPress, Webflow or a webhook", "Website enquiry capture"],
  enterprise: ["Everything in Growth", "Tamper-evident audit log", "Invoice or purchase-order billing"],
};

/** Turn on only once both Stripe coupons exist. Turn off after the tenth customer. */
export const FOUNDING_OFFER = process.env.NEXT_PUBLIC_FOUNDING_OFFER === "true";
export const FOUNDING_TEXT =
  "Founding offer for our first 10 customers on Starter and Growth: 40% off for six months on monthly billing, or 20% off the first year on annual billing.";
