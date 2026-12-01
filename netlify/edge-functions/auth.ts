import type { Config, Context } from "@netlify/edge-functions";

// HTTP Basic Auth gate for internal use. Credentials come from env vars
// SITE_USER (default "cinext") and SITE_PASSWORD (required; fail closed if missing).
const unauthorized = () =>
  new Response("Hozzáférés megtagadva.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Cinext TIG", charset="UTF-8"' },
  });

function safeEqual(a: string, b: string): boolean {
  const ea = new TextEncoder().encode(a);
  const eb = new TextEncoder().encode(b);
  let diff = ea.length ^ eb.length;
  for (let i = 0; i < Math.max(ea.length, eb.length); i++) diff |= (ea[i] ?? 0) ^ (eb[i] ?? 0);
  return diff === 0;
}

export default async (request: Request, _context: Context) => {
  const user = Netlify.env.get("SITE_USER") || "cinext";
  const pass = Netlify.env.get("SITE_PASSWORD");
  if (!pass) return new Response("Az oldal nincs konfigurálva.", { status: 503 });

  const header = request.headers.get("authorization") ?? "";
  if (!header.startsWith("Basic ")) return unauthorized();
  let decoded = "";
  try {
    decoded = new TextDecoder().decode(Uint8Array.from(atob(header.slice(6)), (c) => c.charCodeAt(0)));
  } catch {
    return unauthorized();
  }
  const sep = decoded.indexOf(":");
  if (sep < 0) return unauthorized();
  const ok = safeEqual(decoded.slice(0, sep), user) && safeEqual(decoded.slice(sep + 1), pass);
  if (!ok) return unauthorized();
  // authorized: continue to the static file
};

export const config: Config = { path: "/*" };
