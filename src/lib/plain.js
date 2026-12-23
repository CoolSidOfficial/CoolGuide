// Everyday wording for Discover. People answer about themselves; each answer
// still stores the exact value the recommender schema uses, so the backend,
// saved answers and comparisons are unaffected. plain.test.mjs checks that
// every question and option here exists in the schema.
//
// Per category, in the order asked:
//   key: { q: question, why: what it changes, a: { schemaValue: label | [label, note] },
//          sets: { schemaValue: { otherKey: value } }, hide: true }
// `sets` answers a technical question from an everyday one. `hide` stops asking it.
import { parseBudget } from "./schema/catalog.js";

const WARRANTY = { q: "If it breaks, how long should it be covered?", why: "This sets the shortest warranty we look for." };
const BRAND = { q: "Is there a brand you already trust?", why: "Only pick one if it really matters to you." };
const BUDGET = { q: "What are you comfortable spending?", why: "We leave out anything well above this." };
const ROOM_WHY = "Bigger rooms need a more powerful machine.";

export const PLAIN = {
  "air-purifier": {
    "By-Concern": { q: "What bothers you most at home?", why: "Different filters are good at different things.", a: { Allergies: "Sneezing and allergies", Pet: "Pet hair and pet smells", Pollution: "Dust and smoke from outside", Smell: "Cooking and other smells", "All of the above": "A bit of everything" } },
    "By-Size": { q: "Where will you use it?", why: ROOM_WHY, a: { "Car/Portable": "In the car, or on the move", "Small Room": ["A small room", "Like a study"], "Medium Room": ["A medium room", "Like most bedrooms"], "Large Room": ["A large room", "Like a living room or hall"] } },
    "Noise-Level": { q: "Will you sleep in the same room?", why: "This decides how quiet it has to be.", a: { Silent: "Yes, it has to be quiet", Moderate: "No, some noise is fine", "No Preference": "It doesn't matter" } },
    "Machine-Size": { q: "How much space can you spare?", why: "This decides the shape.", a: { Compact: "Very little, keep it small", Tower: "A corner is free, tall is fine", "No Preference": "It doesn't matter" } },
    "Budget-Range": BUDGET, "Machine-Brand": BRAND, Warranty: WARRANTY,
  },
  "air-conditioner": {
    "Room Size": { q: "How big is the room?", why: ROOM_WHY, a: { "Small room (up to 120 sq ft)": ["Small", "Up to 120 sq ft, like a small bedroom"], "Medium room (120-180 sq ft)": ["Medium", "120 to 180 sq ft, like a main bedroom"], "Large room (180+ sq ft)": ["Large", "Over 180 sq ft, like a living room"] } },
    Type: { q: "What can you fit at home?", why: "This decides the kind of AC.", a: { Split: ["One unit inside, one outside", "Needs drilling through a wall"], Window: ["A unit in the window", "Needs a suitable window"], Portable: ["Something I can move", "Handy if you rent or can't drill"], "No Preference": "I'm not sure" } },
    "Noise-Level": { q: "Does noise wake you up?", why: "This decides how quiet it has to be.", a: { Silent: "Yes, I'm a light sleeper", Moderate: "No, I sleep through anything", "No Preference": "It doesn't matter" } },
    "Budget-Range": BUDGET, "Machine-Brand": BRAND, Warranty: WARRANTY,
  },
  fridge: {
    "Family Size": { q: "How many people eat at home?", why: "This decides how much it has to hold.", a: { "1-2 People": "Just one or two of us", "3-4 People": "Three or four", "5+ People": "Five or more" } },
    Type: { q: "Which sounds most like your kitchen?", why: "This decides the kind of fridge.", a: { "Mini Fridge": "A single room or tiny corner", "Single Door": "Small, and our needs are simple", "Double Door": "Average, and we freeze things often", "Side-by-Side": "Big, and we stock up a lot", "No Preference": "I'm not sure" } },
    "Energy Rating": { q: "A fridge is on all day. How much does the power bill matter?", why: "More stars use less electricity.", a: { "5 Star": "A lot, keep it as low as possible", "4 Star": "Quite a bit", "3 Star": "A little", "Don't care": "It doesn't matter" } },
    "Machine-Brand": BRAND, Warranty: WARRANTY,
  },
  laptop: {
    "Usage Type": {
      q: "What will you do on it most?", why: "This also tells us how powerful it should be.",
      a: { "Student / Basic Work": ["Study and everyday things", "Notes, browsing, videos"], "Office / Professional": ["Office work", "Documents, calls, many tabs"], Gaming: "Play games", "Content Creation / Video Editing": ["Make things", "Video, photos, design"], "Light Travel / Portable Use": ["Use it on the go", "Light work while travelling"] },
      sets: { "Student / Basic Work": { "Performance Level": "Basic (Web, Docs, Videos)" }, "Office / Professional": { "Performance Level": "Medium (Multitasking, Office Apps)" }, Gaming: { "Performance Level": "High (Gaming / Heavy Software)" }, "Content Creation / Video Editing": { "Performance Level": "Professional (Video Editing, 3D Modeling)" }, "Light Travel / Portable Use": { "Performance Level": "Basic (Web, Docs, Videos)" } },
    },
    "Battery Life Needed": { q: "How long are you away from a plug?", why: "This decides how long the battery must last.", a: { "<5 hours": "Hardly ever, it stays at my desk", "5-8 hours": "Part of the day", "8-10 hours": "Most of the day", "10+ hours": "All day, and I forget to charge" } },
    Portability: { q: "Will you carry it around?", why: "This decides how light it should be.", a: { "Very Portable (<1.5kg)": "Every day, so keep it light", "Moderate (1.5-2.5kg)": "Now and then", "Heavy / Desktop Replacement": "Almost never" } },
    "Screen Preference": { q: "What do you want from the screen?", why: "This decides its size and quality.", a: { 'Compact / Portable (13-14")': "Small and easy to carry", 'Standard (15")': "A normal, all-round size", 'Large / Multi-tasking (16-17")': "Big, I keep lots of things open", "High Color Accuracy / Editing": "True colours for photos and video", "No Preference": "It doesn't matter" } },
    "Budget-Range": BUDGET, "Brand Preference": BRAND, Warranty: WARRANTY,
    "Performance Level": { hide: true },
    "Storage Type": { hide: true },
  },
  "tv-(television)": {
    "Use Case": { q: "Where will it go?", why: "This decides what it should be good at.", a: { "Living Room": "The living room, for everyone", Bedroom: "A bedroom", Gaming: "Wherever I play games", "All-Purpose": "It has to do a bit of everything" } },
    "Screen Size": { q: "How far away will you sit?", why: "The further you sit, the bigger the screen should be.", a: { '32"': ["Very close", "About 1 metre"], '43"': ["Fairly close", "About 1.5 metres"], '55"': ["Across the room", "About 2 metres"], '65"+': ["Far back", "2.5 metres or more"] } },
    "Smart Features": { q: "What do you watch?", why: "This decides which apps it needs.", a: { "Smart TV": "Netflix, YouTube and similar apps", "Android TV": "Those, plus other apps I install", "Non-Smart": "Only cable, dish or a set-top box" } },
    "Display Type": { q: "Which matters most to you?", why: "This decides the kind of screen.", a: { LED: "Good value, nothing fancy", QLED: "Bright and colourful, even in daylight", OLED: "Cinema feel with the lights off", "4K UHD": "Extra sharp detail", "No Preference": "I'm not sure" } },
    "Budget-Range": BUDGET, "Machine-Brand": BRAND, Warranty: WARRANTY,
  },
  printer: {
    Type: { q: "What will you print most?", why: "This decides the kind of printer.", a: { Inkjet: "A mix, with some colour", Laser: "Lots of text pages", "All-in-One": "I also need to scan and copy", "Photo Printer": "Photos", "No Preference": "I'm not sure" } },
    "Color Printing": { q: "Do you need colour?", why: "Black-only printers are often cheaper to run.", a: { Color: "Yes", "Black & White": "No, black is enough" } },
    Connectivity: { q: "What will you print from?", why: "This decides how it connects.", a: { WiFi: "My phone or laptop, without a cable", USB: "One computer, with a cable", Ethernet: "An office network", "No Preference": "It doesn't matter" } },
    "Print Speed": { q: "How much do you print at once?", why: "This decides how fast it should be.", a: { "<10 ppm": "A page or two", "10-20 ppm": "A few pages", "20-30 ppm": "Long documents", "30+ ppm": "Big stacks, all day", "Don't care": "I can wait" } },
    "Duplex Printing": { q: "Should it print both sides by itself?", why: "It saves paper and effort.", a: { Yes: "Yes please", No: "No, I can flip the page", "Don't care": "It doesn't matter" } },
    "Budget-Range": BUDGET, "Machine-Brand": BRAND, Warranty: WARRANTY,
  },
  drones: {
    "Use Case": { q: "What do you want to do with it?", why: "This decides the kind of drone.", a: { Recreational: "Just have fun", Photography: "Take photos", Videography: "Shoot video", Industrial: "Use it for work, like surveys" } },
    "Camera Quality": { q: "Who will see what you film?", why: "This decides how good the camera must be.", a: { "No Camera": "Nobody, I won't film", "720p": "Just me", "1080p": "Friends, on social media", "4K": "Clients, or people on a big screen" } },
    "Flight Time": { q: "How long should it fly before a recharge?", why: "This decides the battery.", a: { "<10 mins": "A quick flight is fine", "10-20 mins": "Long enough to enjoy", "20+ mins": "As long as possible" } },
    Range: { q: "How far away will you fly it?", why: "Always follow your local flying rules.", a: { "<500m": "Close by, like in a park", "500m-1km": "A bit further out", "1km+": "A long way" } },
    "Budget-Range": BUDGET, "Machine-Brand": BRAND, Warranty: WARRANTY,
  },
  earphones: {
    "Use Case": { q: "When will you use them most?", why: "This decides what they should be good at.", a: { Music: "Listening to music", Gaming: "Playing games", "Calls / Meetings": "Calls and meetings", Workout: "Working out", Travel: "Travelling", "All-Purpose": "A bit of everything" } },
    Type: { q: "How do you like to wear them?", why: "This decides the kind.", a: { "True Wireless (TWS)": "Small buds with no wires", Neckband: "Round my neck, so I don't lose them", "Wireless Headphones": "Over my ears", Wired: "With a wire, nothing to charge" } },
    "Battery Life": { q: "How good are you at charging things?", why: "This decides how long they must last.", a: { "<6 hours": "Good, I charge every day", "6-12 hours": "So-so, every couple of days", "12+ hours": "Terrible, I always forget" } },
    "Noise Cancellation": { q: "Is it noisy around you?", why: "Some can block out the noise.", a: { "Yes (ANC)": "Yes, block it out", No: "No, I like to hear what's around me", "Doesn't Matter": "It doesn't matter" } },
    "Water Resistance": { q: "Will they get wet?", why: "This decides how waterproof they should be.", a: { IPX4: "Some sweat or light rain", IPX5: "Lots of sweat or rain", IPX7: "I might drop them in water", "Not Important": "No, or it doesn't matter" } },
    "Sound Preference": { q: "What do you like to hear?", why: "This decides the style of sound.", a: { "Bass Heavy": "Strong beats", "Treble Focused": "Clear voices and fine detail", Balanced: "Everything evenly", "No Preference": "I'm not fussy" } },
    "Budget-Range": BUDGET, "Brand Preference": BRAND, Warranty: WARRANTY,
  },
  powerbanks: {
    Capacity: { q: "How long are you away from a plug?", why: "This decides how much charge it holds.", a: { "<5000 mAh": ["A few hours", "One quick top-up"], "5000-10000 mAh": ["A full day", "Roughly one or two phone charges"], "10000-20000 mAh": ["A weekend", "Roughly two to four phone charges"], "20000+ mAh": ["Several days", "Bigger and heavier to carry"] } },
    Ports: { q: "How many things will you charge together?", why: "This decides the number of sockets.", a: { 1: "Just my phone", 2: "Two things", "3+": "Three or more" } },
    "Fast Charging": { q: "Are you usually in a hurry?", why: "Some fill your phone much faster.", a: { Yes: "Yes, charge it quickly", No: "No, slow is fine", "Doesn't Matter": "It doesn't matter" } },
    Type: { q: "Which would you enjoy using?", why: "This decides the kind.", a: { Standard: "A simple one with a cable", Wireless: "One I just rest my phone on", Solar: "One that can charge in the sun" } },
    "Budget-Range": BUDGET, "Machine-Brand": BRAND, Warranty: WARRANTY,
  },
};

