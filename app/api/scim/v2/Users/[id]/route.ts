import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { recordAuditLog } from "@/lib/audit";
import { revokeAllSessions } from "@/lib/auth";
import { authenticateScim, scimError } from "../../_auth";

type ScimUserRecord = {
  id: string;
  organizationId: string;
  email: string;
  name: string | null;
  role: string;
  createdAt: Date;
  updatedAt: Date;
  deactivatedAt?: Date | null;
  deletedAt?: Date | null;
};

/** Load a user of the authenticated tenant; soft-deleted users are invisible (SCIM requires 404 after DELETE). */
async function findTenantUser(id: string, organizationId: string): Promise<ScimUserRecord | null> {
  const user = (await db.user.findUnique({ where: { id } })) as ScimUserRecord | null;
  if (!user || user.organizationId !== organizationId || user.deletedAt) return null;
  return user;
}

/** Interpret SCIM boolean values (Azure AD sends "True"/"False" strings). */
function parseScimBool(value: unknown): boolean | null {
  if (typeof value === "boolean") return value;
  if (typeof value === "string" && /^(true|false)$/i.test(value)) return value.toLowerCase() === "true";
  return null;
}

function formatScimUser(user: { id: string; email: string; name: string | null; role: string; createdAt: Date; updatedAt: Date }, active = true) {
  const parts = (user.name || "Application Engineer").split(" ");
  return {
    schemas: ["urn:ietf:params:scim:schemas:core:2.0:User"],
    id: user.id,
    userName: user.email,
    name: {
      formatted: user.name || user.email,
      familyName: parts.slice(1).join(" ") || "Engineer",
      givenName: parts[0] || "Application",
    },
    displayName: user.name || user.email,
    emails: [{ value: user.email, type: "work", primary: true }],
    roles: [{ value: user.role, primary: true }],
    active,
    meta: {
      resourceType: "User",
      created: user.createdAt.toISOString(),
      lastModified: user.updatedAt.toISOString(),
      location: `/api/scim/v2/Users/${user.id}`,
    },
  };
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await authenticateScim(req);
    if (!auth.ok) return auth.response;
    const organizationId = auth.organizationId;

    const { id } = await params;
    // Tenant isolation: users of other organizations are treated as non-existent.
    const user = await findTenantUser(id, organizationId);
    if (!user) return scimError(404, "User not found.");

    return NextResponse.json(formatScimUser(user, !user.deactivatedAt), {
      headers: { "Content-Type": "application/scim+json; charset=utf-8" },
    });
  } catch (err: unknown) {
    console.error("[scim] Users/[id] failed:", err);
    return scimError(500, "Internal server error");
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await authenticateScim(req);
    if (!auth.ok) return auth.response;
    const organizationId = auth.organizationId;

    const { id } = await params;
    let user = await findTenantUser(id, organizationId);
    if (!user) return scimError(404, "User not found.");

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object" || !Array.isArray(body.Operations)) {
      return scimError(400, "Invalid SCIM PatchOp payload.");
    }

    // Supports both forms IdPs send:
    //   Okta:     { op: "replace", path: "active", value: false }
    //   Azure AD: { op: "Replace", path: "active", value: "False" }  or  { op: "replace", value: { active: false } }
    let requestedActive: boolean | null = null;
    let displayName: string | null = null;
    for (const op of body.Operations as Array<{ op?: string; path?: string; value?: unknown }>) {
      if (typeof op?.op !== "string" || !/^(replace|add)$/i.test(op.op)) continue;
      const path = typeof op.path === "string" ? op.path.toLowerCase() : "";
      if (path === "active") requestedActive = parseScimBool(op.value) ?? requestedActive;
      if ((path === "displayname" || path === "name.formatted") && typeof op.value === "string") displayName = op.value;
      if (!path && op.value && typeof op.value === "object") {
        const v = op.value as Record<string, unknown>;
        if ("active" in v) requestedActive = parseScimBool(v.active) ?? requestedActive;
        if (typeof v.displayName === "string") displayName = v.displayName;
      }
    }

    const data: Record<string, unknown> = {};
    if (requestedActive === false && !user.deactivatedAt) data.deactivatedAt = new Date();
    if (requestedActive === true && user.deactivatedAt) data.deactivatedAt = null;
    if (displayName !== null) data.name = displayName.replace(/[<>]/g, "").trim().slice(0, 100) || null;
    if (Object.keys(data).length > 0) {
      user = (await db.user.update({ where: { id: user.id }, data })) as ScimUserRecord;
    }
    // Deprovisioning takes effect immediately: kill every live session.
    if (requestedActive === false) await revokeAllSessions(user.id);
    const isActive = !user.deactivatedAt;

    await recordAuditLog({
      organizationId: user.organizationId,
      userId: user.id,
      userRole: user.role,
      action: isActive ? "SCIM_USER_UPDATED" : "SCIM_USER_DEPROVISIONED",
      resourceType: "DIRECTORY_SYNC",
      resourceId: user.id,
      metadata: { activeState: isActive, provider: "Okta / Azure AD SCIM 2.0" },
      details: { summary: isActive ? `Updated user ${user.email} via SCIM.` : `SCIM deprovisioning: deactivated ${user.email} and revoked all sessions.` },
    });

    return NextResponse.json(formatScimUser(user, isActive), {
      headers: { "Content-Type": "application/scim+json; charset=utf-8" },
    });
  } catch (err: unknown) {
    console.error("[scim] Users/[id] failed:", err);
    return scimError(500, "Internal server error");
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await authenticateScim(req);
    if (!auth.ok) return auth.response;
    const organizationId = auth.organizationId;

    const { id } = await params;
    const user = await findTenantUser(id, organizationId);
    if (!user) return scimError(404, "User not found.");

    // Soft delete: sign-in is blocked and the user disappears from SCIM, while drafts they
    // authored and the audit trail stay intact. Sessions are revoked immediately.
    const now = new Date();
    await db.user.update({
      where: { id: user.id },
      data: { deletedAt: now, deactivatedAt: user.deactivatedAt ?? now, mfaSecret: null, mfaRecoveryCodes: null },
    });
    await revokeAllSessions(user.id);

    await recordAuditLog({
      organizationId: user.organizationId,
      userId: user.id,
      userRole: user.role,
      action: "SCIM_USER_PERMANENTLY_REMOVED",
      resourceType: "DIRECTORY_SYNC",
      resourceId: user.id,
      metadata: { email: user.email },
      details: { summary: `Removed user ${user.email} via SCIM DELETE (access revoked, history retained).` },
    });

    return new NextResponse(null, { status: 204 });
  } catch (err: unknown) {
    console.error("[scim] Users/[id] failed:", err);
    return scimError(500, "Internal server error");
  }
}
