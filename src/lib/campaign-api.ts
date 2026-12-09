export type Stats = { acceptedCount: number; topUnits: { name: string; count: number }[]; lastUpdatedAt: string | null };
export type Supporter = { id: string; unit: string; createdAt: string };
export type Unit = { name: string; count: number; adjustableCount: number; iswingcommittee: boolean; quota: number | null };
export type PublicUnit = Pick<Unit, "name" | "count" | "iswingcommittee">;

export class CampaignApiError extends Error {
  constructor(public status: number) {
    super(`Campaign API returned ${status}`);
  }
}

export async function campaignRequest(path: string, options: RequestInit = {}, admin = false) {
  const configuredUrl = process.env.BACKEND_URL?.trim();
  if (!configuredUrl) throw new Error("BACKEND_URL is not configured");
  const baseUrl = configuredUrl.replace(/\/+$/, "");
  const url = new URL(`${baseUrl}/api/campaign${path}`);
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("BACKEND_URL must be an HTTP URL");
  }
  const headers = new Headers(options.headers);
  if (admin) {
    if (!process.env.ADMIN_API_KEY) throw new Error("ADMIN_API_KEY is not configured in the frontend");
    headers.set("x-api-key", process.env.ADMIN_API_KEY);
  }
  const response = await fetch(url, {
    ...options,
    headers,
    cache: "no-store",
  });
  if (!response.ok) throw new CampaignApiError(response.status);
  return response;
}
