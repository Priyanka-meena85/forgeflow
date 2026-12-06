import { createHash, randomBytes } from "node:crypto";
import { db } from "@/lib/db";

/**
 * Developer API keys. Only a SHA-256 hash of each key is stored; the
 * plaintext is returned exactly once, at creation.
 */

export const API_KEY_PREFIX = "ff_live_";
export const AVAILABLE_API_SCOPES = ["read:drafts", "write:drafts", "write:publish", "read:aeo", "read:intent"];

export interface ApiKeyView {
  id: string;
  name: string;
  maskedKey: string;
  scopes: string[];
  lastUsedAt: Date | null;
  createdAt: Date;
}

interface ApiKeyRow {
  id: string;
  organizationId: string;
  name: string;
  prefix: string;
  scopes: string;
  lastUsedAt: Date | null;
  revokedAt: Date | null;
  createdAt: Date;
}

export function hashApiKey(rawKey: string): string {
  return createHash("sha256").update(rawKey).digest("hex");
}

function parseScopes(json: string): string[] {
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === "string") : [];
  } catch {
    return [];
  }
}

function toView(row: ApiKeyRow): ApiKeyView {
  return {
    id: row.id,
    name: row.name,
    maskedKey: `${row.prefix}••••••••••••`,
    scopes: parseScopes(row.scopes),
    lastUsedAt: row.lastUsedAt,
    createdAt: row.createdAt,
  };
}

export async function listApiKeys(organizationId: string): Promise<ApiKeyView[]> {
  const rows = (await db.apiKey.findMany({
    where: { organizationId, revokedAt: null },
    orderBy: { createdAt: "desc" },
  })) as ApiKeyRow[];
  return rows.map(toView);
}

export async function createApiKey(input: {
  organizationId: string;
  name: string;
  scopes: string[];
}): Promise<{ rawKey: string; record: ApiKeyView }> {
  const rawKey = `${API_KEY_PREFIX}${randomBytes(24).toString("hex")}`;
  const row = (await db.apiKey.create({
    data: {
      organizationId: input.organizationId,
      name: input.name,
      prefix: rawKey.slice(0, API_KEY_PREFIX.length + 4),
      keyHash: hashApiKey(rawKey),
      scopes: JSON.stringify(input.scopes),
    },
  })) as ApiKeyRow;
  return { rawKey, record: toView(row) };
}

/** Revokes a key belonging to the given org. Returns false if not found in that org. */
export async function revokeApiKey(organizationId: string, id: string): Promise<boolean> {
  const row = await db.apiKey.findFirst({ where: { id, organizationId, revokedAt: null } });
  if (!row) return false;
  await db.apiKey.update({ where: { id: row.id }, data: { revokedAt: new Date() } });
  return true;
}

/**
 * Resolves a presented key to its (non-revoked) record by hash lookup.
 * The org is always taken from the stored record, never from the request.
 */
export async function verifyApiKey(
  rawKey: string,
): Promise<{ id: string; organizationId: string; scopes: string[] } | null> {
  if (typeof rawKey !== "string" || !rawKey.startsWith(API_KEY_PREFIX) || rawKey.length > 128) return null;
  const row = (await db.apiKey.findUnique({ where: { keyHash: hashApiKey(rawKey) } })) as ApiKeyRow | null;
  if (!row || row.revokedAt) return null;

  // Best-effort usage tracking; never block the request on it.
  void db.apiKey.update({ where: { id: row.id }, data: { lastUsedAt: new Date() } }).catch(() => undefined);

  return { id: row.id, organizationId: row.organizationId, scopes: parseScopes(row.scopes) };
}
