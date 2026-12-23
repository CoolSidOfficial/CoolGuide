// Delivers contact messages to the admin inbox. Uses the same two settings as the
// activity log. Only reports success once the admin panel has saved the message.
import { fromOurPages, rateLimit } from "@/lib/server/guard";

const tooMany = rateLimit(5, 10 * 60 * 1000);
const LIMITS = { name: 180, email: 254, message: 10000 };
const reply = (status, error) => Response.json(error ? { error } : { ok: status === 200 }, { status });

export async function POST(request) {
  if (!fromOurPages(request)) return reply(403, "This form can only be used on our website.");
  if (tooMany(request)) return reply(429, "You've sent several messages already. Please wait a few minutes.");

  const raw = await request.text();
  if (raw.length > 50000) return reply(413, "That message is too long.");
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return reply(400, "Something was wrong with that message.");
  }
  if (body?.website) return reply(200); // hidden field that only bots fill in

  const message = {};
  for (const [field, max] of Object.entries(LIMITS)) {
    const value = typeof body?.[field] === "string" ? body[field].trim() : "";
    if (!value) return reply(400, "Please fill in your name, email and message.");
    if (value.length > max) return reply(400, `Your ${field} is too long.`);
    message[field] = value;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(message.email)) return reply(400, "Please check your email address.");

  const { ADMIN_LOG_URL, ACTIVITY_LOG_KEY } = process.env;
  if (!ADMIN_LOG_URL || !ACTIVITY_LOG_KEY) {
    console.error("Contact form: ADMIN_LOG_URL and ACTIVITY_LOG_KEY are not set");
    return reply(503);
  }
  try {
    const res = await fetch(new URL("/api/contact", ADMIN_LOG_URL), {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-activity-key": ACTIVITY_LOG_KEY },
      body: JSON.stringify(message),
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) return reply(200);
    console.error("Contact form: admin replied", res.status);
  } catch (err) {
    console.error("Contact form: admin unreachable", err?.name);
  }
  return reply(502);
}