const entry = (slug, key) => PLAIN[slug]?.[key];
const rupees = (n) => `₹${n.toLocaleString("en-IN")}`;

/** "80k-1.2L INR" → "₹80,000 to ₹1,20,000" */
export function plainBudget(value) {
  const band = parseBudget(value);
  if (!band) return String(value);
  const [lo, hi] = band;
  if (hi === Infinity) return `${rupees(lo)} or more`;
  if (lo === 0) return `Under ${rupees(hi)}`;
  return lo === hi ? rupees(lo) : `${rupees(lo)} to ${rupees(hi)}`;
}

/** How we show an answer back to the person: { label, note }. */
export function plainAnswer(slug, key, value) {
  const mapped = entry(slug, key)?.a?.[value];
  if (mapped) return Array.isArray(mapped) ? { label: mapped[0], note: mapped[1] } : { label: mapped, note: null };
  if (key === "Budget-Range") return { label: plainBudget(value), note: null };
  if (key === "Warranty") {
    const m = /^(\d+)\+?\s*(year|month)/i.exec(value);
    return { label: m ? `At least ${m[1]} ${m[2].toLowerCase()}${m[1] === "1" ? "" : "s"}` : "I'm not worried about that", note: null };
  }
  if (value === "Any brand") return { label: "No, show me any brand", note: null };
  return { label: String(value), note: null };
}

/** Other answers implied by this one, e.g. gaming → a powerful laptop. */
export const impliedBy = (slug, key, value) => entry(slug, key)?.sets?.[value] ?? {};
export const impliedKeys = (slug, key) => [...new Set(Object.values(entry(slug, key)?.sets ?? {}).flatMap(Object.keys))];

/** Schema questions in everyday wording and order. Unmapped ones keep the schema's own wording. */
export function toPlainQuestions(slug, questions) {
  const order = Object.keys(PLAIN[slug] ?? {});
  const rank = (q) => (order.includes(q.key) ? order.indexOf(q.key) : order.length);
  return questions
    .filter((q) => !entry(slug, q.key)?.hide)
    .sort((a, b) => rank(a) - rank(b))
    .map((q) => {
      const p = entry(slug, q.key);
      // Offer the options in the order they are written above.
      const written = Object.keys(p?.a ?? {}).filter((v) => q.options.includes(v));
      const values = [...written, ...q.options.filter((v) => !written.includes(v))];
      return { ...q, question: p?.q ?? q.question, why: p?.why ?? null, choices: values.map((value) => ({ value, ...plainAnswer(slug, q.key, value) })) };
    });
}
