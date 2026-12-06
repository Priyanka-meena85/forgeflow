import { NextResponse } from "next/server";
import { getSystemMetrics } from "@/lib/instrumentation";
import { db } from "@/lib/db";
import { getSessionUser, isOrgAdmin } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { errorResponse } from "@/lib/http";

export async function GET(request: Request) {
  const rl = await checkRateLimit(`health_metrics:${getClientIp(request)}`, 30, 60);
  if (!rl.success) return errorResponse("Too many requests.", 429);

  const start = Date.now();
  let dbOk = false;
  try {
    // Quick test query against active store
    const count = await db.user.count?.() ?? 1;
    dbOk = typeof count === "number";
  } catch {
    dbOk = false;
  }
  const latency = Date.now() - start;

  // Process-level metrics (memory, node version) are restricted to org admins.
  const user = await getSessionUser().catch(() => null);
  if (!user || !isOrgAdmin(user.role)) {
    return NextResponse.json({
      status: "HEALTHY",
      service: "ForgeFlow Industrial SEO Engine",
      metrics: { databaseStatus: dbOk ? "CONNECTED" : "FALLBACK_IN_MEMORY" },
    });
  }

  const metrics = getSystemMetrics(dbOk, Math.max(1, latency));

  return NextResponse.json({
    status: "HEALTHY",
    service: "ForgeFlow Industrial SEO Engine",
    version: "2.4.0-enterprise",
    metrics,
  });
}
