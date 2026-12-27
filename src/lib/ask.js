import { aboutPhrases } from "./about";
import { getCategory } from "./categories";
import { warrantyStatus } from "./owned";
import { askedOnly, plainAnswer, plainQuestion } from "./plain";
import { matchAgainst } from "./recommender";

// What the assistant is told. Everything here is shown on the page already;
// a person's name, photo, username, city and bio are never included.
export const FACTS_MAX = 14000;

const clip = (text, max) => (text.length > max ? `${text.slice(0, max)}…` : text);
const details = (p) => p.attributes.map((a) => `${a.label}: ${clip(a.value, 160)}`).join("; ");
const answerLines = (slug, answers) =>
  Object.entries(askedOnly(slug, answers)).map(([key, value]) => `- ${plainQuestion(slug, key) ?? key} ${plainAnswer(slug, key, value).label}`);

/** The results page: the answers, and how each product did against them. */
export function resultFacts({ slug, answers, results, pick, weak }) {
  const lines = answerLines(slug, answers);
  const products = results.slice(0, 6).map((p) => {
    const checks = matchAgainst(p, answers).checked.map(
      (c) => `  - ${c.label}: ${c.value} (${c.matched ? "fits" : c.partial ? "close" : "doesn't fit"}${c.note ? `, ${c.note}` : ""}; they asked for ${c.said})`
    );
    return [`${p === pick ? "OUR PICK" : "ALSO SHOWN"}: ${clip(p.title, 200)}`, `  Listed details: ${details(p)}`, ...checks].join("\n");
  });
  return clip(
    [
      `They are looking for: ${getCategory(slug).plural}`,
      `Their answers (some are worked out from others):\n${lines.join("\n") || "- none"}`,
      weak ? "None of these fits well, and the page says so." : !pick && "No single product was a clear winner.",
      `Products on the page:\n${products.join("\n\n")}`,
    ].filter(Boolean).join("\n\n"),
    FACTS_MAX
  );
}

/** The profile page: what they told us, own and saved. */
export function profileFacts({ about, owned, shortlist, saved }) {
  const parts = [
    ["About them", aboutPhrases(about).map((p) => `- ${p}`)],
    ["Things they own", owned.slice(0, 20).map((i) => `- ${clip(i.name, 120)} (${getCategory(i.category)?.singular ?? "other"}). ${warrantyStatus(i).text}`)],
    ["Their shortlist", shortlist.slice(0, 10).map((p) => `- ${clip(p.title, 200)} (${getCategory(p.category)?.singular ?? "product"}). ${details(p)}`)],
    ...Object.entries(saved).filter(([slug]) => getCategory(slug)).map(([slug, s]) => [`Saved answers for ${getCategory(slug).plural}`, answerLines(slug, s.answers)]),
  ];
  return clip(parts.map(([title, lines]) => `${title}:\n${lines.join("\n") || "- nothing yet"}`).join("\n\n"), FACTS_MAX);
}
