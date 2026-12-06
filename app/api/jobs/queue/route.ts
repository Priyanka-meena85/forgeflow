import { NextRequest, NextResponse } from "next/server";
import { getSession, isOrgAdmin } from "@/lib/auth";
import { enqueueAsyncJob, listJobsForOrg, listDlqJobs, replayDlqJob, purgeDlq, getQueueMetrics, type JobType } from "@/lib/queue";

const VALID_JOB_TYPES: JobType[] = [
  "CAD_INGESTION",
  "BATCH_SCHEMA_CRAWL",
  "COMPETITOR_SERP_HARVEST",
  "SITEMAP_INDEXING",
  "AEO_DISCLOSURE_AUDIT",
];
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const orgId = session.user.organizationId || "seed-org-industrial";
    const jobs = listJobsForOrg(orgId, 25);
    const dlqJobs = listDlqJobs(orgId);
    const metrics = getQueueMetrics();

    return NextResponse.json({
      success: true,
      metrics,
      jobs,
      dlqJobs,
    });
  } catch (err: unknown) {
    console.error("jobs/queue error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const orgId = session.user.organizationId || "seed-org-industrial";
    const body = await req.json();

    const { type, payload, action, jobId } = body as {
      type?: JobType;
      payload?: Record<string, unknown>;
      action?: "replay_dlq" | "purge_dlq";
      jobId?: string;
    };

    if ((action === "replay_dlq" || action === "purge_dlq") && !isOrgAdmin(session.user.role)) {
      return NextResponse.json({ error: "Only Owners and Admins can manage the dead-letter queue." }, { status: 403 });
    }

    if (action === "replay_dlq") {
      if (!jobId || typeof jobId !== "string") return NextResponse.json({ error: "jobId required to replay from DLQ." }, { status: 400 });
      // Scope to caller's organization before replaying.
      if (!listDlqJobs(orgId).some((j) => j.id === jobId)) {
        return NextResponse.json({ error: "Job not found in DLQ." }, { status: 404 });
      }
      const replayed = replayDlqJob(jobId);
      if (!replayed) return NextResponse.json({ error: "Job not found in DLQ." }, { status: 404 });

      await recordAuditLog({
        organizationId: orgId,
        userId: session.user.id,
        userRole: session.user.role,
        action: "DLQ_JOB_REPLAYED",
        resourceType: "ASYNC_QUEUE",
        resourceId: jobId,
        details: { summary: `Replayed failed job ${jobId} from Dead-Letter Queue.` },
      });

      return NextResponse.json({ success: true, message: `Replayed job ${jobId} from DLQ.`, job: replayed });
    }

    if (action === "purge_dlq") {
      const purgedCount = purgeDlq(orgId);
      await recordAuditLog({
        organizationId: orgId,
        userId: session.user.id,
        userRole: session.user.role,
        action: "DLQ_PURGED",
        resourceType: "ASYNC_QUEUE",
        resourceId: orgId,
        details: { summary: `Purged ${purgedCount} jobs from DLQ.` },
      });
      return NextResponse.json({ success: true, message: `Purged ${purgedCount} dead jobs.` });
    }

    if (!type || !VALID_JOB_TYPES.includes(type)) {
      return NextResponse.json({ error: "A valid job type is required." }, { status: 400 });
    }
    if (payload !== undefined && (typeof payload !== "object" || payload === null || Array.isArray(payload))) {
      return NextResponse.json({ error: "payload must be an object." }, { status: 400 });
    }
    if (payload && JSON.stringify(payload).length > 100_000) {
      return NextResponse.json({ error: "payload is too large." }, { status: 413 });
    }

    const job = await enqueueAsyncJob({
      type,
      organizationId: orgId,
      userId: session.user.id,
      payload: payload || {},
    });

    return NextResponse.json({
      success: true,
      message: `Job ${job.id} enqueued successfully.`,
      job,
    }, { status: 202 });
  } catch (err: unknown) {
    console.error("jobs/queue error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
