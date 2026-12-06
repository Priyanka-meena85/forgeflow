import { NextResponse } from "next/server";
import { sendContactSalesNotification } from "@/lib/email";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { isValidEmail, sanitizeString } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const rl = await checkRateLimit(`contact-sales:${getClientIp(request)}`, 5, 600);
    if (!rl.success) {
      return NextResponse.json(
        { success: false, error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ success: false, error: "Invalid request body." }, { status: 400 });
    }
    const raw = body as Record<string, unknown>;
    const name = sanitizeString(raw.name, 100);
    const email = sanitizeString(raw.email, 254).toLowerCase();
    const company = sanitizeString(raw.company, 150);
    const message = sanitizeString(raw.message, 5000);

    if (!name || !email || !company) {
      return NextResponse.json(
        { success: false, error: "Name, email, and company are mandatory." },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { success: false, error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    // Dispatch real transactional email alert
    await sendContactSalesNotification({
      name,
      email,
      company,
      message,
    });

    console.info(`[Contact Sales Lead] ${name} <${email}> from ${company}`);

    return NextResponse.json({
      success: true,
      message: "Thank you. Our enterprise solution team will respond within 24 hours.",
    });
  } catch (err) {
    console.error("[Contact Sales Error]:", err);
    return NextResponse.json(
      { success: false, error: "Failed to process message." },
      { status: 500 }
    );
  }
}
