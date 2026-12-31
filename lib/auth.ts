import { createHash, randomBytes, scrypt as nodeScrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

const scrypt = promisify(nodeScrypt);
const sessionCookie = "forgeflow_session";
const sessionDurationMs = 30 * 24 * 60 * 60 * 1000;

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const key = (await scrypt(password, salt, 64)) as Buffer;
  return `${salt}:${key.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [salt, keyHex] = stored.split(":");
  if (!salt || !keyHex) return false;
  const expected = Buffer.from(keyHex, "hex");
  const actual = (await scrypt(password, salt, expected.length)) as Buffer;
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function isUserDisabled(user: { deactivatedAt?: Date | string | null; deletedAt?: Date | string | null } | null | undefined) {
  return Boolean(user?.deactivatedAt || user?.deletedAt);
}

function tokenDigest(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + sessionDurationMs);

  await db.session.create({
    data: { tokenHash: tokenDigest(token), userId, expiresAt },
  });

  const cookieStore = await cookies();
  cookieStore.set(sessionCookie, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookie)?.value;
  if (!token) return null;

  const session = await db.session.findUnique({
    where: { tokenHash: tokenDigest(token) },
    include: { user: { include: { organization: true } } },
  });

  if (!session) return null;
  if (session.expiresAt <= new Date()) {
    await db.session.delete({ where: { id: session.id } });
    return null;
  }

  // Deprovisioned (SCIM / admin) accounts lose access immediately, even with a live cookie.
  if (isUserDisabled(session.user)) {
    await db.session.deleteMany({ where: { userId: session.user.id } });
    return null;
  }

  return session.user;
}

export async function getSession() {
  const user = await getSessionUser();
  if (!user) return null;
  return { user };
}

export async function deleteCurrentSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookie)?.value;
  if (token) {
    await db.session.deleteMany({ where: { tokenHash: tokenDigest(token) } });
  }
  cookieStore.delete(sessionCookie);
}

// -----------------------------------------------------------------------------
// Industrial Role-Based Access Control (RBAC) System
// -----------------------------------------------------------------------------

export function isOrgAdmin(role?: string | null): boolean {
  if (!role) return false;
  return role === "OWNER" || role === "ADMIN";
}

export function isEngineerReviewer(role?: string | null): boolean {
  if (!role) return false;
  return role === "REVIEWER" || role === "OWNER" || role === "ADMIN";
}

export function isAuthor(role?: string | null): boolean {
  if (!role) return false;
  return role === "AUTHOR" || role === "MEMBER" || role === "REVIEWER" || role === "OWNER" || role === "ADMIN";
}

export function canApproveSpec(user?: { role: string } | null): boolean {
  return isEngineerReviewer(user?.role);
}

export function canPublishDraft(user?: { role: string } | null): boolean {
  return isOrgAdmin(user?.role);
}

export function canManageBilling(user?: { role: string } | null): boolean {
  return isOrgAdmin(user?.role);
}

export function canManageTeam(user?: { role: string } | null): boolean {
  return isOrgAdmin(user?.role);
}

// -----------------------------------------------------------------------------
// Login hardening helpers
// -----------------------------------------------------------------------------

/** Pre-computed hash used when the email doesn't exist, so response timing doesn't reveal accounts. */
let dummyHashPromise: Promise<string> | null = null;
export async function verifyPasswordOrDummy(password: string, stored: string | null | undefined) {
  if (stored) return verifyPassword(password, stored);
  dummyHashPromise ??= hashPassword(randomBytes(16).toString("hex"));
  await verifyPassword(password, await dummyHashPromise);
  return false;
}

const COMMON_PASSWORDS = new Set([
  "password", "password1", "password123", "12345678", "123456789", "1234567890", "qwerty123",
  "qwertyuiop", "11111111", "iloveyou", "admin123", "administrator", "letmein1", "welcome1",
  "changeme", "forgeflow", "forgeflow2026!", "abc12345", "passw0rd",
]);

/** Returns an error message, or null if the password is acceptable. */
export function validatePasswordStrength(password: string, email?: string): string | null {
  if (password.length < 10) return "Password must be at least 10 characters.";
  if (password.length > 128) return "Password must be at most 128 characters.";
  if (!/[a-zA-Z]/.test(password) || !/[0-9\W_]/.test(password)) {
    return "Password must contain letters and at least one number or symbol.";
  }
  const lower = password.toLowerCase();
  if (COMMON_PASSWORDS.has(lower)) return "This password is too common. Choose a less predictable one.";
  if (email && lower.includes(email.split("@")[0].toLowerCase()) && email.split("@")[0].length >= 4) {
    return "Password must not contain your email name.";
  }
  return null;
}

/** Invalidate every session for a user (password change / reset / MFA disable). */
export async function revokeAllSessions(userId: string) {
  await db.session.deleteMany({ where: { userId } });
}

/** Sessions of one user, newest first, with the caller's own marked. */
export async function listSessions(userId: string) {
  const token = (await cookies()).get(sessionCookie)?.value;
  const currentHash = token ? tokenDigest(token) : null;
  const sessions = await db.session.findMany({ where: { userId } });
  return sessions
    .filter((s) => s.expiresAt > new Date())
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .map((s) => ({ id: s.id, createdAt: s.createdAt, expiresAt: s.expiresAt, current: s.tokenHash === currentHash }));
}
