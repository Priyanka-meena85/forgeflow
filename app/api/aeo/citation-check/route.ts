import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { assertSafeUrl } from "@/lib/ssrf";
import { executeCitationCheck, type CitationCheckRequest } from "@/lib/aeoScraperEngine";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const { query, partNumber, brandName, targetUrl, engine } = body;

    if (!query || !partNumber || typeof query !== "string" || typeof partNumber !== "string") {
      return NextResponse.json({ error: "query and partNumber are required." }, { status: 400 });
    }
    if (query.length > 500 || partNumber.length > 100 || (brandName && String(brandName).length > 200)) {
      return NextResponse.json({ error: "Input exceeds maximum length." }, { status: 400 });
    }
    if (targetUrl !== undefined && targetUrl !== null && targetUrl !== "") {
      // targetUrl is forwarded to third-party SERP providers; require a well-formed public http(s) URL.
      try {
        await assertSafeUrl(String(targetUrl));
      } catch {
        return NextResponse.json({ error: "targetUrl must be a valid public http(s) URL." }, { status: 400 });
      }
    }

    const params: CitationCheckRequest = {
      query: String(query).trim(),
      partNumber: String(partNumber).trim(),
      brandName: String(brandName || "OEM Manufacturer").trim(),
      targetUrl: String(targetUrl || "https://example-industrial.com").trim(),
      engine: engine === "perplexity" || engine === "google_sge" ? engine : "chatgpt",
    };

    const result = await executeCitationCheck(params);

    return NextResponse.json({
      success: true,
      result,
    });
  } catch (err: unknown) {
    console.error("[AEO Citation Check Error]:", err);
    return NextResponse.json({ error: "Citation check failed" }, { status: 500 });
  }
}
