// "About you": who the person is, not what a gadget can do.
// `say` is how the answer reads back in the summary at the top of the page.
export const ABOUT_QUESTIONS = [
  {
    key: "home", q: "Who's at home with you?",
    options: [
      { value: "solo", label: "Just me", say: "I live on my own" },
      { value: "couple", label: "My partner", say: "I live with my partner" },
      { value: "kids", label: "Family with kids", say: "I live with family and kids" },
      { value: "family", label: "Family, all grown up", say: "I live with my family" },
      { value: "shared", label: "Flatmates", say: "I share with flatmates" },
    ],
  },
  {
    key: "space", q: "How much room do you have?",
    options: [
      { value: "small", label: "Not much, every corner counts", say: "space is tight" },
      { value: "medium", label: "Enough", say: "there's enough space" },
      { value: "large", label: "Plenty", say: "there's plenty of space" },
    ],
  },
  {
    key: "decide", q: "How do you usually choose things?",
    options: [
      { value: "research", label: "I read everything first", say: "I read everything before I buy" },
      { value: "ask", label: "I ask people I trust", say: "I ask people I trust before I buy" },
      { value: "quick", label: "I just want it sorted", say: "I want choosing to be quick" },
    ],
  },
  {
    key: "keep", q: "How long do you keep things?",
    options: [
      { value: "years", label: "Until they stop working", say: "I keep things until they stop working" },
      { value: "some", label: "A few years", say: "I change things every few years" },
      { value: "new", label: "I love getting the new one", say: "I love having the newest one" },
    ],
  },
  {
    key: "money", q: "How do you feel about spending?",
    options: [
      { value: "save", label: "Spend as little as I can", say: "I'd rather spend less" },
      { value: "fair", label: "Pay a fair price for good things", say: "I'll pay a fair price for something good" },
      { value: "best", label: "I'll pay more for the best", say: "I'll pay more for the best" },
    ],
  },
  {
    key: "tech", q: "A new gadget arrives. What happens?",
    options: [
      { value: "easy", label: "I hope it just works", say: "I want gadgets to just work" },
      { value: "okay", label: "I work it out", say: "I can work a new gadget out" },
      { value: "love", label: "I try every setting", say: "I try every setting" },
    ],
  },
  {
    key: "annoys", q: "What annoys you most?",
    options: [
      { value: "noise", label: "Noise", say: "noise drives me mad" },
      { value: "charging", label: "Charging things", say: "I hate having to charge things" },
      { value: "clutter", label: "Wires and clutter", say: "I can't stand wires and clutter" },
      { value: "repairs", label: "Things breaking", say: "I hate it when things break" },
      { value: "bills", label: "Big power bills", say: "I hate big power bills" },
    ],
  },
];

/** The phrases for whichever questions have been answered, in order. */
export const aboutPhrases = (about) =>
  ABOUT_QUESTIONS.map((q) => q.options.find((o) => o.value === about[q.key])?.say).filter(Boolean);
