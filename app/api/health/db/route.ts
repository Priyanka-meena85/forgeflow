import { NextResponse } from "next/server";
import { checkDatabaseHealth } from "@/lib/dbDiagnostics";
import { getSessionUser, isOrgAdmin } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { errorResponse } from "@/lib/http";

export async function GET(request: Request) {
  const rl = await checkRateLimit(`health_db:${getClientIp(request)}`, 30, 60);
  if (!rl.success) return errorResponse("Too many requests.", 429);

  try {
    const health = await checkDatabaseHealth();
    const httpStatus = health.status === "CRITICAL" ? 503 : 200;

    // Detailed diagnostics (connection mode, advisories) are restricted to org admins.
    const user = await getSessionUser().catch(() => null);
    const body = user && isOrgAdmin(user.role)
      ? health
      : { status: health.status, latencyMs: health.latencyMs };

    return NextResponse.json({ success: true, timestamp: new Date().toISOString(), health: body }, { status: httpStatus });
  } catch (err: unknown) {
    console.error("Database health check failed:", err);
    return NextResponse.json({ success: false, error: "Database diagnostic check failed" }, { status: 500 });
  }
}
