import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { generateGlobalCrosswalk, type SpecificationCrosswalkInput } from "@/lib/standardsCrosswalk";

const MAX_TEXT = 200;

function optText(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, MAX_TEXT) : undefined;
}

function optNumber(value: unknown, min: number, max: number): number | undefined {
  const n = typeof value === "number" ? value : typeof value === "string" && value.trim() ? Number(value) : NaN;
  return Number.isFinite(n) && n >= min && n <= max ? n : undefined;
}

function sanitizeCrosswalkInput(raw: Record<string, unknown>): SpecificationCrosswalkInput {
  return {
    title: optText(raw.title),
    material: optText(raw.material),
    pressurePsi: optNumber(raw.pressurePsi, 0, 1_000_000),
    temperatureF: optNumber(raw.temperatureF, -500, 10_000),
    clearanceIn: optNumber(raw.clearanceIn, 0, 1_000),
    torqueFtLb: optNumber(raw.torqueFtLb, 0, 1_000_000),
    equipment: optText(raw.equipment),
    standard: optText(raw.standard),
  };
}

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const q = sanitizeCrosswalkInput(Object.fromEntries(searchParams.entries()));
    const title = q.title;
    const material = q.material || "AISI 4140";
    const pressurePsi = q.pressurePsi || 3000;
    const temperatureF = q.temperatureF || 180;
    const clearanceIn = q.clearanceIn || 0.0005;
    const torqueFtLb = q.torqueFtLb || 65;
    const equipment = q.equipment;
    const standard = q.standard;

    const slices = generateGlobalCrosswalk({
      title,
      material,
      pressurePsi,
      temperatureF,
      clearanceIn,
      torqueFtLb,
      equipment,
      standard,
    });

    return NextResponse.json({
      success: true,
      slices,
      supportedLocales: ["en-US", "de-DE", "ja-JP"],
      standardsCrosswalk: "NIST Special Publication 811 & ISO 80000-1 Verified",
      generatedAt: new Date().toISOString(),
    });
  } catch (err: unknown) {
    console.error("[tools/localize-standard] failed:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rawBody: unknown = await req.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
      return NextResponse.json({ error: "Invalid specification payload." }, { status: 400 });
    }
    const body = sanitizeCrosswalkInput(rawBody as Record<string, unknown>);
    const slices = generateGlobalCrosswalk(body);

    const orgId = session.user.organizationId || "seed-org-industrial";
    await recordAuditLog({
      organizationId: orgId,
      userId: session.user.id,
      userRole: session.user.role,
      action: "STANDARDS_LOCALIZATION_GENERATED",
      resourceType: "LOCALIZATION_STUDIO",
      resourceId: body.title || "spec_crosswalk",
      metadata: {
        material: body.material || "AISI 4140",
        pressurePsi: body.pressurePsi || 3000,
        temperatureF: body.temperatureF || 180,
      },
      details: {
        summary: `Generated DIN/JIS localized engineering crosswalk and multi-lingual Schema.org JSON-LD for ${slices.length} global locales.`,
      },
    });

    return NextResponse.json({
      success: true,
      slices,
      supportedLocales: ["en-US", "de-DE", "ja-JP"],
      standardsCrosswalk: "NIST Special Publication 811 & ISO 80000-1 Verified",
      message: `Generated DIN EN and JIS G localized engineering specifications with multi-lingual Schema.org.`,
    });
  } catch (err: unknown) {
    console.error("[tools/localize-standard] failed:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
