import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

/**
 * Shared SSRF guard for any server-side fetch of a user-supplied URL.
 *
 * - Only http/https, no embedded credentials.
 * - Only ports 80/443/8080/8443 (or the scheme default).
 * - Resolves every DNS record and rejects private, loopback, link-local,
 *   CGNAT, multicast, reserved and cloud-metadata ranges (IPv4 + IPv6,
 *   including IPv4-mapped IPv6).
 * - safeFetch() follows redirects manually and re-validates each hop.
 */

export class SsrfError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SsrfError";
  }
}

const ALLOWED_PORTS = new Set(["", "80", "443", "8080", "8443"]);
const MAX_REDIRECTS = 3;
const DEFAULT_TIMEOUT_MS = 10_000;

function ipv4ToInt(ip: string): number | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  let n = 0;
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p)) return null;
    const v = Number(p);
    if (v > 255) return null;
    n = n * 256 + v;
  }
  return n >>> 0;
}

function inCidr4(ipInt: number, base: string, bits: number): boolean {
  const baseInt = ipv4ToInt(base);
  if (baseInt === null) return false;
  if (bits === 0) return true;
  const mask = (0xffffffff << (32 - bits)) >>> 0;
  return (ipInt & mask) === (baseInt & mask);
}

const BLOCKED_V4: Array<[string, number]> = [
  ["0.0.0.0", 8], // "this" network
  ["10.0.0.0", 8], // private
  ["100.64.0.0", 10], // CGNAT
  ["127.0.0.0", 8], // loopback
  ["169.254.0.0", 16], // link-local incl. 169.254.169.254 metadata
  ["172.16.0.0", 12], // private
  ["192.0.0.0", 24], // IETF protocol assignments
  ["192.0.2.0", 24], // TEST-NET-1
  ["192.88.99.0", 24], // 6to4 relay anycast
  ["192.168.0.0", 16], // private
  ["198.18.0.0", 15], // benchmarking
  ["198.51.100.0", 24], // TEST-NET-2
  ["203.0.113.0", 24], // TEST-NET-3
  ["224.0.0.0", 4], // multicast
  ["240.0.0.0", 4], // reserved + broadcast
];

function isBlockedIPv4(ip: string): boolean {
  const n = ipv4ToInt(ip);
  if (n === null) return true;
  return BLOCKED_V4.some(([base, bits]) => inCidr4(n, base, bits));
}

/** Expand an IPv6 address into 8 16-bit groups. Returns null if invalid. */
function expandIPv6(ip: string): number[] | null {
  let addr = ip.toLowerCase();
  const zoneIdx = addr.indexOf("%");
  if (zoneIdx !== -1) addr = addr.slice(0, zoneIdx);

  // Handle embedded IPv4 tail (e.g. ::ffff:1.2.3.4)
  let tail: number[] = [];
  const lastColon = addr.lastIndexOf(":");
  const maybeV4 = addr.slice(lastColon + 1);
  if (maybeV4.includes(".")) {
    const v4 = ipv4ToInt(maybeV4);
    if (v4 === null) return null;
    tail = [(v4 >>> 16) & 0xffff, v4 & 0xffff];
    addr = addr.slice(0, lastColon + 1) + "0:0";
  }

  const halves = addr.split("::");
  if (halves.length > 2) return null;
  const head = halves[0] ? halves[0].split(":") : [];
  const rest = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  const missing = 8 - head.length - rest.length;
  if (halves.length === 1 && missing !== 0) return null;
  if (missing < 0) return null;
  const groups = [...head, ...Array(halves.length === 2 ? missing : 0).fill("0"), ...rest].map((g) =>
    /^[0-9a-f]{1,4}$/.test(g) ? parseInt(g, 16) : NaN,
  );
  if (groups.length !== 8 || groups.some((g) => Number.isNaN(g))) return null;
  if (tail.length) {
    groups[6] = tail[0];
    groups[7] = tail[1];
  }
  return groups;
}

