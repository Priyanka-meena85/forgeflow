import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { errorResponse } from "@/lib/http";
import { getIndustrialAeoSuggestions } from "@/lib/gemini";
import { checkRateLimit } from "@/lib/rateLimit";

const clip = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : undefined);

export async function POST(request: Request) {
  const user = await getSessionUser().catch(() => null);
  if (!user) return errorResponse("Unauthorized", 401);

  const rl = await checkRateLimit(`ai-suggest:${user.id}`, 30, 60);
  if (!rl.success) return errorResponse("Too many requests. Please slow down.", 429);

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return errorResponse("Invalid request body.", 400);
  }

  const { topic, equipment, standard, vertical, currentSummary } = body as Record<string, unknown>;

  if (!topic || typeof topic !== "string" || topic.trim().length < 2 || topic.length > 300) {
    return errorResponse("Topic is required (2-300 characters).", 400);
  }

  try {
    const suggestions = await getIndustrialAeoSuggestions({
      topic: topic.trim(),
      equipment: clip(equipment, 200),
      standard: clip(standard, 200),
      vertical: clip(vertical, 200),
      currentSummary: clip(currentSummary, 2000),
    });

    return NextResponse.json({
      suggestions,
      provider: "Google Gemini",
      model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
      organization: user?.organization?.name ?? "Industrial OEM Workspace",
    });
  } catch (error) {
    console.error("Gemini suggestion error:", error);
    return errorResponse("Failed to generate suggestions with Gemini.", 502);
  }
}
