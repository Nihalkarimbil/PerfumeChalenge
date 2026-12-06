import { NextResponse } from "next/server";
import { campaignRequest } from "@/lib/campaign-api";

export async function GET() {
  try {
    const response = await campaignRequest("/stats");
    return NextResponse.json(await response.json(), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Campaign API unavailable" }, { status: 503 });
  }
}