function isBlockedIPv6(ip: string): boolean {
  const g = expandIPv6(ip);
  if (!g) return true;

  const allZeroPrefix = (n: number) => g.slice(0, n).every((x) => x === 0);

  // :: (unspecified) and ::1 (loopback)
  if (allZeroPrefix(7) && (g[7] === 0 || g[7] === 1)) return true;

  // IPv4-mapped ::ffff:a.b.c.d and IPv4-compatible ::a.b.c.d (deprecated)
  if (allZeroPrefix(5) && (g[5] === 0xffff || g[5] === 0)) {
    const v4 = `${g[6] >> 8}.${g[6] & 0xff}.${g[7] >> 8}.${g[7] & 0xff}`;
    return isBlockedIPv4(v4);
  }
  // IPv4/IPv6 translation 64:ff9b::/96
  if (g[0] === 0x64 && g[1] === 0xff9b && g.slice(2, 6).every((x) => x === 0)) {
    const v4 = `${g[6] >> 8}.${g[6] & 0xff}.${g[7] >> 8}.${g[7] & 0xff}`;
    return isBlockedIPv4(v4);
  }
  // 6to4 2002::/16 embeds an IPv4 address in groups 1-2
  if (g[0] === 0x2002) {
    const v4 = `${g[1] >> 8}.${g[1] & 0xff}.${g[2] >> 8}.${g[2] & 0xff}`;
    if (isBlockedIPv4(v4)) return true;
  }

  if ((g[0] & 0xfe00) === 0xfc00) return true; // fc00::/7 unique local
  if ((g[0] & 0xffc0) === 0xfe80) return true; // fe80::/10 link-local
  if ((g[0] & 0xffc0) === 0xfec0) return true; // fec0::/10 site-local (deprecated)
  if ((g[0] & 0xff00) === 0xff00) return true; // ff00::/8 multicast
  if (g[0] === 0x2001 && g[1] === 0x0db8) return true; // 2001:db8::/32 documentation
  if (g[0] === 0x0100 && g.slice(1, 4).every((x) => x === 0)) return true; // 100::/64 discard
  // AWS IMDS IPv6 endpoint fd00:ec2::254 is covered by fc00::/7.
  return false;
}

export function isBlockedIp(ip: string): boolean {
  const family = isIP(ip);
  if (family === 4) return isBlockedIPv4(ip);
  if (family === 6) return isBlockedIPv6(ip);
  return true;
}

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "metadata",
  "metadata.google.internal",
  "metadata.goog",
  "instance-data",
  "instance-data.ec2.internal",
]);

/**
 * Validates a user-supplied URL and resolves its host, rejecting anything
 * that points at internal infrastructure. Throws SsrfError on rejection.
 */
export async function assertSafeUrl(raw: string): Promise<URL> {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > 2048) {
    throw new SsrfError("Invalid URL");
  }

  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new SsrfError("Invalid URL");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new SsrfError("Only http and https URLs are allowed");
  }
  if (url.username || url.password) {
    throw new SsrfError("Credentials in URL are not allowed");
  }
  if (!ALLOWED_PORTS.has(url.port)) {
    throw new SsrfError("Port not allowed");
  }

  // WHATWG URL keeps brackets around IPv6 literals in hostname.
  const host = url.hostname.replace(/^\[/, "").replace(/\]$/, "").replace(/\.$/, "").toLowerCase();
  if (!host) throw new SsrfError("Invalid host");
  if (
    BLOCKED_HOSTNAMES.has(host) ||
    host.endsWith(".localhost") ||
    host.endsWith(".internal") ||
    host.endsWith(".local")
  ) {
    throw new SsrfError("Host not allowed");
  }

  if (isIP(host)) {
    if (isBlockedIp(host)) throw new SsrfError("Host not allowed");
    return url;
  }

  let addresses: Array<{ address: string; family: number }>;
  try {
    addresses = await lookup(host, { all: true, verbatim: true });
  } catch {
    throw new SsrfError("Host could not be resolved");
  }
  if (!addresses.length) throw new SsrfError("Host could not be resolved");
  for (const { address } of addresses) {
    if (isBlockedIp(address)) throw new SsrfError("Host not allowed");
  }

  return url;
}

/**
 * fetch() wrapper for user-controlled URLs. Validates the URL, disables
 * automatic redirects, re-validates each Location hop (max 3) and applies a
 * 10s timeout unless the caller passes its own signal.
 *
 * Note: there is a small DNS-rebinding window between lookup and connect;
 * pair with network-level egress controls in production.
 */
export async function safeFetch(
  input: string | URL,
  init: RequestInit = {},
): Promise<Response> {
  let current = await assertSafeUrl(String(input));
  const signal = init.signal ?? AbortSignal.timeout(DEFAULT_TIMEOUT_MS);
  let method = (init.method || "GET").toUpperCase();
  let body = init.body;
  let headers = new Headers(init.headers);

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const res = await fetch(current, { ...init, method, body, headers, redirect: "manual", signal });

    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      if (hop === MAX_REDIRECTS) {
        throw new SsrfError("Too many redirects");
      }
      const next = new URL(res.headers.get("location") as string, current);
      const crossOrigin = next.origin !== current.origin;
      current = await assertSafeUrl(next.toString());
      if (crossOrigin) {
        // Never forward credentials to a different origin.
        headers = new Headers(headers);
        headers.delete("authorization");
        headers.delete("cookie");
        headers.delete("proxy-authorization");
      }
      // Per fetch spec, 303 (and 301/302 for POST) switch to GET without body.
      if (res.status === 303 || ((res.status === 301 || res.status === 302) && method === "POST")) {
        method = "GET";
        body = undefined;
      }
      continue;
    }

    return res;
  }

  throw new SsrfError("Too many redirects");
}
