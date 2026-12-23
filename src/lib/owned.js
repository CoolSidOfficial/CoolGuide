// Warranty dates for things people own. Dates are plain "YYYY-MM-DD" strings
// read as local days, so a time zone can't shift them by one.
const DAY = 86400000;

export const WARRANTIES = [[0, "None, or not sure"], [6, "6 months"], [12, "1 year"], [24, "2 years"], [36, "3 years"], [60, "5 years"], [120, "10 years"]];

export function warrantyEnd(bought, months) {
  if (!bought || !months) return null;
  const [y, m, d] = bought.split("-").map(Number);
  const lastDay = new Date(y, m - 1 + months + 1, 0).getDate(); // 31 Aug + 6 months → 28 Feb
  return new Date(y, m - 1 + months, Math.min(d, lastDay));
}

/** { state: "none" | "ended" | "soon" | "ok", text } */
export function warrantyStatus({ bought, months }, now = new Date()) {
  const end = warrantyEnd(bought, months);
  if (!end) return { state: "none", text: "No warranty added" };
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((end - today) / DAY);
  if (days < 0) return { state: "ended", text: "Warranty has ended" };
  if (days === 0) return { state: "soon", text: "Warranty ends today" };
  if (days <= 60) return { state: "soon", text: `Warranty ends in ${days} ${days === 1 ? "day" : "days"}` };
  const left = Math.round(days / 30.44);
  if (left < 24) return { state: "ok", text: `About ${left} months of warranty left` };
  return { state: "ok", text: `About ${Math.round(left / 12)} years of warranty left` };
}
