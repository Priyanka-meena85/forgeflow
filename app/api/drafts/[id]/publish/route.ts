import { NextResponse } from "next/server";
import { DraftStatus } from "@prisma/client";
import { getSessionUser, canPublishDraft } from "@/lib/auth";
import { db } from "@/lib/db";
import { serializeDraft } from "@/lib/drafts";
import { errorResponse } from "@/lib/http";
import { logAuditEvent } from "@/lib/audit";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getSessionUser();
    if (!user) return errorResponse("Sign in to publish drafts.", 401);

    if (!canPublishDraft(user)) {
      return errorResponse(
        "Access denied. Only organization administrators (OWNER/ADMIN) can authorize publishing to CMS.",
        403,
      );
    }

    const { id } = await params;
    const draft = await db.draft.findFirst({
      where: { id, organizationId: user.organizationId },
    });
    if (!draft) return errorResponse("Draft not found.", 404);

    // Strict Expert Review Publishing Gate
    const pageReview = await db.pageReview.findUnique({
      where: { draftId: draft.id },
      include: { reviewer: true },
    });

    if (!pageReview || pageReview.status !== "APPROVED") {
      return errorResponse(
        "Publishing Gate Enforced: Draft cannot be published until an application engineer reviews and approves the technical content.",
        400,
      );
    }

    const body: unknown = await request.json().catch(() => null);
    const { integrationId } = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;

    // Throws if the page did not reach the CMS, so a failed send is never recorded as published.
    const { publishDraftToCms, PublishError } = await import("@/lib/cmsPublishing");
    let pub;
    try {
      pub = await publishDraftToCms({
        draftId: draft.id,
        integrationId: typeof integrationId === "string" && integrationId ? integrationId : undefined,
        userId: user.id,
        userRole: user.role,
      });
    } catch (error) {
      if (error instanceof PublishError) return errorResponse(error.message, 409);
      throw error;
    }

    const updated = await db.draft.update({
      where: { id: draft.id },
      data: {
        status: DraftStatus.PUBLISHED,
        publishedAt: new Date(),
        publishedUrl: pub.publishedUrl,
        reviewComment: `Sent to ${pub.integrationName}`,
      },
    });

    await logAuditEvent({
      organizationId: user.organizationId,
      userId: user.id,
      userRole: user.role,
      action: "DRAFT_PUBLISHED",
      resourceType: "DRAFT",
      resourceId: draft.id,
      metadata: { publishedUrl: pub.publishedUrl, integrationId: pub.integrationId, reviewerName: pageReview.reviewer.name },
      details: `Draft sent to ${pub.integrationName} after engineer sign-off.`,
    });

    return NextResponse.json({
      success: true,
      draft: serializeDraft(updated),
      publishedUrl: pub.publishedUrl,
      provider: pub.provider,
      message: pub.message,
    });
  } catch (error) {
    console.error("Publish draft error:", error);
    return errorResponse("Failed to publish draft.", 500);
  }
}
