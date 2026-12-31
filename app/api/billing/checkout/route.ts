import Stripe from "stripe";
import { getSessionUser, canManageBilling } from "@/lib/auth";
import { errorResponse } from "@/lib/http";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { PLAN_CONFIGS } from "@/lib/billing";
import { FOUNDING_OFFER } from "@/lib/plans";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return errorResponse("Sign in to manage billing.", 401);
  if (!canManageBilling(user)) return errorResponse("Only Owners and Admins can manage billing.", 403);

  const body: unknown = await request.json().catch(() => null);
  const planRaw = body && typeof body === "object" ? (body as { plan?: unknown }).plan : null;
  const plan = typeof planRaw === "string" && planRaw.length <= 32 ? planRaw.toLowerCase() : "pilot";

  const targetPlan = PLAN_CONFIGS[plan] || PLAN_CONFIGS.pilot;
  const cycle = (body as { cycle?: unknown } | null)?.cycle === "monthly" ? "monthly" : "annual";

  // Development / Demo Mode Mock Checkout (if Stripe Secret Key is not configured)
  if (!process.env.STRIPE_SECRET_KEY) {
    // Never hand out paid plans for free on a live deployment.
    if (process.env.NODE_ENV === "production") return errorResponse("Billing is not configured yet.", 503);
    if (user.organizationId) {
      await db.organization.update({
        where: { id: user.organizationId },
        data: {
          plan: targetPlan.id,
          monthlyPagesLimit: targetPlan.monthlyLimit,
          subscriptionStatus: "active",
        },
      }).catch((e) => console.warn("Could not update org plan in mock checkout:", e));
    }
    const origin = new URL(request.url).origin;
    return NextResponse.json({
      url: `${origin}/?billing=success&plan=${targetPlan.id}&mock=true`,
      isMock: true,
      message: `Demo checkout: Upgraded organization to ${targetPlan.name} (${targetPlan.monthlyLimit} pages/mo).`,
    });
  }

  // One Stripe price per plan and billing cycle. There is deliberately no fallback to a price of
  // unknown cycle, which could charge something other than what the customer chose.
  const tier = plan === "growth" ? "GROWTH" : plan === "starter" || plan === "pilot" ? "STARTER" : null;
  const priceId = tier ? process.env[`STRIPE_PRICE_${tier}_${cycle.toUpperCase()}`]?.trim() : undefined;

  if (!priceId) {
    console.error(`Stripe price ID is not configured for plan ${plan} (${cycle}).`);
    return errorResponse("Checkout is not available for this plan.", 503);
  }

  // The advertised founding offer must be applied, never silently skipped. New subscribers only.
  let coupon: string | undefined;
  if (FOUNDING_OFFER) {
    const org = await db.organization.findUnique({ where: { id: user.organizationId } });
    if (!org?.stripeSubscriptionId) {
      coupon = process.env[`STRIPE_COUPON_FOUNDING_${cycle.toUpperCase()}`]?.trim();
      if (!coupon) {
        console.error(`Founding offer is on but the ${cycle} coupon is not configured.`);
        return errorResponse("Checkout is not available right now.", 503);
      }
    }
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const origin = new URL(request.url).origin;
  let session: Stripe.Checkout.Session;
  try {
    session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: priceId, quantity: 1 }],
    ...(coupon ? { discounts: [{ coupon }] } : {}),
    customer_email: user.email,
    client_reference_id: user.organizationId,
    metadata: { organizationId: user.organizationId, plan: targetPlan.id, cycle },
    subscription_data: { metadata: { organizationId: user.organizationId, plan: targetPlan.id, cycle } },
    success_url: `${origin}/?billing=success&plan=${targetPlan.id}`,
    cancel_url: `${origin}/?billing=cancelled`,
    });
  } catch (error) {
    console.error("Stripe checkout session error:", error);
    return errorResponse("Failed to create checkout session.", 502);
  }

  if (!session.url) return errorResponse("Stripe did not return a checkout URL.", 502);
  return NextResponse.json({ url: session.url });
}
