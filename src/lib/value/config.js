// Which categories have a value ranking, and which listed features earn points.
// `best` lists values from worst to best; `weight` defaults to 1; `from` is the
// first value worth mentioning; `unless` swaps the wording (points are unchanged).
export const RANKED = {
  earphones: [
    { key: "Battery Life", best: ["<6 hours", "6-12 hours", "12+ hours"], say: "long battery life", unless: { key: "Type", is: "Wired", say: "never needs charging" } },
    { key: "Noise Cancellation", best: ["No", "Yes (ANC)"], say: "blocks out noise" },
    { key: "Water Resistance", best: ["None", "IPX4", "IPX5", "IPX7"], say: "handles sweat and rain", from: 1 },
    { key: "Warranty", best: ["6 Months", "1 Year", "2 Years"], say: "longer warranty" },
  ],
  powerbanks: [
    { key: "Capacity", best: ["<5000 mAh", "5000-10000 mAh", "10000-20000 mAh", "20000+ mAh"], say: "holds a lot of charge", from: 2 },
    { key: "Fast Charging", best: ["No", "Yes"], say: "charges fast" },
    { key: "Ports", best: ["1", "2", "3+"], say: "charges several things at once", from: 1 },
    { key: "Warranty", best: ["6 Months", "1 Year"], say: "has a 1 year warranty" },
  ],
  laptop: [
    { key: "Performance Level", best: ["Basic (Web, Docs, Videos)", "Medium (Multitasking, Office Apps)", "High (Gaming / Heavy Software)", "Professional (Video Editing, 3D Modeling)"], say: "good speed", from: 1, weight: 2 },
    { key: "Battery Life Needed", best: ["<5 hours", "5-8 hours", "8-10 hours", "10+ hours"], say: "lasts most of the day", from: 2 },
    { key: "Portability", best: ["Heavy / Desktop Replacement", "Moderate (1.5-2.5kg)", "Very Portable (<1.5kg)"], say: "light to carry" },
    { key: "Warranty", best: ["1 Year", "2 Years", "3+ Years"], say: "longer warranty", from: 1 },
  ],
};

// Why a category isn't ranked yet. Move it to RANKED once its catalogue is ready.
export const NOT_READY = {
  "tv-(television)": "We're adding exact models first.",
  drones: "We're adding exact models first.",
  printer: "We're adding exact models, and more of them.",
  fridge: "We're adding prices first.",
  "air-conditioner": "We need more exact models for a fair top 10.",
  "air-purifier": "We need more exact models for a fair top 10.",
};
