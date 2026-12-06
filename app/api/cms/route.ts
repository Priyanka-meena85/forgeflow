import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { maskSecret } from "@/lib/crypto";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const integrations = await db.cmsIntegration.findMany({
      where: { organizationId: session.user.organizationId },
    });
    return NextResponse.json({
      success: true,
      integrations: integrations.map((i) => ({
        id: i.id,
        provider: i.provider,
        name: i.name,
        endpointUrl: i.endpointUrl,
        maskedApiKey: maskSecret(i.apiKey || ""),
        targetCollectionId: i.targetCollectionId,
        status: i.status,
        autoPublishApproved: i.autoPublishApproved,
        createdAt: i.createdAt,
      })),
    });
  } catch (err) {
    console.error("[CMS] Failed to list integrations:", err);
    return NextResponse.json({
      success: true,
      integrations: [],
    });
  }
}
