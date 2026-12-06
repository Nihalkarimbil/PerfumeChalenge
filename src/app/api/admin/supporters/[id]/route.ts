import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { campaignRequest } from "@/lib/campaign-api";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  if (!/^[0-9a-f]{24}$/i.test(id)) return NextResponse.json({ error: "Invalid supporter ID" }, { status: 400 });
  try {
    await campaignRequest(`/supporters/${id}`, { method: "DELETE" }, true);
    return new NextResponse(null, { status: 204 });
  } catch {
    return NextResponse.json({ error: "Campaign API unavailable" }, { status: 502 });
  }
}
