// Everyday wording for Discover. Every question is about the person and how they
// live, never about the product: no specs, no jargon, no brands. Each answer
// still stores the exact value the recommender schema uses, so the backend,
// saved answers and comparisons are unaffected. plain.test.mjs checks that
// every question and option here exists in the schema.
//
// Per category, in the order asked:
//   key: { q: question, why: what it changes, a: { schemaValue: label | [label, note] },
//          sets: { schemaValue: { otherKey: value } }, hide: true }
// `sets` answers a technical question from an everyday one. `hide` stops asking it.
import { parseBudget } from "./schema/catalog.js";

const BUDGET = { q: "What are you comfortable spending?", why: "We leave out anything well above this." };
// Not about the person, so we never ask. Every brand is considered.
const BRAND = { hide: true };
const CHARGING = "How good are you at charging things?";
const SLEEPER = "What kind of sleeper are you?";
const keep = (a) => ({ q: "How long do you like to keep things?", why: "The longer you keep it, the longer it should be covered if it breaks.", a });
const KEEP_YEARS = keep({ "1 Year": "A year or two, then I want a new one", "2 Years": "A few good years", "5 Years": "Until they stop working", "Don't care": "I don't think about it" });
const KEEP_TWO = keep({ "1 Year": "A year or two, then I want a new one", "2 Years": "As long as I can", "Don't care": "I don't think about it" });
const KEEP_THREE = keep({ "1 Year": "A year or two, then I want a new one", "2 Years": "A few good years", "3+ Years": "Until they stop working", "Don't care": "I don't think about it" });

