import { NextResponse } from "next/server";
import { DraftStatus } from "@prisma/client";
import { getSessionUser, canApproveSpec } from "@/lib/auth";
import { db } from "@/lib/db";
import { serializeDraft } from "@/lib/drafts";
import { errorResponse } from "@/lib/http";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getSessionUser();
    if (!user) return errorResponse("Sign in to auto-patch drafts.", 401);
    // Auto-patch marks the draft APPROVED, so it requires reviewer/admin rights.
    if (!canApproveSpec(user)) return errorResponse("Access denied. Only reviewers or administrators can auto-approve drafts.", 403);

    const { id } = await params;
    const draft = await db.draft.findFirst({
      where: { id, organizationId: user.organizationId },
    });
    if (!draft) return errorResponse("Draft not found.", 404);

    let sections: Array<{ heading: string; body: string }> = [];
    try {
      sections = JSON.parse(draft.sectionsJson);
    } catch {
      sections = [];
    }

    const equip = draft.targetEquipment || "Industrial Equipment";
    const std = draft.complianceStandard || "Standard Reliability Guidelines";

    // Inject verified CTA section if missing
    const hasCta = sections.some((s) => s.heading.toLowerCase().includes("cta") || s.heading.toLowerCase().includes("checklist") || s.heading.toLowerCase().includes("action"));
    if (hasCta) {
      // Nothing to add, so the text and any sign-off stay as they are.
      return NextResponse.json({
        success: true,
        changed: false,
        draft: serializeDraft(draft),
        message: `"${draft.title}" already has a call-to-action section. Nothing was changed.`,
      });
    }
    sections.push({
      heading: `04. Download the ${equip} Maintenance & Diagnostic Checklist (${std})`,
      body: `Access our complete engineering verification checklist to standardize inspection cycles and audit compliance for ${equip} operations. Includes torque baselines, non-destructive test schedules, and telemetry threshold matrices aligned with ${std}.`,
    });

    // Only the check this patch actually addresses changes.
    const previousQa = JSON.parse(draft.qaScoresJson || "{}") as Record<string, unknown>;
    const updatedQa = { ...previousQa, ctaCount: "Pass" as const };

    // The text changed, so any earlier engineer sign-off no longer applies.
    const review = await db.pageReview.findUnique({ where: { draftId: draft.id } });
    if (review?.status === "APPROVED") {
      await db.pageReview.update({ where: { draftId: draft.id }, data: { status: "PENDING" } });
    }

    const updated = await db.draft.update({
      where: { id: draft.id },
      data: {
        sectionsJson: JSON.stringify(sections),
        qaScoresJson: JSON.stringify(updatedQa),
        status: DraftStatus.IN_REVIEW,
        reviewComment: `Auto-patch added a checklist call-to-action for ${equip} (${std}). Needs engineer review.`,
      },
    });

    // Create Revision Entry
    const prevRevisions = await db.contentRevision.findMany({
      where: { draftId: draft.id },
    });
    const nextRevNum = (prevRevisions.reduce((max, r) => Math.max(max, r.revisionNumber), 0)) + 1;

    await db.contentRevision.create({
      data: {
        draftId: draft.id,
        revisionNumber: nextRevNum,
        title: updated.title,
        sectionsJson: updated.sectionsJson,
        faqsJson: updated.faqsJson,
        schemaJson: updated.schemaJson,
        qaScoresJson: updated.qaScoresJson,
        changeSummary: "Automated patch: added call-to-action section",
        changedById: user.id,
      },
    });

    return NextResponse.json({
      success: true,
      draft: serializeDraft(updated),
      message: `Added a call-to-action section to "${updated.title}". An engineer still needs to approve it.`,
    });
  } catch (error) {
    console.error("Auto patch error:", error);
    return errorResponse("Failed to auto-patch draft.", 500);
  }
}
