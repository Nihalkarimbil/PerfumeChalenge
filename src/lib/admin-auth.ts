import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "attar_admin";
const lifetimeSeconds = 12 * 60 * 60;

function secret() {
  return process.env.ADMIN_API_KEY || "";
}

function signature(payload: string) {
  return createHmac("sha256", secret()).update(`session:v1:${payload}`).digest("hex");
}

export function validPassword(password: string) {
  const expected = Buffer.from(secret());
  const supplied = Buffer.from(password);
  return expected.length > 0 && expected.length === supplied.length && timingSafeEqual(expected, supplied);
}

export async function createSession() {
  const payload = `${Date.now()}.${randomUUID()}`;
  (await cookies()).set(cookieName, `${payload}.${signature(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: lifetimeSeconds,
  });
}

export async function clearSession() {
  (await cookies()).delete(cookieName);
}

export async function isAdmin() {
  if (!secret()) return false;
  const value = (await cookies()).get(cookieName)?.value || "";
  const parts = value.split(".");
  if (parts.length !== 3) return false;
  const [time, nonce, suppliedSignature] = parts;
  const issuedAt = Number(time);
  if (!Number.isSafeInteger(issuedAt) || issuedAt > Date.now() || Date.now() - issuedAt > lifetimeSeconds * 1000) return false;
  if (!/^[0-9a-f-]{36}$/.test(nonce) || !/^[0-9a-f]{64}$/.test(suppliedSignature)) return false;
  const expected = Buffer.from(signature(`${time}.${nonce}`), "hex");
  return timingSafeEqual(expected, Buffer.from(suppliedSignature, "hex"));
}
