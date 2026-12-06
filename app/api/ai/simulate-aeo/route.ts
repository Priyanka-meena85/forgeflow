import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { errorResponse } from "@/lib/http";
import { simulateAeoAnswer } from "@/lib/gemini";
import { checkRateLimit } from "@/lib/rateLimit";

const clip = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : undefined);

export async function POST(request: Request) {
  const user = await getSessionUser().catch(() => null);
  if (!user) return errorResponse("Unauthorized", 401);

  const rl = await checkRateLimit(`ai-simulate:${user.id}`, 30, 60);
  if (!rl.success) return errorResponse("Too many requests. Please slow down.", 429);

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return errorResponse("Invalid request body.", 400);
  }

  const { query, title, equipment, standard, vertical, summary, engine } = body as Record<string, unknown>;

  const effectiveQuery = clip(query, 500) || clip(title, 300) || "Industrial troubleshooting";
  const effectiveTitle = clip(title, 300) || effectiveQuery;

  try {
    const simulation = await simulateAeoAnswer({
      query: effectiveQuery,
      title: effectiveTitle,
      equipment: clip(equipment, 200),
      standard: clip(standard, 200),
      vertical: clip(vertical, 200),
      summary: clip(summary, 2000),
      engine: engine === "Google AI Overview"
        ? "Google AI Overview"
        : engine === "ChatGPT Search"
        ? "ChatGPT Search"
        : "Perplexity Copilot",
      company: user?.organization?.name ?? "ForgeFlow OEM Portal",
      domain: user?.organization?.website ? user.organization.website.replace(/^https?:\/\//, "").replace(/\/.*$/, "") : "industrial-oem.com",
    });

    return NextResponse.json({ simulation });
  } catch (error) {
    console.error("AEO simulation error:", error);
    return errorResponse("Failed to simulate AEO response.", 502);
  }
}
