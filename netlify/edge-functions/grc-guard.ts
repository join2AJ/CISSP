// Keeps the Learn GRC course private. The browser sends the signed-in user's session in the lt_at
// cookie; we ask the database whether that user is privileged (an admin or a privileged learner)
// and only then hand out the file. Everyone else gets 401, even with the direct URL.
const SB = "https://llwvcdcxpiejurqtpgsw.supabase.co";
const ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxsd3ZjZGN4cGllanVycXRwZ3N3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQzODczODUsImV4cCI6MjEwOTk2MzM4NX0.kzRybwys2ww4dSxF-WfIzP7AeQbJBxQqo23vSahh5AE"; // public key, same one the site ships in config.js
const seen = new Map<string, { ok: boolean; until: number }>();

async function allowed(token: string): Promise<boolean> {
  const hit = seen.get(token), now = Date.now();
  if (hit && hit.until > now) return hit.ok;
  let ok = false;
  try {
    const r = await fetch(SB + "/rest/v1/rpc/is_privileged", {
      method: "POST", body: "{}",
      headers: { apikey: ANON, Authorization: "Bearer " + token, "Content-Type": "application/json" },
    });
    ok = r.ok && (await r.json()) === true;
  } catch (_e) { ok = false; }
  if (seen.size > 500) seen.clear();
  seen.set(token, { ok, until: now + (ok ? 5 : 1) * 60_000 });
  return ok;
}

export default async (request: Request, context: any) => {
  const m = (request.headers.get("cookie") || "").match(/(?:^|;\s*)lt_at=([A-Za-z0-9._-]{20,4096})/);
  if (!m || !(await allowed(m[1]))) {
    return new Response("Sign in with an account that has Learn GRC access.", {
      status: 401, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
    });
  }
  const res = await context.next();
  const h = new Headers(res.headers);
  h.set("cache-control", "private, no-store");
  return new Response(res.body, { status: res.status, headers: h });
};

export const config = { path: ["/assets/js/grc-*", "/assets/grc/*", "/grc.html"] };
