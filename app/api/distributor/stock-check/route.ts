import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { queryDistributorStock, enrichProductSchemaWithDistributorOffers } from "@/lib/distributorStockEngine";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const partNumber = searchParams.get("partNumber");

    if (!partNumber || partNumber.length > 100) {
      return NextResponse.json({ error: "partNumber query parameter is required." }, { status: 400 });
    }

    const offers = queryDistributorStock(partNumber);
    return NextResponse.json({ success: true, partNumber, offers });
  } catch (err: unknown) {
    console.error("[api/distributor/stock-check] Request failed:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const { baseSchema, partNumber } = (body || {}) as { baseSchema?: unknown; partNumber?: unknown };

    if (
      !baseSchema || typeof baseSchema !== "object" || Array.isArray(baseSchema) ||
      (typeof partNumber !== "string" && typeof partNumber !== "number") ||
      !String(partNumber) || String(partNumber).length > 100
    ) {
      return NextResponse.json({ error: "baseSchema object and partNumber are required." }, { status: 400 });
    }

    const offers = queryDistributorStock(String(partNumber));
    const enrichedSchema = enrichProductSchemaWithDistributorOffers(baseSchema as Record<string, unknown>, offers);

    return NextResponse.json({ success: true, enrichedSchema, offersCount: offers.length });
  } catch (err: unknown) {
    console.error("[api/distributor/stock-check] Request failed:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
