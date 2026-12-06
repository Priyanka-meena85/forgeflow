import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { dispatchWeeklyExecutiveDigest } from "@/lib/executiveDigestEngine";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const rl = await checkRateLimit(`cron-digest:${getClientIp(req)}`, 10, 60);
    if (!rl.success) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    const authHeader = req.headers.get("authorization") || "";
    const cronSecret = process.env.CRON_SECRET?.trim();

    // Secure cron endpoint against unauthorized triggering (fail closed when no secret is configured)
    const expected = Buffer.from(`Bearer ${cronSecret || ""}`);
    const provided = Buffer.from(authHeader);
    if (!cronSecret || expected.length !== provided.length || !timingSafeEqual(expected, provided)) {
      return NextResponse.json({ error: "Unauthorized cron execution" }, { status: 401 });
    }

    // Query real active organization owners and admins from PostgreSQL
    let recipients: { email: string; organizationName: string; organizationId: string }[] = [];
    try {
      const orgs = await db.organization.findMany({
        where: {
          subscriptionStatus: { in: ["active", "trialing"] },
        },
        include: {
          users: {
            where: { role: { in: ["OWNER", "ADMIN"] } },
            select: { email: true },
          },
        },
      });

      recipients = orgs.flatMap((org) =>
        org.users.map((u) => ({
          email: u.email,
          organizationName: org.name,
          organizationId: org.id,
        }))
      );
    } catch (dbErr) {
      console.warn("[Executive Digest Cron] DB query fallback:", dbErr);
    }

    // Fallback to configured notification email if no active organizations registered yet
    if (recipients.length === 0) {
      recipients = [
        {
          email: process.env.ADMIN_EMAIL || "executive@forgeflow.ai",
          organizationName: "Apex Motion Systems",
          organizationId: "system-root",
        },
      ];
    }

    const result = await dispatchWeeklyExecutiveDigest(recipients);

    return NextResponse.json({
      success: true,
      recipientsCount: recipients.length,
      result,
    });
  } catch (err: unknown) {
    console.error("[api/cron/executive-digest] Request failed:", err);
    return NextResponse.json({ error: "Executive digest dispatch failed" }, { status: 500 });
  }
}
