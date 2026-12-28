// Passes website activity on to the admin panel. The key stays on the server.
// Without ADMIN_LOG_URL and ACTIVITY_LOG_KEY this quietly does nothing.
import { fromOurPages, rateLimit } from "@/lib/server/guard";

const FIELDS = [
  "type", "visit", "path", "title", "referrer", "campaign", "category", "product", "shop", "outcome", "question", "answer", "step",
  "answers", "results", "ms", "seconds", "scroll", "language", "timezone", "screen", "message", "stack",
];
const tooMany = rateLimit(120, 60 * 1000);

const first = (ua, pairs) => pairs.find(([re]) => re.test(ua))?.[1];
function describe(ua) {
  return {
    browser: first(ua, [[/edg/i, "Edge"], [/opr|opera/i, "Opera"], [/samsungbrowser/i, "Samsung Internet"], [/firefox|fxios/i, "Firefox"], [/chrome|crios/i, "Chrome"], [/safari/i, "Safari"]]),
    os: first(ua, [[/android/i, "Android"], [/iphone|ipad/i, "iOS"], [/windows/i, "Windows"], [/mac os/i, "macOS"], [/linux/i, "Linux"]]),
    device: /mobile|android|iphone|ipad/i.test(ua) ? "phone" : "computer",
    userAgent: ua.slice(0, 300),
  };
}
function decode(value) {
  try {
    return value ? decodeURIComponent(value) : undefined;
  } catch {
    return undefined;
  }
}

const done = () => new Response(null, { status: 204 });

export async function POST(request) {
  const url = process.env.ADMIN_LOG_URL;
  const key = process.env.ACTIVITY_LOG_KEY;
  if (!url || !key) return done();
  if (!fromOurPages(request)) return new Response(null, { status: 403 });
  if (tooMany(request)) return new Response(null, { status: 429 });

  const raw = await request.text();
  if (raw.length > 10000) return new Response(null, { status: 413 });
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return new Response(null, { status: 400 });
  }
  const event = Object.fromEntries(FIELDS.filter((f) => body?.[f] !== undefined).map((f) => [f, body[f]]));
  event.site = "electronics";
  // Only for the "new visitor" email. The admin panel never puts it in the log.
  if (event.type === "page") event.ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || undefined;
  event.country = request.headers.get("x-vercel-ip-country") || undefined;
  event.region = request.headers.get("x-vercel-ip-country-region") || undefined;
  event.city = decode(request.headers.get("x-vercel-ip-city"));
  Object.assign(event, describe(request.headers.get("user-agent") || ""));

  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "x-activity-key": key }, body: JSON.stringify(event), signal: AbortSignal.timeout(4000) });
    if (!res.ok) console.error("Activity log rejected:", res.status);
  } catch (err) {
    console.error("Activity log unreachable:", err?.name);
  }
  return done(); // logging must never affect the visitor
}
