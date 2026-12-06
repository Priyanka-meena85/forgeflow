import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { ingestOemSpecDocument } from "@/lib/rag";
import { recordAuditLog } from "@/lib/audit";
import { validateUploadMeta, looksLikeActiveContent, UploadValidationError } from "@/lib/uploadSecurity";

const MAX_DOCUMENT_BYTES = 25 * 1024 * 1024; // declared original file size cap
const MAX_RAW_TEXT_CHARS = 5 * 1024 * 1024; // extracted text payload cap

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const orgId = session.user.organizationId || "seed-org-industrial";
    const docs = await db.specDocument.findMany({
      where: { organizationId: orgId },
    });

    return NextResponse.json({
      success: true,
      count: docs.length,
      documents: docs.map((d) => ({
        id: d.id,
        title: d.title,
        fileName: d.fileName,
        fileSize: d.fileSize,
        fileType: d.fileType,
        extractedSpecs: d.extractedNodesJson ? JSON.parse(d.extractedNodesJson) : [],
        snippet: d.extractedContent.slice(0, 150) + "…",
        status: d.status,
        createdAt: d.createdAt,
      })),
    });
  } catch (err: unknown) {
    console.error("[api/documents] Request failed:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const orgId = session.user.organizationId || "seed-org-industrial";
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    const { title, fileName, rawText, fileSize, fileType } = body;

    if (!title || !rawText || typeof title !== "string" || typeof rawText !== "string") {
      return NextResponse.json({ error: "Title and rawText (or extracted manual contents) are required." }, { status: 400 });
    }
    if (title.length > 300) {
      return NextResponse.json({ error: "Title is too long." }, { status: 400 });
    }
    if (rawText.length > MAX_RAW_TEXT_CHARS) {
      return NextResponse.json({ error: "Document text exceeds the maximum allowed size." }, { status: 413 });
    }
    if (looksLikeActiveContent(rawText)) {
      return NextResponse.json({ error: "Document content type is not permitted." }, { status: 400 });
    }

    let meta;
    try {
      meta = validateUploadMeta({
        fileName: fileName || `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 100) || "document"}.pdf`,
        contentType: fileType,
        size: fileSize,
        allowed: ["pdf", "txt", "step"],
        maxBytes: MAX_DOCUMENT_BYTES,
      });
    } catch (err) {
      if (err instanceof UploadValidationError) {
        return NextResponse.json({ error: err.message }, { status: 400 });
      }
      throw err;
    }

    const result = await ingestOemSpecDocument({
      organizationId: orgId,
      title,
      fileName: meta.fileName,
      fileSize: typeof fileSize === "number" && fileSize >= 0 ? fileSize : rawText.length,
      fileType: meta.contentType,
      rawText,
    });

    await recordAuditLog({
      organizationId: orgId,
      userId: session.user.id,
      userRole: session.user.role,
      action: "OEM_DOCUMENT_INGESTED",
      resourceType: "SPEC_DOCUMENT",
      resourceId: result.documentId,
      metadata: {
        title: result.title,
        extractedNodesCount: result.extractedNodesCount,
        specs: result.extractedSpecs.map((s) => `${s.parameter}: ${s.value}`),
      },
      details: {
        summary: `Ingested OEM document '${result.title}' and parsed ${result.extractedNodesCount} certified engineering tolerances.`,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Successfully ingested and parsed '${result.title}' with ${result.extractedNodesCount} zero-hallucination tolerance nodes.`,
      document: result,
    }, { status: 201 });
  } catch (err: unknown) {
    console.error("[api/documents] Request failed:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
