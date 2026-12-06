import { NextResponse } from "next/server";
import { generateAttributionProof, detectAiSearchReferrer } from "@/lib/attribution";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { isValidEmail, sanitizeString } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    // Public endpoint (RFQ gateway) - rate limit per IP
    const rl = await checkRateLimit(`aeo-attribution:${getClientIp(request)}`, 30, 60);
    if (!rl.success) {
      return NextResponse.json({ success: false, error: "Too many requests" }, { status: 429 });
    }

    const body = await request.json().catch(() => ({}));
    const raw = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
    const query = sanitizeString(raw.query, 300);
    const partNumber = sanitizeString(raw.partNumber, 100);
    const emailRaw = sanitizeString(raw.email, 254);
    if (emailRaw && !isValidEmail(emailRaw)) {
      return NextResponse.json({ success: false, error: "Invalid email address" }, { status: 400 });
    }
    const email = emailRaw;

    const userAgent = (request.headers.get("user-agent") || "").slice(0, 512);
    const referrer = (request.headers.get("referer") || "").slice(0, 2048);

    const proof = generateAttributionProof(
      query || "DIN 17175 vs ASTM A106 Boiler Tube Tolerance",
      partNumber || "BT-106-GRADE-B",
      referrer,
      userAgent,
      email || "engineer@caterpillar.com"
    );

    return NextResponse.json({
      success: true,
      attribution: proof,
      engineSignal: detectAiSearchReferrer(userAgent, referrer),
      auditNote: "Attribution record cryptographically hashed and available for CFO executive review.",
    });
  } catch (error) {
    console.error("[Attribution API Error]:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate attribution record" },
      { status: 500 }
    );
  }
}
