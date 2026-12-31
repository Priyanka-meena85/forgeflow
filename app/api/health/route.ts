import { NextResponse } from "next/server";
import { pingDatabase } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { errorResponse } from "@/lib/http";

/**
 * Liveness/readiness probe for uptime monitors. Returns 503 when production has no database so the
 * host can alert or restart. Deliberately reports nothing else about the system.
 */
export async function GET(request: Request) {
  const rl = await checkRateLimit(`health:${getClientIp(request)}`, 60, 60);
  if (!rl.success) return errorResponse("Too many requests.", 429);

  const databaseUp = await pingDatabase();
  const required = process.env.NODE_ENV === "production" && process.env.ALLOW_MEMORY_FALLBACK !== "true";
  const status = databaseUp ? "HEALTHY" : required ? "UNHEALTHY" : "DEGRADED";

  return NextResponse.json(
    { status, checks: { database: { status: databaseUp ? "ok" : "unreachable" } }, timestamp: new Date().toISOString() },
    { status: status === "UNHEALTHY" ? 503 : 200, headers: { "Cache-Control": "no-store" } },
  );
}
