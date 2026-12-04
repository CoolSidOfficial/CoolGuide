// Single source of truth for product categories.
// `slug` is the recommender API / Glider route id (/category/[slug]) and must not
// change: it is what the backend accepts. `guide` is the buying-guide route id.
export const CATEGORIES = [
  {
    slug: "laptop",
    plural: "laptops",
    label: "Laptops",
    singular: "laptop",
    icon: "laptop",
    guide: "laptop",
    blurb: "Study, work, gaming and creative machines",
  },
  {
    slug: "earphones",
    plural: "headphones and earphones",
    label: "Headphones & Earphones",
    shortLabel: "Headphones",
    singular: "pair of earphones",
    icon: "headphones",
    guide: "earphones",
    blurb: "Wired, neckband and true wireless",
  },
  {
    slug: "tv-(television)",
    plural: "TVs",
    label: "TVs",
    singular: "TV",
    icon: "tv",
    guide: "tv",
    blurb: "From bedroom screens to living-room 4K",
  },
  {
    slug: "air-purifier",
    plural: "air purifiers",
    label: "Air Purifiers",
    singular: "air purifier",
    icon: "wind",
    guide: "air-purifier",
    blurb: "Matched to room size and air-quality concerns",
  },
  {
    slug: "air-conditioner",
    plural: "ACs",
    label: "Air Conditioners",
    shortLabel: "ACs",
    singular: "air conditioner",
    icon: "snowflake",
    guide: "ac",
    blurb: "Window, split and inverter ACs",
  },
  {
    slug: "fridge",
    plural: "fridges",
    label: "Refrigerators",
    shortLabel: "Fridges",
    singular: "fridge",
    icon: "refrigerator",
    guide: "fridge",
    blurb: "Sized for your household and kitchen",
  },
  {
    slug: "drones",
    plural: "drones",
    label: "Drones",
    singular: "drone",
    icon: "plane",
    guide: "drones",
    blurb: "Recreational to photography rigs",
  },
  {
    slug: "printer",
    plural: "printers",
    label: "Printers",
    singular: "printer",
    icon: "printer",
    guide: "printers",
    blurb: "Home, office and photo printing",
  },
  {
    slug: "powerbanks",
    plural: "power banks",
    label: "Power Banks",
    singular: "power bank",
    icon: "battery",
    guide: "powerbanks",
    blurb: "Capacity, ports and fast charging",
  },
];

const bySlug = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c]));
const byGuide = Object.fromEntries(CATEGORIES.map((c) => [c.guide, c]));

export function getCategory(slug) {
  if (!slug) return null;
  let key = slug;
  try {
    key = decodeURIComponent(slug);
  } catch {
    /* malformed escape: fall back to the raw value */
  }
  return bySlug[key] ?? null;
}

export function getCategoryByGuide(guideSlug) {
  return byGuide[guideSlug] ?? null;
}

export function shortLabel(category) {
  return category?.shortLabel ?? category?.label ?? "";
}

export function gliderHref(category) {
  return `/category/${encodeURIComponent(category.slug)}`;
}
