import { getCategoryByGuide } from "./categories";

// Buying-guide metadata. Body content lives in
// src/app/buying-guide/[category]/posts/<file>.mdx
export const GUIDES = [
  {
    slug: "laptop",
    file: "laptop",
    title: "How to buy a laptop in 2026",
    summary:
      "Work out what you will actually use it for, then match processor, memory, display and battery to that — without paying for power you won't use.",
    image: "/buying-guide/laptop.png",
  },
  {
    slug: "earphones",
    file: "earphones",
    title: "How to buy earphones in 2026",
    summary:
      "Wired, neckband or true wireless; noise cancellation, codecs, fit and battery life — the factors that change how earphones feel day to day.",
    image: "/buying-guide/Earphones.png",
  },
  {
    slug: "tv",
    file: "tv",
    title: "How to buy a TV in 2026",
    summary:
      "Screen size for your room, panel technology, HDR, refresh rate and smart platform — what matters for movies, sport and gaming.",
    image: "/buying-guide/tv.png",
  },
  {
    slug: "air-purifier",
    file: "air-purifier",
    title: "How to buy an air purifier in 2026",
    summary:
      "Room size, CADR, true HEPA and carbon filters, sensors and running costs — how to pick a purifier that actually cleans your air.",
    image: "/buying-guide/Air-Purifier.png",
  },
  {
    slug: "ac",
    file: "ac",
    title: "How to buy an air conditioner in 2026",
    summary:
      "AC type, tonnage for your room, energy rating, inverter technology and installation — the decisions that drive comfort and power bills.",
    image: "/buying-guide/ac.png",
  },
  {
    slug: "fridge",
    file: "fridge",
    title: "How to buy a fridge in 2026",
    summary:
      "Door configuration, capacity for your household, cooling technology and efficiency — what to check before committing to a decade-long purchase.",
    image: "/buying-guide/fridge.png",
  },
  {
    slug: "drones",
    file: "drones",
    title: "How to buy a drone in 2026",
    summary:
      "Camera quality, flight time, range, stability and local regulations — choosing a drone for what you actually want to fly.",
    image: "/buying-guide/drones.png",
  },
  {
    slug: "printers",
    aliases: ["printer"],
    file: "printers",
    title: "How to buy a printer in 2026",
    summary:
      "Inkjet versus laser, running costs per page, all-in-one features and connectivity — avoiding the cheap-printer, expensive-ink trap.",
    image: "/buying-guide/printers.png",
  },
  {
    slug: "powerbanks",
    file: "powerbanks",
    title: "How to buy a power bank in 2026",
    summary:
      "Real-world capacity, output wattage, ports and fast-charging standards — what to match to the devices you carry.",
    image: "/buying-guide/powerbanks.png",
  },
].map((g) => ({ ...g, category: getCategoryByGuide(g.slug) }));

export function getGuide(slug) {
  const s = String(slug || "").toLowerCase();
  return GUIDES.find((g) => g.slug === s || g.aliases?.includes(s)) ?? null;
}
