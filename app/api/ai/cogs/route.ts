import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getCogsSummaryForOrg } from "@/lib/aiRouter";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const orgId = session.user.organizationId || "seed-org-industrial";
    const summary = getCogsSummaryForOrg(orgId);

    return NextResponse.json({
      success: true,
      summary,
    });
  } catch (err: unknown) {
    console.error("[API Error] app/api/ai/cogs/route.ts:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
