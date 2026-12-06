import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { generatePresignedUploadUrl, StorageNotConfiguredError } from "@/lib/storage";
import { recordAuditLog } from "@/lib/audit";
import { validateUploadMeta, UploadValidationError } from "@/lib/uploadSecurity";
import { checkRateLimit } from "@/lib/rateLimit";

const MAX_UPLOAD_BYTES = 100 * 1024 * 1024; // 100MB for large CAD assemblies

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rl = await checkRateLimit(`presigned:${session.user.id}`, 30, 60);
    if (!rl.success) {
      return NextResponse.json({ error: "Too many upload requests. Please slow down." }, { status: 429 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }
    const { fileName: rawFileName, contentType, fileSize, sha256 } = body as Record<string, unknown>;

    // The exact byte size is signed into the URL, so it is mandatory.
    if (typeof fileSize !== "number" || !Number.isInteger(fileSize) || fileSize <= 0) {
      return NextResponse.json({ error: "fileSize (bytes) is required." }, { status: 400 });
    }
    // Optional base64 SHA-256 of the file: storage will reject bytes that do not match.
    if (sha256 !== undefined && (typeof sha256 !== "string" || !/^[A-Za-z0-9+/]{43}=$/.test(sha256))) {
      return NextResponse.json({ error: "sha256 must be a base64-encoded SHA-256 digest." }, { status: 400 });
    }

    if (!rawFileName || typeof rawFileName !== "string" || rawFileName.length > 255) {
      return NextResponse.json({ error: "File name is required." }, { status: 400 });
    }

    // Extension AND MIME must both match the allowlist (previously either one sufficed).
    // SVG/HTML/executables are always rejected; filename is stripped of path separators.
    let fileName: string;
    let type: string;
    try {
      const validated = validateUploadMeta({
        fileName: rawFileName,
        contentType,
        size: fileSize,
        allowed: ["pdf", "step", "iges", "txt"],
        maxBytes: MAX_UPLOAD_BYTES,
      });
      fileName = validated.fileName;
      type = validated.contentType;
    } catch (e) {
      const msg = e instanceof UploadValidationError ? e.message : "Invalid file.";
      return NextResponse.json({
        error: `${msg} Only OEM technical manuals (PDF) and 3D CAD files (STEP/IGES) are permitted.`,
      }, { status: 400 });
    }

    const orgId = session.user.organizationId;
    let presigned;
    try {
      presigned = generatePresignedUploadUrl(fileName, type, orgId, {
        contentLength: fileSize,
        checksumSha256Base64: typeof sha256 === "string" ? sha256 : undefined,
      });
    } catch (e) {
      if (e instanceof StorageNotConfiguredError) {
        return NextResponse.json(
          { error: "File storage is not configured on this deployment. Ask an administrator to connect Cloudflare R2 or S3." },
          { status: 503 },
        );
      }
      throw e;
    }

    await recordAuditLog({
      organizationId: orgId,
      userId: session.user.id,
      userRole: session.user.role,
      action: "STORAGE_PRESIGNED_URL_ISSUED",
      resourceType: "OBJECT_STORAGE",
      resourceId: presigned.fileKey,
      metadata: { fileName, contentType: type, size: fileSize, checksum: Boolean(sha256) },
      details: { summary: `Issued presigned storage upload URL for ${fileName}` },
    });

    return NextResponse.json({
      success: true,
      presigned,
      maxBytes: MAX_UPLOAD_BYTES,
      integrityCheck: sha256 ? "sha256-enforced-by-storage" : "size-and-type-enforced",
    });
  } catch (err: unknown) {
    console.error("[storage/presigned] failed:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
