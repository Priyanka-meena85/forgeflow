/**
 * Shared upload validation: extension + MIME allowlists, size caps,
 * filename sanitization and magic-byte checks.
 */

export type UploadKind = "pdf" | "step" | "iges" | "txt" | "png" | "jpeg";

interface KindSpec {
  extensions: string[];
  mimeTypes: string[];
}

const KIND_SPECS: Record<UploadKind, KindSpec> = {
  pdf: { extensions: ["pdf"], mimeTypes: ["application/pdf"] },
  step: {
    extensions: ["step", "stp"],
    mimeTypes: ["application/step", "model/step", "application/octet-stream", "text/plain"],
  },
  iges: {
    extensions: ["iges", "igs"],
    mimeTypes: ["model/iges", "application/iges", "application/octet-stream", "text/plain"],
  },
  txt: { extensions: ["txt"], mimeTypes: ["text/plain"] },
  png: { extensions: ["png"], mimeTypes: ["image/png"] },
  jpeg: { extensions: ["jpg", "jpeg"], mimeTypes: ["image/jpeg"] },
};

/** Never accepted, regardless of allowlist. */
const BLOCKED_EXTENSIONS = new Set([
  "svg", "svgz", "html", "htm", "xhtml", "xml", "js", "mjs", "cjs", "php", "jsp", "asp", "aspx",
  "exe", "dll", "bat", "cmd", "com", "msi", "sh", "ps1", "vbs", "scr", "jar", "app", "bin",
]);
const BLOCKED_MIME_PATTERN = /(svg|html|javascript|ecmascript|x-msdownload|x-executable|x-sh|x-php|xml)/i;

export class UploadValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UploadValidationError";
  }
}

/** Strip directory components, control chars and unsafe characters. */
export function sanitizeFileName(raw: unknown, maxLength = 150): string {
  if (typeof raw !== "string") return "";
  const base = raw.split(/[\\/]/).pop() || "";
  const cleaned = base
    // eslint-disable-next-line no-control-regex
    .replace(/[\x00-\x1f\x7f]/g, "")
    .replace(/[^a-zA-Z0-9._ -]/g, "_")
    .replace(/\.{2,}/g, ".")
    .replace(/^[.\s]+/, "")
    .trim();
  return cleaned.slice(-maxLength);
}

export function fileExtension(fileName: string): string {
  const idx = fileName.lastIndexOf(".");
  return idx === -1 ? "" : fileName.slice(idx + 1).toLowerCase();
}

/**
 * Validates name / MIME / size against an allowlist of kinds.
 * Returns the sanitized filename and the matched kind.
 */
export function validateUploadMeta(input: {
  fileName: unknown;
  contentType?: unknown;
  size?: unknown;
  allowed: UploadKind[];
  maxBytes: number;
}): { fileName: string; kind: UploadKind; contentType: string } {
  const fileName = sanitizeFileName(input.fileName);
  if (!fileName) throw new UploadValidationError("A valid file name is required.");

  const ext = fileExtension(fileName);
  if (!ext || BLOCKED_EXTENSIONS.has(ext)) {
    throw new UploadValidationError("File type is not permitted.");
  }

  const kind = input.allowed.find((k) => KIND_SPECS[k].extensions.includes(ext));
  if (!kind) throw new UploadValidationError("File type is not permitted.");

  const spec = KIND_SPECS[kind];
  let contentType = spec.mimeTypes[0];
  if (input.contentType !== undefined && input.contentType !== null && input.contentType !== "") {
    if (typeof input.contentType !== "string") throw new UploadValidationError("Invalid content type.");
    const mime = input.contentType.split(";")[0].trim().toLowerCase();
    if (BLOCKED_MIME_PATTERN.test(mime) || !spec.mimeTypes.includes(mime)) {
      throw new UploadValidationError("Content type does not match an allowed file type.");
    }
    contentType = mime;
  }

  if (input.size !== undefined && input.size !== null) {
    const size = Number(input.size);
    if (!Number.isFinite(size) || size < 0) throw new UploadValidationError("Invalid file size.");
    if (size > input.maxBytes) throw new UploadValidationError("File exceeds maximum allowed size.");
  }

  return { fileName, kind, contentType };
}

/** Checks leading bytes (Buffer/Uint8Array or decoded text) against the expected kind. */
export function matchesMagicBytes(content: Uint8Array | string, kind: UploadKind): boolean {
  const bytes = typeof content === "string" ? Buffer.from(content.slice(0, 64), "latin1") : content;
  const startsWith = (sig: number[], offset = 0) => sig.every((b, i) => bytes[offset + i] === b);
  const asText = () => Buffer.from(bytes.slice(0, 64)).toString("latin1").replace(/^﻿/, "").trimStart();

  switch (kind) {
    case "pdf":
      return startsWith([0x25, 0x50, 0x44, 0x46]); // %PDF
    case "png":
      return startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    case "jpeg":
      return startsWith([0xff, 0xd8, 0xff]);
    case "step":
      return asText().startsWith("ISO-10303-21");
    case "iges":
      // IGES has fixed 80-col records; the start section is flagged 'S' in column 73.
      return bytes.length >= 73 && bytes[72] === 0x53;
    case "txt": {
      const head = asText().toLowerCase();
      return !/^<(\?xml|svg|!doctype|html|script)/.test(head) && !bytes.slice(0, 512).includes(0);
    }
  }
}

/** Rejects text payloads that look like markup/scripts (for "plain text" uploads). */
export function looksLikeActiveContent(text: string): boolean {
  const head = text.slice(0, 1024).trimStart().toLowerCase();
  return /^<(\?xml|svg|!doctype|html|script)/.test(head) || head.startsWith("mz");
}
