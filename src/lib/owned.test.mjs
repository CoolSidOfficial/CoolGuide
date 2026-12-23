import test from "node:test";
import assert from "node:assert/strict";
import { warrantyEnd, warrantyStatus } from "./owned.js";

const on = (bought, months, now) => warrantyStatus({ bought, months }, now);
const now = new Date(2026, 11, 24, 23, 30);

test("month ends don't spill into the next month", () => {
  assert.equal(warrantyEnd("2025-08-31", 6).toDateString(), new Date(2026, 1, 28).toDateString());
});
test("warranty states", () => {
  assert.equal(on("2025-12-24", 12, now).text, "Warranty ends today");
  assert.equal(on("2025-12-25", 12, now).text, "Warranty ends in 1 day");
  assert.equal(on("2025-12-23", 12, now).state, "ended");
  assert.equal(on("2026-12-24", 12, now).state, "ok");
  assert.equal(on("2026-12-24", 24, now).text, "About 2 years of warranty left");
  assert.equal(on("2026-12-24", 60, now).text, "About 5 years of warranty left");
  assert.equal(on("2026-06-24", 12, now).text, "About 6 months of warranty left");
  assert.equal(on("", 12, now).state, "none");
  assert.equal(on("2026-01-01", 0, now).state, "none");
});
