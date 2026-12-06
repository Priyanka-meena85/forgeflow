import { NextRequest, NextResponse } from "next/server";
import { getAvailableWidgets, getRecommendedWidgetForVertical } from "@/lib/interactiveWidgets";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

// Public, read-only widget catalog (used by embeds). Rate limited; no credentials involved.
export async function GET(req: NextRequest) {
  const rl = await checkRateLimit(`widgets:${getClientIp(req)}`, 120, 60);
  if (!rl.success) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  const { searchParams } = new URL(req.url);
  const rawVertical = searchParams.get("vertical");
  const vertical = rawVertical ? rawVertical.slice(0, 120) : null;

  const allWidgets = getAvailableWidgets();
  const recommended = vertical ? getRecommendedWidgetForVertical(vertical) : allWidgets[0];

  return NextResponse.json({
    success: true,
    count: allWidgets.length,
    recommendedWidgetId: recommended.id,
    widgets: allWidgets,
  });
}
