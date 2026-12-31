import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { enqueueJob, getJob, listJobs, cancelJob, type JobType } from "@/lib/queue";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const jobId = searchParams.get("id");
    const orgId = session.user.organizationId || "seed-org-industrial";

    if (jobId) {
      const job = getJob(jobId);
      if (!job || job.organizationId !== orgId) {
        return NextResponse.json({ error: "Job not found" }, { status: 404 });
      }
      return NextResponse.json({ success: true, job });
    }

    const parsedLimit = parseInt(searchParams.get("limit") || "20", 10);
    const limit = Number.isFinite(parsedLimit) ? Math.min(Math.max(parsedLimit, 1), 100) : 20;
    const jobs = listJobs(orgId, limit);
    return NextResponse.json({ success: true, jobs });
  } catch (err: unknown) {
    console.error("jobs error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { type, payload } = body;

    const validTypes: JobType[] = [
      "CAD_INGESTION",
      "BATCH_SCHEMA_CRAWL",
      "COMPETITOR_SERP_HARVEST",
      "SITEMAP_INDEXING",
      "AEO_DISCLOSURE_AUDIT",
    ];

    if (!type || !validTypes.includes(type as JobType)) {
      return NextResponse.json({
        error: `Invalid job type. Valid types are: ${validTypes.join(", ")}`,
      }, { status: 400 });
    }

    if (payload !== undefined && (typeof payload !== "object" || payload === null || Array.isArray(payload))) {
      return NextResponse.json({ error: "payload must be an object." }, { status: 400 });
    }
    if (payload && JSON.stringify(payload).length > 100_000) {
      return NextResponse.json({ error: "payload is too large." }, { status: 413 });
    }

    const orgId = session.user.organizationId || "seed-org-industrial";
    const job = enqueueJob({
      type: type as JobType,
      organizationId: orgId,
      userId: session.user.id,
      payload: payload || {},
    });

    return NextResponse.json({ success: true, job }, { status: 202 });
  } catch (err: unknown) {
    console.error("jobs error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const jobId = searchParams.get("id");

    if (!jobId) {
      return NextResponse.json({ error: "Job id is required" }, { status: 400 });
    }

    // Scope to caller's organization before cancelling.
    const existing = getJob(jobId);
    if (!existing || existing.organizationId !== session.user.organizationId) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    if (existing.userId !== session.user.id && session.user.role !== "OWNER" && session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Only the person who started this job or an administrator can cancel it." }, { status: 403 });
    }

    const cancelled = cancelJob(jobId);
    if (!cancelled) {
      return NextResponse.json({ error: "Job cannot be cancelled (either not found or already terminal)" }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: `Job ${jobId} cancelled successfully` });
  } catch (err: unknown) {
    console.error("jobs error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