export const PLAIN = {
  "air-purifier": {
    "By-Concern": { q: "What bothers you most at home?", why: "Different ones are good at different things.", a: { Allergies: "Someone here is always sneezing", Pet: "My pet's hair gets everywhere", Pollution: "Dust and smoke come in from outside", Smell: "Cooking smells hang around", "All of the above": "A bit of everything" } },
    "By-Size": { q: "Where do you spend most of your time?", why: "A bigger room needs a stronger one.", a: { "Car/Portable": "In the car, or on the move", "Small Room": "In a small room, like a study", "Medium Room": "In my bedroom", "Large Room": "In the living room, with everyone" } },
    "Noise-Level": { q: SLEEPER, why: "This decides how quiet it has to be.", a: { Silent: "Any little sound wakes me", Moderate: "I sleep through anything", "No Preference": "It won't be near anyone's bed" } },
    "Machine-Size": { q: "What's your home like?", why: "This decides the shape.", a: { Compact: "Every corner is taken", Tower: "There's an empty corner waiting", "No Preference": "There's plenty of room" } },
    "Budget-Range": BUDGET, "Machine-Brand": BRAND, Warranty: KEEP_YEARS,
  },
  "air-conditioner": {
    "Room Size": { q: "Which room do you want to escape the heat in?", why: "A bigger room needs a stronger one.", a: { "Small room (up to 120 sq ft)": ["A small one", "A bed and not much else"], "Medium room (120-180 sq ft)": ["A normal bedroom", "A bed, a wardrobe and space to walk around"], "Large room (180+ sq ft)": ["A big one", "Like a living room or hall"] } },
    Type: { q: "How settled are you in your home?", why: "This decides the kind that suits your walls and windows.", a: { Split: "It's our place, drilling is fine", Window: "No drilling, but there's a window I can use", Portable: "I rent, or I move a lot", "No Preference": "I'm not sure" } },
    "Noise-Level": { q: SLEEPER, why: "This decides how quiet it has to be.", a: { Silent: "Any little sound wakes me", Moderate: "I sleep through anything", "No Preference": "Nobody sleeps in that room" } },
    "Budget-Range": BUDGET, "Machine-Brand": BRAND, Warranty: KEEP_YEARS,
  },
  fridge: {
    "Family Size": { q: "How many people eat at home?", why: "This decides how much it has to hold.", a: { "1-2 People": "Just one or two of us", "3-4 People": "Three or four of us", "5+ People": "Five or more, it's a full house" } },
    Type: { q: "How do you shop for food?", why: "This decides the kind of fridge.", a: { "Mini Fridge": "I hardly keep any food at home", "Single Door": "A little at a time, every day or two", "Double Door": "Once a week, and I freeze some of it", "Side-by-Side": "In bulk, I like a full fridge", "No Preference": "It's different every week" } },
    "Energy Rating": { q: "How do you feel when the power bill comes?", why: "A fridge is on all day, and some use much less power.", a: { "5 Star": "I dread it", "4 Star": "I keep a close eye on it", "3 Star": "I notice it, but it's fine", "Don't care": "I don't think about it" } },
    "Machine-Brand": BRAND, Warranty: KEEP_YEARS,
  },
  laptop: {
    "Usage Type": {
      q: "What does your day look like?", why: "This also tells us how fast it needs to be.",
      a: { "Student / Basic Work": "Classes, notes and videos", "Office / Professional": "Documents, calls and too many tabs", Gaming: "Games, whenever I get the chance", "Content Creation / Video Editing": "Making videos, photos or designs", "Light Travel / Portable Use": "Always on the move, doing light work" },
      sets: { "Student / Basic Work": { "Performance Level": "Basic (Web, Docs, Videos)" }, "Office / Professional": { "Performance Level": "Medium (Multitasking, Office Apps)" }, Gaming: { "Performance Level": "High (Gaming / Heavy Software)" }, "Content Creation / Video Editing": { "Performance Level": "Professional (Video Editing, 3D Modeling)" }, "Light Travel / Portable Use": { "Performance Level": "Basic (Web, Docs, Videos)" } },
    },
    "Battery Life Needed": { q: CHARGING, why: "This decides how long the battery must last.", a: { "<5 hours": "I'm always next to a plug", "5-8 hours": "Good, I top up during the day", "8-10 hours": "So-so, once a day at best", "10+ hours": "Terrible, I always forget" } },
    Portability: { q: "Where will it live?", why: "This decides how light it should be.", a: { "Very Portable (<1.5kg)": "In my bag, every day", "Moderate (1.5-2.5kg)": "At home, with a few trips out", "Heavy / Desktop Replacement": "On my desk, it's not going anywhere" } },
    "Screen Preference": { q: "How do you like to work?", why: "This decides the kind of screen.", a: { 'Compact / Portable (13-14")': "Anywhere, even at a tiny café table", 'Standard (15")': "At a desk, nothing special", 'Large / Multi-tasking (16-17")': "With lots of things open at once", "High Color Accuracy / Editing": "I'm fussy about colours", "No Preference": "I don't mind" } },
    "Budget-Range": BUDGET, "Brand Preference": BRAND, Warranty: KEEP_THREE,
    "Performance Level": { hide: true },
    "Storage Type": { hide: true },
  },
  "tv-(television)": {
    "Use Case": { q: "Who is it for?", why: "This decides what it should be good at.", a: { "Living Room": "The whole family, in the living room", Bedroom: "Just me, in bed", Gaming: "Me and my games", "All-Purpose": "Everyone, for everything" } },
    "Screen Size": { q: "Where will you sit?", why: "The further you sit, the bigger it should be.", a: { '32"': ["Very close", "About 1 metre away"], '43"': ["Fairly close", "About 1.5 metres away"], '55"': ["Across the room", "About 2 metres away"], '65"+': ["Far back", "2.5 metres or more"] } },
    "Smart Features": { q: "What do you put on after dinner?", why: "This decides which apps it needs.", a: { "Smart TV": "Netflix, YouTube and the like", "Android TV": "Those, plus apps I find myself", "Non-Smart": "Normal TV channels" } },
    "Display Type": { q: "What's your perfect movie night?", why: "This decides the kind of picture.", a: { LED: "Anything, as long as it's good value", QLED: "Bright, even with the sun coming in", OLED: "Lights off, like a cinema", "4K UHD": "So sharp I notice every detail", "No Preference": "I'm not fussy" } },
    "Budget-Range": BUDGET, "Machine-Brand": BRAND, Warranty: KEEP_TWO,
  },
  printer: {
    Type: { q: "What do you print most?", why: "This decides the kind of printer.", a: { Inkjet: "A bit of everything", Laser: "Pages and pages of text", "All-in-One": "Forms I also need to scan or copy", "Photo Printer": "Photos I want to keep", "No Preference": "I'm not sure yet" } },
    "Color Printing": { q: "What do your pages look like?", why: "Ones that only print in black are often cheaper to run.", a: { Color: "Colourful, like school projects and pictures", "Black & White": "Plain, just words" } },
    Connectivity: { q: "Where are you when you print?", why: "This decides how it connects.", a: { WiFi: "On the sofa, with my phone or laptop", USB: "At my desk, right next to it", Ethernet: "In an office, with other people", "No Preference": "It could be anywhere" } },
    "Print Speed": { q: "How patient are you?", why: "This decides how fast it should be.", a: { "<10 ppm": "Very, I only print a page or two", "10-20 ppm": "Fairly, I print a few pages", "20-30 ppm": "Not very, I print long documents", "30+ ppm": "Not at all, I print big stacks", "Don't care": "I'll make tea while it prints" } },
    "Duplex Printing": { q: "How do you feel about wasting paper?", why: "Some print on both sides by themselves.", a: { Yes: "I hate it, use both sides", No: "One side is fine", "Don't care": "I don't think about paper" } },
    "Budget-Range": BUDGET, "Machine-Brand": BRAND, Warranty: KEEP_THREE,
  },
  drones: {
    "Use Case": { q: "What do you dream of doing with it?", why: "This decides the kind of drone.", a: { Recreational: "Just having fun", Photography: "Taking beautiful photos", Videography: "Making films", Industrial: "Getting work done, like surveys" } },
    "Camera Quality": { q: "Who will see what you film?", why: "This decides how good the camera must be.", a: { "No Camera": "Nobody, I just want to fly", "720p": "Only me", "1080p": "My friends, on social media", "4K": "Clients, or people on a big screen" } },
    "Flight Time": { q: "How long do you get lost in a hobby?", why: "This decides how long it should stay in the air.", a: { "<10 mins": "A few minutes, then I'm done", "10-20 mins": "Long enough to enjoy it", "20+ mins": "I lose track of time" } },
    Range: { q: "How adventurous are you?", why: "Always follow your local flying rules.", a: { "<500m": "I like to keep it close", "500m-1km": "I'll wander a little", "1km+": "I want to explore" } },
    "Budget-Range": BUDGET, "Machine-Brand": BRAND, Warranty: KEEP_TWO,
  },
  earphones: {
    "Use Case": { q: "When do you reach for them?", why: "This decides what they should be good at.", a: { Music: "When I want to get lost in music", Gaming: "When I'm playing games", "Calls / Meetings": "When I'm on calls all day", Workout: "When I'm working out", Travel: "When I'm travelling", "All-Purpose": "All day, for everything" } },
    Type: { q: "What are you like with small things?", why: "This decides the kind.", a: { "True Wireless (TWS)": "Careful, tiny buds are fine", Neckband: "I lose everything, keep them round my neck", "Wireless Headphones": "I'd rather have something big over my ears", Wired: "I don't want one more thing to charge" } },
    "Battery Life": { q: CHARGING, why: "This decides how long they must last.", a: { "<6 hours": "Good, I charge every day", "6-12 hours": "So-so, every couple of days", "12+ hours": "Terrible, I always forget" } },
    "Noise Cancellation": { q: "What's around you most of the day?", why: "Some can quieten the world for you.", a: { "Yes (ANC)": "Traffic, trains or noisy people", No: "Things I need to be able to hear", "Doesn't Matter": "It's mostly quiet" } },
    "Water Resistance": { q: "What do you put your things through?", why: "This decides how much water they should survive.", a: { IPX4: "A little sweat or light rain", IPX5: "Lots of sweat, or proper rain", IPX7: "I drop things in water", "Not Important": "Nothing much, they'll stay dry" } },
    "Sound Preference": { q: "What do you love in a song?", why: "This decides the style of sound.", a: { "Bass Heavy": "A big beat", "Treble Focused": "The words and little details", Balanced: "All of it, evenly", "No Preference": "I just press play" } },
    "Budget-Range": BUDGET, "Brand Preference": BRAND, Warranty: keep({ "6 Months": "Not long, I lose or break them", "1 Year": "A year or two", "2 Years": "As long as I can", "Don't Care": "I don't think about it" }),
  },
  powerbanks: {
    Capacity: { q: "How long are you away from a plug?", why: "This decides how much charge it holds.", a: { "<5000 mAh": ["Just a few hours", "One quick top-up"], "5000-10000 mAh": ["All day", "Roughly one or two phone charges"], "10000-20000 mAh": ["A whole weekend", "Roughly two to four phone charges"], "20000+ mAh": ["Days at a time", "Bigger and heavier to carry"] } },
    Ports: { q: "Who will be using it?", why: "This decides how many things it can charge together.", a: { 1: "Just me and my phone", 2: "Me, and I carry two gadgets", "3+": "Everyone borrows mine" } },
    "Fast Charging": { q: "When do you remember to charge your phone?", why: "Some fill it much faster.", a: { Yes: "At the last minute", No: "The night before", "Doesn't Matter": "It depends on the day" } },
    Type: { q: "Which sounds most like you?", why: "This decides the kind.", a: { Standard: "Keep it simple, a cable is fine", Wireless: "I hate cables, let me just put my phone on it", Solar: "I'm outdoors a lot, in the sun" } },
    "Budget-Range": BUDGET, "Machine-Brand": BRAND, Warranty: keep({ "6 Months": "Not long, I lose or break them", "1 Year": "As long as I can", "Don't care": "I don't think about it" }),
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
  if (value === "Any brand") return { label: "No, show me any brand", note: null };
  return { label: String(value), note: null };
}

/** The question as the person saw it, or null if we don't ask it. */
export const plainQuestion = (slug, key) => entry(slug, key)?.q ?? null;

/** Drop answers to questions we no longer ask (such as an old brand choice), keeping ones worked out from other answers. */
export function askedOnly(slug, answers) {
  const kept = Object.fromEntries(Object.entries(answers).filter(([k]) => !entry(slug, k)?.hide));
  return Object.assign({}, kept, ...Object.entries(kept).map(([k, v]) => impliedBy(slug, k, v)));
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
