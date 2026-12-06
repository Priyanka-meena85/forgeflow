import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { recordAuditLog } from "@/lib/audit";
import { UserRole } from "@prisma/client";
import { hashPassword } from "@/lib/auth";
import { randomBytes } from "node:crypto";
import { authenticateScim, scimError } from "../_auth";

function formatScimUser(user: { id: string; email: string; name: string | null; role: string; createdAt: Date; updatedAt: Date }) {
  const parts = (user.name || "Application Engineer").split(" ");
  const givenName = parts[0] || "Application";
  const familyName = parts.slice(1).join(" ") || "Engineer";

  return {
    schemas: ["urn:ietf:params:scim:schemas:core:2.0:User"],
    id: user.id,
    userName: user.email,
    name: {
      formatted: user.name || user.email,
      familyName,
      givenName,
    },
    displayName: user.name || user.email,
    emails: [
      {
        value: user.email,
        type: "work",
        primary: true,
      },
    ],
    roles: [
      {
        value: user.role,
        primary: true,
      },
    ],
    active: !(user as { deactivatedAt?: Date | null }).deactivatedAt,
    meta: {
      resourceType: "User",
      created: user.createdAt.toISOString(),
      lastModified: user.updatedAt.toISOString(),
      location: `/api/scim/v2/Users/${user.id}`,
    },
  };
}

export async function GET(req: NextRequest) {
  try {
    const auth = await authenticateScim(req);
    if (!auth.ok) return auth.response;
    const organizationId = auth.organizationId;

    const { searchParams } = new URL(req.url);
    const filter = searchParams.get("filter");

    if (filter && filter.length > 300) {
      return scimError(400, "Filter too long.");
    }

    // Tenant isolation: only users belonging to the token's organization.
    // Soft-deleted (SCIM DELETE) users are hidden from the directory.
    const users = (await db.user.findMany({ where: { organizationId } })).filter(
      (u) => !(u as { deletedAt?: Date | null }).deletedAt,
    );
    let filteredUsers = users;

    if (filter) {
      const match = filter.match(/userName eq "([^"]{1,254})"/i);
      if (match && match[1]) {
        const queryEmail = match[1].toLowerCase();
        filteredUsers = users.filter((u) => u.email.toLowerCase() === queryEmail);
      }
    }

    const response = {
      schemas: ["urn:ietf:params:scim:api:messages:2.0:ListResponse"],
      totalResults: filteredUsers.length,
      startIndex: 1,
      itemsPerPage: filteredUsers.length,
      Resources: filteredUsers.map((u) => formatScimUser(u)),
    };

    return NextResponse.json(response, {
      headers: { "Content-Type": "application/scim+json; charset=utf-8" },
    });
  } catch (err: unknown) {
    console.error("[scim] Users failed:", err);
    return scimError(500, "Internal server error");
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await authenticateScim(req);
    if (!auth.ok) return auth.response;
    const organizationId = auth.organizationId;

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return scimError(400, "Invalid SCIM payload.");
    }
    const rawEmail = body.userName || body.emails?.[0]?.value;
    const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";

    if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { schemas: ["urn:ietf:params:scim:api:messages:2.0:Error"], status: "400", detail: "userName or email is required." },
        { status: 400, headers: { "Content-Type": "application/scim+json" } },
      );
    }

    const rawName = body.name?.formatted || `${body.name?.givenName || ""} ${body.name?.familyName || ""}`.trim() || email.split("@")[0];
    const name = String(rawName).replace(/[<>]/g, "").slice(0, 120);
    // Unguessable random password; SCIM users sign in via SSO / password reset.
    const passwordHash = await hashPassword(randomBytes(32).toString("base64url"));

    // Check existing
    const existing = await db.user.findUnique({ where: { email } });
    // Re-provisioning a user this tenant previously removed: restore instead of failing with 409.
    if (
      existing &&
      existing.organizationId === organizationId &&
      (existing as { deletedAt?: Date | null }).deletedAt
    ) {
      const restored = await db.user.update({
        where: { id: existing.id },
        data: { deletedAt: null, deactivatedAt: null, name, passwordHash },
      });
      await recordAuditLog({
        organizationId,
        userId: restored.id,
        userRole: restored.role,
        action: "SCIM_USER_REPROVISIONED",
        resourceType: "DIRECTORY_SYNC",
        resourceId: restored.id,
        metadata: { email },
        details: { summary: `Re-provisioned previously removed user ${email} via SCIM.` },
      });
      return NextResponse.json(formatScimUser(restored), {
        status: 201,
        headers: { "Content-Type": "application/scim+json; charset=utf-8" },
      });
    }
    if (existing) {
      return NextResponse.json(
        { schemas: ["urn:ietf:params:scim:api:messages:2.0:Error"], status: "409", detail: "User already exists in directory." },
        { status: 409, headers: { "Content-Type": "application/scim+json" } },
      );
    }

    const newUser = await db.user.create({
      data: {
        email,
        name,
        passwordHash,
        organizationId,
        role: UserRole.REVIEWER,
      },
    });

    await recordAuditLog({
      organizationId,
      userId: newUser.id,
      userRole: "REVIEWER",
      action: "SCIM_USER_PROVISIONED",
      resourceType: "DIRECTORY_SYNC",
      resourceId: newUser.id,
      metadata: { email: newUser.email, provider: "Okta / Azure AD SCIM 2.0" },
      details: { summary: `Auto-provisioned application engineer account for ${newUser.email} via SCIM 2.0.` },
    });

    return NextResponse.json(formatScimUser(newUser), {
      status: 201,
      headers: { "Content-Type": "application/scim+json; charset=utf-8" },
    });
  } catch (err: unknown) {
    console.error("[scim] Users failed:", err);
    return scimError(500, "Internal server error");
  }
}
