// Sign in with a username instead of an email.
// The username is turned into an email here, on the server, and the password is checked here too.
// Only a session is sent back: the email is never revealed, and an unknown username and a wrong
// password give the same answer, so this can't be used to find out who has an account.
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const FAIL = "Invalid login credentials";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  const started = Date.now();
  // answer in roughly constant time, so timing doesn't reveal whether the username exists
  const slow = async (r: Response) => { const wait = 700 - (Date.now() - started); if (wait > 0) await new Promise(ok => setTimeout(ok, wait)); return r; };
  try {
    const b = await req.json().catch(() => ({}));
    const username = typeof b?.username === "string" ? b.username.trim().toLowerCase().slice(0, 64) : "";
    const password = typeof b?.password === "string" ? b.password.slice(0, 200) : "";
    if (!/^[a-z0-9_.-]{3,32}$/.test(username) || !password) return slow(json({ error: FAIL }, 400));

    const url = Deno.env.get("SUPABASE_URL")!;
    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: prof } = await admin.from("profiles").select("email").eq("username", username).maybeSingle();
    if (!prof?.email) return slow(json({ error: FAIL }, 400));

    const pub = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await pub.auth.signInWithPassword({ email: prof.email, password });
    if (error || !data?.session) {
      // keep Supabase's own message for unconfirmed emails; everything else is the generic one
      const msg = error && /confirm/i.test(error.message) ? "Email not confirmed" : FAIL;
      return slow(json({ error: msg }, 400));
    }
    return slow(json({ access_token: data.session.access_token, refresh_token: data.session.refresh_token }));
  } catch (_e) {
    return slow(json({ error: FAIL }, 400));
  }
});
