import test from "node:test";
import assert from "node:assert/strict";
import { needsLogin, recordFind } from "./finds.js";

const DAY = 24 * 60 * 60 * 1000;
const three = ["laptop", "fridge", "drones"].reduce((f, s) => recordFind(f, s, 0), {});

test("the first three categories are free and the fourth needs a login", () => {
  assert.equal(needsLogin({}, "laptop", 0), false);
  assert.equal(three.count, 3);
  assert.equal(needsLogin(three, "printer", 0), true);
});

test("changing answers in the same category is free for 30 days", () => {
  assert.equal(recordFind(three, "laptop", 29 * DAY), three);
  assert.equal(needsLogin(three, "laptop", 29 * DAY), false);
  assert.equal(needsLogin(three, "laptop", 31 * DAY), true);
});
