import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { CampaignApiError, campaignRequest } from "@/lib/campaign-api";

export async function PATCH(request: Request, { params }: { params: Promise<{ name: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { name: currentName } = await params;
  const body = await request.json().catch(() => null);
  const name = body?.name;
  const iswingcommittee = body?.iswingcommittee;
  const quota = body?.quota;
  if (!currentName?.trim() || currentName.length > 80 || typeof name !== "string" || !name.trim() || name.trim().length > 80 || typeof iswingcommittee !== "boolean") {
    return NextResponse.json({ error: "Enter a valid unit name and wing committee option" }, { status: 400 });
  }
  if (quota !== null && (!Number.isSafeInteger(quota) || quota <= 0)) {
    return NextResponse.json({ error: "quota must be a positive whole number or null" }, { status: 400 });
  }
  try {
    const response = await campaignRequest(`/units/${encodeURIComponent(currentName)}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: name.trim(), iswingcommittee, quota }),
    }, true);
    return NextResponse.json(await response.json());
  } catch (error) {
    if (error instanceof CampaignApiError && error.status === 404) {
      return NextResponse.json({ error: "Unit not found" }, { status: 404 });
    }
    if (error instanceof CampaignApiError && error.status === 409) {
      return NextResponse.json({ error: "Unit already exists or changed while editing" }, { status: 409 });
    }
    return NextResponse.json({ error: "Campaign API unavailable" }, { status: 502 });
  }
}
