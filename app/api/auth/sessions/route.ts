import { NextResponse } from "next/server";
import { getSessionUser, listSessions } from "@/lib/auth";
import { db } from "@/lib/db";
import { errorResponse } from "@/lib/http";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return errorResponse("Sign in to view your devices.", 401);
  return NextResponse.json({ sessions: await listSessions(user.id) });
}

/** Signs out every device except the one making the request. */
export async function DELETE() {
  const user = await getSessionUser();
  if (!user) return errorResponse("Sign in to manage your devices.", 401);
  const others = (await listSessions(user.id)).filter((s) => !s.current);
  for (const session of others) {
    await db.session.delete({ where: { id: session.id } });
  }
  return NextResponse.json({ signedOut: others.length });
}
