import { NextResponse } from "next/server";
import { createSession, isUserDisabled } from "@/lib/auth";
import { db } from "@/lib/db";
import { errorResponse } from "@/lib/http";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

/**
 * One-click public demo sign-in. Replaces the old flow that shipped demo (and personal)
 * account passwords inside the client-side JavaScript bundle.
 *
 * Only demo personas in the seeded demo organization can be used, and the endpoint is off in
 * production unless DEMO_LOGIN_ENABLED=true.
 */
const PERSONAS: Record<string, string> = {
  admin: "admin@accudrive.io",
  reviewer: "marcus.vance@accudrive.io",
  author: "content.lead@accudrive.io",
};

function demoLoginEnabled() {
  return process.env.NODE_ENV !== "production" || process.env.DEMO_LOGIN_ENABLED === "true";
}

export async function POST(request: Request) {
  if (!demoLoginEnabled()) return errorResponse("The live demo is not available on this deployment.", 404);

  const ip = getClientIp(request);
  if (!(await checkRateLimit(`demo-login:${ip}`, 10, 60)).success) {
    return errorResponse("Too many demo sign-ins. Please wait a minute.", 429);
  }

  const body = (await request.json().catch(() => null)) as { persona?: unknown } | null;
  const persona = typeof body?.persona === "string" ? body.persona : "admin";
  const email = PERSONAS[persona];
  if (!email) return errorResponse("Unknown demo persona.", 400);

  const user = await db.user.findUnique({ where: { email }, include: { organization: true } });
  if (!user) return errorResponse("Demo workspace is not seeded. Run `npm run db:seed`.", 503);
  if (isUserDisabled(user)) return errorResponse("This demo persona is disabled.", 403);

  await createSession(user.id);
  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      emailVerified: user.emailVerified ? new Date(user.emailVerified).toISOString() : null,
      organization: {
        id: user.organization?.id ?? user.organizationId,
        name: user.organization?.name ?? "Demo Workspace",
        plan: user.organization?.plan ?? "free",
        industry: user.organization?.industry ?? null,
        website: user.organization?.website ?? null,
      },
    },
  });
}
