import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { queryDistributorStock } from "@/lib/distributorStockEngine";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const sampleStock = queryDistributorStock("OEM-5000-SV");
  return NextResponse.json({
    success: true,
    sampleStock,
  });
}
