import { resolveReviewerUser } from "@/lib/reviewerLink";
import { NextResponse } from "next/server";
import { getSessionUser, isOrgAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { errorResponse } from "@/lib/http";
import { logAuditEvent } from "@/lib/audit";

const LIMITS = { name: 120, jobTitle: 150, credentials: 300, url: 500, bio: 4000 } as const;

function optionalHttpUrl(value: unknown): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;
  if (typeof value !== "string" || value.length > LIMITS.url) throw new Error("INVALID_URL");
  try {
    const u = new URL(value.trim());
    if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error("INVALID_URL");
    return u.toString();
  } catch {
    throw new Error("INVALID_URL");
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getSessionUser();
    if (!user) return errorResponse("Sign in to manage reviewers.", 401);
    if (!isOrgAdmin(user.role)) {
      return errorResponse("Access denied. Only organization administrators can modify reviewers.", 403);
    }

    const { id } = await params;
    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body !== "object") return errorResponse("Invalid reviewer payload.", 400);

    const {
      name,
      jobTitle,
      credentials,
      yearsOfExperience,
      linkedInUrl,
      photoUrl,
      bio,
      userEmail,
    } = body as Record<string, unknown>;

    if (
      (typeof name === "string" && (!name.trim() || name.length > LIMITS.name)) ||
      (typeof jobTitle === "string" && jobTitle.length > LIMITS.jobTitle) ||
      (typeof credentials === "string" && credentials.length > LIMITS.credentials) ||
      (typeof bio === "string" && bio.length > LIMITS.bio)
    ) {
      return errorResponse("One or more reviewer fields are empty or exceed the maximum length.", 400);
    }
    if (yearsOfExperience !== undefined && (typeof yearsOfExperience !== "number" || !Number.isInteger(yearsOfExperience) || yearsOfExperience < 0 || yearsOfExperience > 80)) {
      return errorResponse("yearsOfExperience must be an integer between 0 and 80.", 400);
    }
    let safeLinkedIn: string | null | undefined;
    let safePhoto: string | null | undefined;
    try {
      safeLinkedIn = optionalHttpUrl(linkedInUrl);
      safePhoto = optionalHttpUrl(photoUrl);
    } catch {
      return errorResponse("linkedInUrl and photoUrl must be valid http(s) URLs.", 400);
    }

    const existing = await db.expertReviewer.findUnique({ where: { id } });
    if (!existing) {
      return errorResponse("Reviewer not found.", 404);
    }
    // Shared "global" reviewers are visible to every tenant and must not be
    // modifiable by any single organization's admin.
    if (existing.organizationId === "global") {
      return errorResponse("Default system certified reviewers cannot be modified.", 403);
    }
    if (existing.organizationId !== user.organizationId) {
      return errorResponse("Reviewer not found.", 404);
    }

    let linkedUserId: string | undefined;
    if (userEmail !== undefined) {
      const link = await resolveReviewerUser(userEmail, user.organizationId, existing.id);
      if ("error" in link) return errorResponse(link.error, 400);
      linkedUserId = link.userId;
    }

    const updated = await db.expertReviewer.update({
      where: { id },
      data: {
        ...(linkedUserId ? { userId: linkedUserId } : {}),
        ...(typeof name === "string" ? { name: name.trim() } : {}),
        ...(typeof jobTitle === "string" ? { jobTitle: jobTitle.trim() } : {}),
        ...(typeof credentials === "string" ? { credentials: credentials.trim() } : {}),
        ...(typeof yearsOfExperience === "number" ? { yearsOfExperience } : {}),
        ...(safeLinkedIn !== undefined ? { linkedInUrl: safeLinkedIn } : {}),
        ...(safePhoto !== undefined ? { photoUrl: safePhoto } : {}),
        ...(typeof bio === "string" ? { bio: bio.trim() } : {}),
      },
    });

    return NextResponse.json({ reviewer: updated, success: true });
  } catch (error) {
    console.error("Update reviewer error:", error);
    return errorResponse("Failed to update reviewer.", 500);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getSessionUser();
    if (!user) return errorResponse("Sign in to manage reviewers.", 401);
    if (!isOrgAdmin(user.role)) {
      return errorResponse("Access denied. Only organization administrators can delete reviewers.", 403);
    }

    const { id } = await params;
    const existing = await db.expertReviewer.findUnique({ where: { id } });
    if (!existing || existing.organizationId !== user.organizationId) {
      if (existing?.organizationId === "global") {
        return errorResponse("Default system certified reviewers cannot be deleted.", 403);
      }
      return errorResponse("Reviewer not found.", 404);
    }
    const deleted = await db.expertReviewer.delete({ where: { id } });
    if (!deleted) return errorResponse("Reviewer not found.", 404);

    return NextResponse.json({ success: true, message: "Reviewer deleted." });
  } catch (error) {
    console.error("Delete reviewer error:", error);
    return errorResponse("Failed to delete reviewer.", 500);
  }
}
