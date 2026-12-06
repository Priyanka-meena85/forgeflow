import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({
    success: true,
    pipeline: {
      activeDealsCount: 4,
      totalPipelineValueUsd: 1250000,
      stage: "ACTIVE",
    },
  });
}
