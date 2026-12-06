import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getWhiteLabelConfig } from "@/lib/whiteLabelEngine";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Scope to the caller's tenant; only fall back to the demo config when the org has none.
  const config = getWhiteLabelConfig(session.user.organizationId) ?? getWhiteLabelConfig("org_demo");
  return NextResponse.json({
    success: true,
    domains: config ? [config.customDomain] : [],
  });
}
