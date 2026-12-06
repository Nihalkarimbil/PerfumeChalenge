import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { CampaignApiError, campaignRequest } from "@/lib/campaign-api";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const response = await campaignRequest("/units", {}, true);
    return NextResponse.json(await response.json(), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Campaign API unavailable" }, { status: 502 });
  }
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const name = body?.name;
  if (typeof name !== "string" || !name.trim() || name.trim().length > 80) {
    return NextResponse.json({ error: "Enter a unit name of 1 to 80 characters" }, { status: 400 });
  }
  try {
    const response = await campaignRequest("/units", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: name.trim() }),
    }, true);
    return NextResponse.json(await response.json(), { status: 201 });
  } catch (error) {
    if (error instanceof CampaignApiError && error.status === 409) {
      return NextResponse.json({ error: "Unit already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: "Campaign API unavailable" }, { status: 502 });
  }
}
