// Site-wide constants. External services are owned by separate repos
// (see README): the community forum and its authentication live there.
export const SITE = {
  name: "CoolGuide",
  // Set NEXT_PUBLIC_SITE_URL=https://electronics.cool-guide.com when this site moves.
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://cool-guide.com").replace(/\/$/, ""),
  tagline: "Electronics that fit you",
  description:
    "Discover, compare and choose electronics that fit your budget, priorities and real-world needs. Guided recommendations, side-by-side comparison and practical buying guides.",
  contactEmail: "siddhantjainmvm@gmail.com",
};

// The main CoolGuide site. Links to it appear once this is set.
export const MAIN_SITE = process.env.NEXT_PUBLIC_MAIN_SITE_URL || null;

export const EXTERNAL = {
  forum: "https://forums.cool-guide.com/",
  login: "https://forums.cool-guide.com/authenticate/login",
};

// Forum backend (repo forums-backend): public posts, comments and username checks.
export const FORUM_API = (process.env.NEXT_PUBLIC_FORUM_API || "https://forums.20.219.12.237.nip.io").replace(/\/$/, "");

export const API_BASE = "https://recommender.20.219.12.237.nip.io";

export const NAV_LINKS = [
  { label: "Discover", href: "/glider", match: ["/glider", "/category"] },
  { label: "Compare", href: "/compare", match: ["/compare"] },
  { label: "Best value", href: "/best-value", match: ["/best-value"] },
  { label: "Guides", href: "/buying-guide", match: ["/buying-guide"] },
  { label: "Community", href: EXTERNAL.forum, external: true },
];
