import { db } from "@/lib/db";

/**
 * Internal "system" organization that owns platform-level records (sales leads, cross-tenant
 * persisted collections). Previously these were written into whichever customer organization
 * `findFirst()` returned — leaking other tenants' data into that customer's audit log.
 *
 * No user is ever a member of this organization, so tenant-scoped queries never return its rows.
 */
export const SYSTEM_ORGANIZATION_ID = process.env.SYSTEM_ORGANIZATION_ID?.trim() || "forgeflow-system";

let ensured: Promise<string> | null = null;

export function getSystemOrganizationId(): Promise<string> {
  ensured ??= (async () => {
    const existing = await db.organization.findUnique({ where: { id: SYSTEM_ORGANIZATION_ID } });
    if (!existing) {
      await db.organization.create({
        data: { id: SYSTEM_ORGANIZATION_ID, name: "ForgeFlow System (internal)", plan: "internal" },
      });
    }
    return SYSTEM_ORGANIZATION_ID;
  })().catch((err) => {
    ensured = null; // retry on next call
    throw err;
  });
  return ensured;
}
