export type Stats = { acceptedCount: number; topUnits: { name: string; count: number }[] };
export type Supporter = { id: string; unit: string; createdAt: string };
export type Unit = { name: string; count: number; adjustableCount: number };
export type PublicUnit = Pick<Unit, "name" | "count">;

export class CampaignApiError extends Error {
  constructor(public status: number) {
    super(`Campaign API returned ${status}`);
  }
}

const baseUrl = process.env.BACKEND_URL || "http://localhost:4000";

export async function campaignRequest(path: string, options: RequestInit = {}, admin = false) {
  const headers = new Headers(options.headers);
  if (admin) {
    if (!process.env.ADMIN_API_KEY) throw new Error("ADMIN_API_KEY is not configured in the frontend");
    headers.set("x-api-key", process.env.ADMIN_API_KEY);
  }
  const response = await fetch(`${baseUrl}/api/campaign${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });
  if (!response.ok) throw new CampaignApiError(response.status);
  return response;
}
