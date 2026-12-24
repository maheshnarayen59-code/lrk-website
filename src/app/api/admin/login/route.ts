import { checkCredentials, endSession, isLoginConfigured, startSession } from "@/lib/admin-auth";

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

// Per server instance only; slows password guessing but is not a full rate limiter.
const failures = new Map<string, { count: number; resetAt: number }>();

export async function POST(request: Request) {
  if (!isLoginConfigured()) {
    return Response.json(
      { error: "Sign-in is not set up yet. Add ADMIN_EMAIL and ADMIN_PASSWORD in the hosting settings." },
      { status: 503 },
    );
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const entry = failures.get(ip);
  if (entry && entry.resetAt > Date.now() && entry.count >= MAX_ATTEMPTS) {
    return Response.json(
      { error: "Too many attempts. Wait 15 minutes and try again." },
      { status: 429 },
    );
  }

  const body = (await request.json().catch(() => null)) as {
    email?: unknown;
    password?: unknown;
  } | null;
  const email = typeof body?.email === "string" ? body.email : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!checkCredentials(email, password)) {
    const active = entry && entry.resetAt > Date.now();
    failures.set(ip, {
      count: active ? entry.count + 1 : 1,
      resetAt: active ? entry.resetAt : Date.now() + WINDOW_MS,
    });
    await new Promise((resolve) => setTimeout(resolve, 800));
    return Response.json({ error: "Wrong email or password." }, { status: 401 });
  }

  failures.delete(ip);
  await startSession();
  return Response.json({ ok: true });
}

export async function DELETE() {
  await endSession();
  return Response.json({ ok: true });
}
