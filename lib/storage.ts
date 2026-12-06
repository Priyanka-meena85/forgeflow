/**
 * Cloudflare R2 / AWS S3 object storage — real AWS Signature V4 presigned uploads.
 *
 * Implemented on node:crypto (no SDK). The signed URL is bound to:
 *   - one exact object key inside the caller's organization prefix,
 *   - the exact Content-Type and Content-Length (the client cannot upload a bigger/different file),
 *   - optionally an x-amz-checksum-sha256 value (storage rejects bytes that don't match),
 *   - a short expiry (default 15 minutes).
 */

import { createHash, createHmac, randomBytes } from "node:crypto";

export interface PresignedUrlResult {
  uploadUrl: string;
  publicUrl: string | null;
  fileKey: string;
  method: "PUT";
  expiresInSeconds: number;
  /** Headers the client MUST send with the PUT, exactly as given (they are part of the signature). */
  headers: Record<string, string>;
}

export class StorageNotConfiguredError extends Error {
  constructor() {
    super("Object storage is not configured (set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY and R2_BUCKET).");
    this.name = "StorageNotConfiguredError";
  }
}

interface StorageConfig {
  endpoint: URL;
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
  publicDomain: string | null;
}

function getStorageConfig(): StorageConfig | null {
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim() || process.env.S3_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim() || process.env.S3_SECRET_ACCESS_KEY?.trim();
  const bucket = process.env.R2_BUCKET?.trim() || process.env.R2_BUCKET_NAME?.trim() || process.env.S3_BUCKET?.trim();
  const accountId = process.env.R2_ACCOUNT_ID?.trim();
  const endpointRaw =
    process.env.R2_ENDPOINT?.trim() ||
    process.env.S3_ENDPOINT?.trim() ||
    (accountId ? `https://${accountId}.r2.cloudflarestorage.com` : "");

  if (!accessKeyId || !secretAccessKey || !bucket || !endpointRaw) return null;
  if (/placeholder|your-/i.test(accessKeyId + secretAccessKey + endpointRaw)) return null;

  return {
    endpoint: new URL(endpointRaw),
    // R2 uses the pseudo-region "auto"; S3 needs the bucket's real region.
    region: process.env.S3_REGION?.trim() || process.env.R2_REGION?.trim() || "auto",
    bucket,
    accessKeyId,
    secretAccessKey,
    publicDomain: process.env.R2_PUBLIC_DOMAIN?.trim()?.replace(/\/+$/, "") || null,
  };
}

export function isStorageConfigured(): boolean {
  return getStorageConfig() !== null;
}

// RFC 3986 encoding as required by SigV4 (encodeURIComponent leaves !'()* unescaped).
function rfc3986(value: string): string {
  return encodeURIComponent(value).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
}

function sha256Hex(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function hmac(key: Buffer | string, value: string): Buffer {
  return createHmac("sha256", key).update(value, "utf8").digest();
}

export function buildObjectKey(organizationId: string, fileName: string): string {
  const safeOrg = organizationId.replace(/[^a-zA-Z0-9_-]/g, "_");
  const safeName = fileName.replace(/[^a-zA-Z0-9.-]/g, "_").replace(/\.{2,}/g, ".").slice(-120);
  return `${safeOrg}/specs/${Date.now()}-${randomBytes(8).toString("hex")}-${safeName}`;
}

/**
 * Builds an AWS SigV4 query-string presigned PUT URL (path-style addressing, which both R2 and
 * S3 accept).
 */
export function presignPut(input: {
  key: string;
  contentType: string;
  contentLength: number;
  checksumSha256Base64?: string;
  expiresInSeconds?: number;
  now?: Date;
}): PresignedUrlResult {
  const config = getStorageConfig();
  if (!config) throw new StorageNotConfiguredError();

  const expires = Math.min(Math.max(input.expiresInSeconds ?? 900, 60), 3600);
  const now = input.now ?? new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, ""); // YYYYMMDDTHHMMSSZ
  const dateStamp = amzDate.slice(0, 8);
  const scope = `${dateStamp}/${config.region}/s3/aws4_request`;

  const host = config.endpoint.host;
  const basePath = config.endpoint.pathname.replace(/\/+$/, "");
  const canonicalUri = `${basePath}/${rfc3986(config.bucket)}/${input.key.split("/").map(rfc3986).join("/")}`;

  // Headers that become part of the signature — the uploader must send them verbatim.
  const signedHeaderMap: Record<string, string> = {
    "content-length": String(input.contentLength),
    "content-type": input.contentType,
    host,
  };
  if (input.checksumSha256Base64) signedHeaderMap["x-amz-checksum-sha256"] = input.checksumSha256Base64;
  const headerNames = Object.keys(signedHeaderMap).sort();
  const signedHeaders = headerNames.join(";");
  const canonicalHeaders = headerNames.map((h) => `${h}:${signedHeaderMap[h].trim()}\n`).join("");

  const query: Record<string, string> = {
    "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
    "X-Amz-Content-Sha256": "UNSIGNED-PAYLOAD",
    "X-Amz-Credential": `${config.accessKeyId}/${scope}`,
    "X-Amz-Date": amzDate,
    "X-Amz-Expires": String(expires),
    "X-Amz-SignedHeaders": signedHeaders,
  };
  const canonicalQuery = Object.keys(query)
    .sort()
    .map((k) => `${rfc3986(k)}=${rfc3986(query[k])}`)
    .join("&");

  const canonicalRequest = ["PUT", canonicalUri, canonicalQuery, canonicalHeaders, signedHeaders, "UNSIGNED-PAYLOAD"].join("\n");
  const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha256Hex(canonicalRequest)].join("\n");

  const kDate = hmac(`AWS4${config.secretAccessKey}`, dateStamp);
  const kRegion = hmac(kDate, config.region);
  const kService = hmac(kRegion, "s3");
  const kSigning = hmac(kService, "aws4_request");
  const signature = createHmac("sha256", kSigning).update(stringToSign, "utf8").digest("hex");

  const headers: Record<string, string> = { "Content-Type": input.contentType };
  if (input.checksumSha256Base64) headers["x-amz-checksum-sha256"] = input.checksumSha256Base64;

  return {
    uploadUrl: `${config.endpoint.protocol}//${host}${canonicalUri}?${canonicalQuery}&X-Amz-Signature=${signature}`,
    publicUrl: config.publicDomain ? `${config.publicDomain}/${input.key}` : null,
    fileKey: input.key,
    method: "PUT",
    expiresInSeconds: expires,
    headers,
  };
}

/** Back-compatible wrapper used by the presigned-upload API route. */
export function generatePresignedUploadUrl(
  fileName: string,
  contentType: string,
  organizationId: string,
  options: { contentLength: number; checksumSha256Base64?: string },
): PresignedUrlResult {
  return presignPut({
    key: buildObjectKey(organizationId, fileName),
    contentType,
    contentLength: options.contentLength,
    checksumSha256Base64: options.checksumSha256Base64,
  });
}
