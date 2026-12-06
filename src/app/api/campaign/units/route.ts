import { NextResponse } from "next/server";
import { campaignRequest } from "@/lib/campaign-api";

export async function GET() {
  try {
    const response = await campaignRequest("/units", {}, true);
    const data = await response.json() as { units: { name: string; count: number }[] };
    return NextResponse.json({
      units: data.units.map(({ name, count }) => ({ name, count })),
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Unit list unavailable" }, { status: 503 });
  }
}
