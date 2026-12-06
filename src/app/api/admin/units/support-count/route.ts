import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { CampaignApiError, campaignRequest } from "@/lib/campaign-api";

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const name = body?.name;
  const count = body?.count;
  if (typeof name !== "string" || !name.trim() || name.trim().length > 80 || !Number.isSafeInteger(count) || count === 0 || Math.abs(count) > 10000) {
    return NextResponse.json({ error: "Enter a unit and a nonzero whole number up to 10000" }, { status: 400 });
  }
  try {
    const response = await campaignRequest("/units/support-count", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: name.trim(), count }),
    }, true);
    return NextResponse.json(await response.json());
  } catch (error) {
    if (error instanceof CampaignApiError && error.status === 404) {
      return NextResponse.json({ error: "Unit not found" }, { status: 404 });
    }
    if (error instanceof CampaignApiError && error.status === 409) {
      return NextResponse.json({ error: "Cannot subtract more than the manually added count" }, { status: 409 });
    }
    return NextResponse.json({ error: "Campaign API unavailable" }, { status: 502 });
  }
}
