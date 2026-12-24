/**
 * Server-only email/password sign-in for the price editor at /priceupdate/.
 * Credentials come from environment variables and are never sent to the browser.
 */
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "lrk-admin-session";
const SESSION_SECONDS = 8 * 60 * 60;

export function isLoginConfigured(): boolean {
  return Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD);
}

function sameText(a: string, b: string): boolean {
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(a), digest(b));
}

export function checkCredentials(email: string, password: string): boolean {
  if (!isLoginConfigured()) return false;
  const emailMatches = sameText(
    email.trim().toLowerCase(),
    (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase(),
  );
  const passwordMatches = sameText(password, process.env.ADMIN_PASSWORD ?? "");
  return emailMatches && passwordMatches;
}

/** Changing the email, password or token signs out every existing session. */
function sign(value: string): string {
  const key = [
    process.env.ADMIN_EMAIL,
    process.env.ADMIN_PASSWORD,
    process.env.GITHUB_TOKEN,
  ].join("\n");
  return createHmac("sha256", key).update(value).digest("hex");
}

export async function startSession(): Promise<void> {
  const expires = String(Date.now() + SESSION_SECONDS * 1000);
  (await cookies()).set(COOKIE_NAME, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(COOKIE_NAME);
}

export async function hasSession(): Promise<boolean> {
  if (!isLoginConfigured()) return false;
  const [expires, signature] = ((await cookies()).get(COOKIE_NAME)?.value ?? "").split(".");
  if (!expires || !signature) return false;
  return sameText(signature, sign(expires)) && Number(expires) > Date.now();
}
