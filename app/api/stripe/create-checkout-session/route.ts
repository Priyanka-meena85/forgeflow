import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { getSessionUser, canManageBilling } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

const ALLOWED_BILLING_CYCLES = new Set(["annual", "monthly"]);

/** Server-side source of truth for what each Stripe price buys. */
function planForPriceId(priceId: string): string | null {
  const plans: Array<[string | undefined, string]> = [
    [process.env.STRIPE_STARTER_PRICE_ID, "starter"],
    [process.env.STRIPE_PILOT_PRICE_ID, "pilot"],
    [process.env.STRIPE_GROWTH_PRICE_ID, "growth"],
    [process.env.STRIPE_FLEET_PRICE_ID, "fleet"],
  ];
  return plans.find(([id]) => id?.trim() === priceId)?.[1] ?? null;
}

function allowedPriceIds(): Set<string> {
  return new Set(
    [
      process.env.STRIPE_STARTER_PRICE_ID,
      process.env.STRIPE_PILOT_PRICE_ID,
      process.env.STRIPE_GROWTH_PRICE_ID,
      process.env.STRIPE_FLEET_PRICE_ID,
      ...(process.env.STRIPE_ALLOWED_PRICE_IDS || "").split(","),
    ]
      .map((v) => v?.trim())
      .filter((v): v is string => Boolean(v)),
  );
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = await checkRateLimit(`stripe-checkout:${ip}`, 10, 60);
    if (!rl.success) {
      return NextResponse.json({ error: "Too many requests. Please try again shortly." }, { status: 429 });
    }

    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }
    const { priceId, planName: rawPlanName, billingCycle: rawCycle } = body as Record<string, unknown>;

    const planName =
      typeof rawPlanName === "string" && /^[\w .-]{1,40}$/.test(rawPlanName) ? rawPlanName : "Growth";
    const billingCycle =
      typeof rawCycle === "string" && ALLOWED_BILLING_CYCLES.has(rawCycle) ? rawCycle : "annual";

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:8080";
    const secretKey = process.env.STRIPE_SECRET_KEY;

    // Graceful fallback for development / test mode when real Stripe keys are not configured
    if (!secretKey || secretKey === "sk_test_placeholder" || secretKey.startsWith("sk_test_")) {
      console.info(
        `[Stripe Checkout Demo Mode] Initiating pilot for plan: ${planName} (${billingCycle}). Redirecting to demo/checkout.`
      );
      return NextResponse.json({
        url: `${baseUrl}/demo?plan=${encodeURIComponent(planName)}&billing=${encodeURIComponent(billingCycle)}&flow=checkout`,
      });
    }

    // Real checkout sessions are bound to an authenticated billing admin's organization.
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Sign in to start a subscription." }, { status: 401 });
    }
    if (!canManageBilling(user)) {
      return NextResponse.json({ error: "Only organization owners and admins can manage billing." }, { status: 403 });
    }

    if (typeof priceId !== "string" || !allowedPriceIds().has(priceId)) {
      return NextResponse.json({ error: "Unknown pricing plan." }, { status: 400 });
    }

    const paidPlan = planForPriceId(priceId);
    if (!paidPlan) {
      return NextResponse.json({ error: "This price is not linked to a plan yet." }, { status: 503 });
    }

    // Real production Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      customer_email: user.email,
      client_reference_id: user.organizationId,
      success_url: `${baseUrl}/?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/pricing`,
      metadata: {
        organizationId: user.organizationId,
        planName: paidPlan,
        billingCycle,
      },
      subscription_data: { metadata: { organizationId: user.organizationId, planName: paidPlan } },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("[Stripe Session Creation Error]:", error);
    return NextResponse.json(
      { error: "Failed to generate checkout session" },
      { status: 500 }
    );
  }
}
