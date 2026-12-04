// Site-wide constants. External services are owned by separate repos
// (see README): the community forum and its authentication live there.
export const SITE = {
  name: "CoolGuide",
  url: "https://coolguide.live",
  tagline: "Personal electronics buying intelligence",
  description:
    "Discover, compare and choose electronics that fit your budget, priorities and real-world needs. Guided recommendations, side-by-side comparison and practical buying guides.",
  contactEmail: "siddhantjainmvm@gmail.com",
};

export const EXTERNAL = {
  forum: "https://forums-self.vercel.app/",
  login: "https://forums-self.vercel.app/authenticate/login",
};

export const API_BASE = "https://recommender.20.219.12.237.nip.io";

export const NAV_LINKS = [
  { label: "Discover", href: "/glider", match: ["/glider", "/category"] },
  { label: "Compare", href: "/compare", match: ["/compare"] },
  { label: "Guides", href: "/buying-guide", match: ["/buying-guide"] },
  { label: "Community", href: EXTERNAL.forum, external: true },
];
