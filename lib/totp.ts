import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * RFC 6238 TOTP (Google Authenticator, Microsoft Authenticator, 1Password, Authy, …)
 * implemented on node:crypto — no third-party dependency.
 */

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const STEP_SECONDS = 30;
const DIGITS = 6;

export function base32Encode(buffer: Buffer): string {
  let bits = 0;
  let value = 0;
  let output = "";
  for (const byte of buffer) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  return output;
}

export function base32Decode(input: string): Buffer {
  const clean = input.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const char of clean) {
    value = (value << 5) | BASE32_ALPHABET.indexOf(char);
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

export function generateTotpSecret(): string {
  return base32Encode(randomBytes(20)); // 160-bit secret per RFC 4226 recommendation
}

function hotp(secret: Buffer, counter: number): string {
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(counter));
  const hmac = createHmac("sha1", secret).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code =
    (((hmac[offset] & 0x7f) << 24) |
      ((hmac[offset + 1] & 0xff) << 16) |
      ((hmac[offset + 2] & 0xff) << 8) |
      (hmac[offset + 3] & 0xff)) %
    10 ** DIGITS;
  return code.toString().padStart(DIGITS, "0");
}

/** Verifies a 6-digit code, tolerating ±1 time step of clock drift. */
export function verifyTotp(base32Secret: string, code: string, now = Date.now()): boolean {
  const normalized = code.replace(/\s+/g, "");
  if (!/^\d{6}$/.test(normalized)) return false;
  const secret = base32Decode(base32Secret);
  const counter = Math.floor(now / 1000 / STEP_SECONDS);
  let ok = false;
  for (let drift = -1; drift <= 1; drift++) {
    const expected = Buffer.from(hotp(secret, counter + drift));
    // Evaluate every window (no early exit) so timing doesn't reveal which window matched.
    if (timingSafeEqual(expected, Buffer.from(normalized))) ok = true;
  }
  return ok;
}

export function buildOtpAuthUri(base32Secret: string, accountEmail: string, issuer = "ForgeFlow"): string {
  const label = encodeURIComponent(`${issuer}:${accountEmail}`);
  const params = new URLSearchParams({
    secret: base32Secret,
    issuer,
    algorithm: "SHA1",
    digits: String(DIGITS),
    period: String(STEP_SECONDS),
  });
  return `otpauth://totp/${label}?${params.toString()}`;
}

// -----------------------------------------------------------------------------
// One-time recovery codes (stored hashed, shown to the user exactly once)
// -----------------------------------------------------------------------------

export function hashRecoveryCode(code: string): string {
  return createHash("sha256").update(code.replace(/[\s-]/g, "").toLowerCase()).digest("hex");
}

export function generateRecoveryCodes(count = 10): { plain: string[]; hashed: string[] } {
  const plain = Array.from({ length: count }, () => {
    const raw = randomBytes(5).toString("hex"); // 10 hex chars
    return `${raw.slice(0, 5)}-${raw.slice(5)}`;
  });
  return { plain, hashed: plain.map(hashRecoveryCode) };
}

/** Returns the remaining hashed codes if `code` matched one (consuming it), otherwise null. */
export function consumeRecoveryCode(code: string, hashedCodes: string[]): string[] | null {
  const candidate = hashRecoveryCode(code);
  const index = hashedCodes.findIndex((h) => {
    const a = Buffer.from(h, "hex");
    const b = Buffer.from(candidate, "hex");
    return a.length === b.length && timingSafeEqual(a, b);
  });
  if (index === -1) return null;
  return hashedCodes.filter((_, i) => i !== index);
}
