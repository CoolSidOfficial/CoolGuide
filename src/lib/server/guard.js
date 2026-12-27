// Shared checks for this site's own API routes.

/** True when the request comes from one of our pages. Older browsers don't send Sec-Fetch-Site, so fall back to Origin. */
export function fromOurPages(request) {
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  return (request.headers.get("origin") || "").replace(/^https?:\/\//, "") === request.headers.get("host");
}

const addressOf = (request) => request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";

/** Returns a check that is true once an address (or whatever `keyOf` picks) passes `max` requests in the window. In memory only, never stored. */
export function rateLimit(max, windowMs, keyOf = addressOf) {
  const hits = new Map(); // address → [count, window]
  return (request) => {
    const address = keyOf(request);
    const now = Math.floor(Date.now() / windowMs);
    if (hits.size > 5000) hits.clear();
    const [count, at] = hits.get(address) ?? [0, now];
    const next = at === now ? count + 1 : 1;
    hits.set(address, [next, now]);
    return next > max;
  };
}
