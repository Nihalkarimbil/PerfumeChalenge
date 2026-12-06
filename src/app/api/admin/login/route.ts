import { NextRequest, NextResponse } from "next/server";
import { createSession, validPassword } from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const password = body?.password;
  if (typeof password !== "string" || !validPassword(password)) {
    return NextResponse.json({ error: process.env.ADMIN_API_KEY ? "Invalid admin key" : "Admin login is not configured" }, { status: process.env.ADMIN_API_KEY ? 401 : 503 });
  }
  await createSession();
  return NextResponse.json({ ok: true });
}
