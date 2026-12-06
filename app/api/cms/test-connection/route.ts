import { NextRequest, NextResponse } from "next/server";
import { getSession, isOrgAdmin } from "@/lib/auth";
import { testCmsConnection } from "@/lib/cmsPublishing";
import { assertSafeUrl } from "@/lib/ssrf";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!isOrgAdmin(session.user.role)) {
      return NextResponse.json({ error: "Only Owners and Admins can manage CMS integrations." }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }
    const { provider, endpointUrl, apiKey } = body;

    if (
      typeof provider !== "string" || !provider || provider.length > 50 ||
      typeof endpointUrl !== "string" || !endpointUrl
    ) {
      return NextResponse.json({ error: "Provider and endpointUrl are required" }, { status: 400 });
    }
    if (apiKey !== undefined && apiKey !== null && (typeof apiKey !== "string" || apiKey.length > 4096)) {
      return NextResponse.json({ error: "Invalid apiKey." }, { status: 400 });
    }

    try {
      await assertSafeUrl(endpointUrl);
    } catch {
      return NextResponse.json({ error: "endpointUrl must be a public http(s) URL." }, { status: 400 });
    }

    const result = await testCmsConnection({
      provider,
      endpointUrl,
      apiKey,
    });

    return NextResponse.json(result);
  } catch (err: unknown) {
    console.error("[CMS Test Connection] Failed:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
