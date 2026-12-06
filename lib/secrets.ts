import { createHash } from "node:crypto";

/**
 * Server-side secret resolution.
 *
 * Hard-coded fallback keys are only tolerated in local development. In production a missing
 * or weak secret is a fatal configuration error — silently encrypting tenant credentials
 * with a key that is public in the source code would make the encryption worthless.
 */
const WEAK_VALUES = new Set([
  "change-this-to-a-secure-32-character-random-secret",
  "changeme",
  "secret",
  "password",
  "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
]);

function isProductionRuntime() {
  // `next build` runs with NODE_ENV=production; only enforce at request time.
  return process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build";
}

/**
 * Returns a 32-byte AES key derived from the first configured env var in `envNames`.
 * @param devFallback value used ONLY outside production (kept for backward compatibility with
 *        data encrypted by earlier local builds).
 */
export function resolveEncryptionKey(envNames: string[], devFallback: string): Buffer {
  const configured = envNames.map((name) => process.env[name]?.trim()).find(Boolean);

  if (configured && configured.length >= 32 && !WEAK_VALUES.has(configured)) {
    return createHash("sha256").update(configured).digest();
  }

  if (isProductionRuntime()) {
    throw new Error(
      `Missing or weak encryption secret. Set ${envNames[0]} to a random value of at least 32 characters (e.g. \`openssl rand -hex 32\`).`,
    );
  }

  if (configured) return createHash("sha256").update(configured).digest();
  return createHash("sha256").update(devFallback).digest();
}
