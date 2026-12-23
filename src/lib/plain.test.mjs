import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PLAIN, plainAnswer, plainBudget, toPlainQuestions } from "./plain.js";
import { featuresOf, uiOptions } from "./schema/catalog.js";

const SCHEMA = JSON.parse(readFileSync(new URL("./schema/categories.json", import.meta.url)));
const asked = (slug) => featuresOf(SCHEMA, slug).filter((f) => f.ask && f.type !== "text").map((f) => ({ key: f.key, question: f.question, options: uiOptions(f) }));

for (const slug of Object.keys(SCHEMA.categories)) {
  test(`${slug}: everyday answers all map to real schema values`, () => {
    const questions = asked(slug);
    const byKey = Object.fromEntries(questions.map((q) => [q.key, q]));
    assert.ok(PLAIN[slug], "category has no everyday wording");
    for (const [key, p] of Object.entries(PLAIN[slug])) {
      assert.ok(byKey[key], `"${key}" is not a question the schema asks`);
      if (p.a) assert.deepEqual(Object.keys(p.a).sort(), [...byKey[key].options].sort(), key);
      for (const [value, implied] of Object.entries(p.sets ?? {})) {
        assert.ok(byKey[key].options.includes(value));
        for (const [k, v] of Object.entries(implied)) assert.ok(byKey[k]?.options.includes(v), `${k}: ${v}`);
      }
    }
    for (const q of questions) assert.ok(PLAIN[slug][q.key], `"${q.key}" has no everyday wording`);
    for (const q of toPlainQuestions(slug, questions)) {
      assert.deepEqual(q.choices.map((c) => c.value).sort(), [...byKey[q.key].options].sort());
      assert.equal(new Set(q.choices.map((c) => c.label)).size, q.choices.length, `${q.key}: duplicate labels`);
    }
  });
}

test("budgets and warranties read naturally", () => {
  assert.equal(plainBudget("80k-1.2L INR"), "₹80,000 to ₹1,20,000");
  assert.equal(plainBudget("Below 50k INR"), "Under ₹50,000");
  assert.equal(plainBudget("16k Above"), "₹16,000 or more");
  assert.equal(plainAnswer("laptop", "Warranty", "3+ Years").label, "At least 3 years");
  assert.equal(plainAnswer("laptop", "Warranty", "Don't care").label, "I'm not worried about that");
});
