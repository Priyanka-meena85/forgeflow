import { NextRequest, NextResponse } from "next/server";
import { getSession, isOrgAdmin } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { safeFetch } from "@/lib/ssrf";

function str(value: unknown, max: number): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, max) : undefined;
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!isOrgAdmin(session.user.role)) {
      return NextResponse.json({ error: "Only owners and administrators can do this." }, { status: 403 });
    }

    const body: unknown = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }
    const raw = body as Record<string, unknown>;
    const webhookUrl = str(raw.webhookUrl, 2048);
    const channelName = str(raw.channelName, 80);
    const eventType = str(raw.eventType, 64);
    const draftTitle = str(raw.draftTitle, 240);
    const equipment = str(raw.equipment, 160);

    const orgId = session.user.organizationId || "seed-org-industrial";
    const title = draftTitle || "Root Cause Protocol: Stamping Die Galling & Weld Inspection";
    const eq = equipment || "Servo Stamping Press";

    const payload = {
      text: `[ALERT] *Engineering Review Alert* (${eventType || "DRAFT_PENDING_SIGN_OFF"})`,
      blocks: [
        {
          type: "header",
          text: {
            type: "plain_text",
            text: "Industrial Slice Awaiting Application Sign-Off",
          },
        },
        {
          type: "section",
          fields: [
            { type: "mrkdwn", text: `*Topic:*\n${title}` },
            { type: "mrkdwn", text: `*Equipment:*\n${eq}` },
            { type: "mrkdwn", text: `*Standard:*\nASHRAE 90.1 / IATF 16949` },
            { type: "mrkdwn", text: `*Author:*\n${session.user.name || session.user.email}` },
          ],
        },
        {
          type: "actions",
          elements: [
            {
              type: "button",
              text: { type: "plain_text", text: "Approve Tolerances" },
              style: "primary",
              url: `http://localhost:8080/?tab=qa&status=approved`,
            },
            {
              type: "button",
              text: { type: "plain_text", text: "Request Edits" },
              style: "danger",
              url: `http://localhost:8080/?tab=qa&status=revisions`,
            },
          ],
        },
      ],
    };

    let dispatched = false;
    if (webhookUrl) {
      try {
        // SSRF guard: blocks internal hosts, re-validates redirects, 10s timeout.
        const response = await safeFetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        dispatched = response.ok;
      } catch (e) {
        console.warn("Outbound webhook fetch error:", e);
      }
    }

    // Always log to audit trail
    await recordAuditLog({
      organizationId: orgId,
      userId: session.user.id,
      userRole: session.user.role,
      action: "DISPATCHED_SLACK_WEBHOOK",
      resourceType: "ORGANIZATION",
      metadata: {
        channelName: channelName || "#engineering-reviews",
        eventType: eventType || "REVIEW_ALERT",
        liveDispatched: dispatched,
      },
    });

    return NextResponse.json({
      success: dispatched,
      message: dispatched
        ? `Alert sent to ${channelName || "#engineering-reviews"}.`
        : webhookUrl
          ? "The webhook did not accept the alert. Check the address."
          : "Nothing was sent: add a webhook URL first.",
      payload,
    });
  } catch (err: unknown) {
    console.error("Notification webhook error:", err);
    return NextResponse.json({ error: "Failed to dispatch webhook" }, { status: 500 });
  }
}
