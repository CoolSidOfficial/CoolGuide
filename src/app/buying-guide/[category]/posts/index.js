// Explicit loaders so the bundler can statically include every guide.
// Add a line here (and an entry in src/lib/guides.js) when adding a guide.
export const POSTS = {
  ac: () => import("./ac.mdx"),
  "air-purifier": () => import("./air-purifier.mdx"),
  drones: () => import("./drones.mdx"),
  earphones: () => import("./earphones.mdx"),
  fridge: () => import("./fridge.mdx"),
  laptop: () => import("./laptop.mdx"),
  powerbanks: () => import("./powerbanks.mdx"),
  printers: () => import("./printers.mdx"),
  tv: () => import("./tv.mdx"),
};
