import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { campaignRequest } from "@/lib/campaign-api";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const response = await campaignRequest("/supporters", {}, true);
    return NextResponse.json(await response.json(), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Campaign API unavailable" }, { status: 502 });
  }
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const unit = body?.unit;
  if (typeof unit !== "string" || !unit.trim() || unit.trim().length > 80) {
    return NextResponse.json({ error: "Enter a unit name of 1 to 80 characters" }, { status: 400 });
  }
  try {
    const response = await campaignRequest("/supporters", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ unit: unit.trim() }),
    }, true);
    return NextResponse.json(await response.json(), { status: 201 });
  } catch {
    return NextResponse.json({ error: "Campaign API unavailable" }, { status: 502 });
  }
}
