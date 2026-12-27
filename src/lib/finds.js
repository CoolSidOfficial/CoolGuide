// Free finds without an account. One find is one category: changing answers in
// it for 30 days doesn't use another, and a weak or empty result isn't counted.
// The count lives in this browser, so it is a nudge to sign in, not security.
export const FREE_FINDS = 3;
const WINDOW = 30 * 24 * 60 * 60 * 1000;

const isOpen = (finds, slug, now) => now - (finds.last?.[slug] ?? -Infinity) < WINDOW;

export function needsLogin(finds, slug, now = Date.now()) {
  return (finds.count ?? 0) >= FREE_FINDS && !isOpen(finds, slug, now);
}

export function recordFind(finds, slug, now = Date.now()) {
  if (isOpen(finds, slug, now)) return finds;
  return { count: (finds.count ?? 0) + 1, last: { ...finds.last, [slug]: now } };
}
