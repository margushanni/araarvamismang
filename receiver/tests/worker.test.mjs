import test from "node:test";
import assert from "node:assert/strict";
import worker, { validateScore, validateWeightedScore } from "../worker/index.js";
import { calculateScore, calculatePreviousScore } from "../worker/scoring.js";

test("weighted scoring and validation", () => {
  assert.equal(calculatePreviousScore(1000, 0), 1000);
  assert.equal(calculatePreviousScore(1000, 1), 900);
  assert.equal(calculatePreviousScore(1000, 10), 0);
  assert.equal(calculatePreviousScore(10, 1), 8);
  assert.ok(validateWeightedScore({ name: "Alice", score: 900, maxNumber: 1000, wrongGuesses: 1 }));
  assert.equal(validateWeightedScore({ name: "Alice", score: 999, maxNumber: 1000, wrongGuesses: 1 }), null);
});

test("logarithmic difficulty and ten percent penalty", () => {
  assert.equal(calculateScore(1000, 0), 1000);
  assert.equal(calculateScore(1000, 2), 810);
  assert.equal(calculateScore(100, 1), 600);
  assert.equal(calculateScore(10, 0), 333);
  assert.equal(calculateScore(10, 2), 270);
  assert.ok(validateWeightedScore({ name: "Alice", score: 270, maxNumber: 10, wrongGuesses: 2 }, calculateScore));
  assert.equal(validateWeightedScore({ name: "Alice", score: 300, maxNumber: 10, wrongGuesses: 2 }, calculateScore), null);
});

test("validates names and score bounds", () => {
  assert.deepEqual(validateScore({ name: " Alice ", score: 9 }), { name: "Alice", key: "alice", score: 9 });
  for (const value of [{ name: "", score: 1 }, { name: "A", score: 11 }, { name: "A", score: 2.5 }, null]) {
    assert.equal(validateScore(value), null);
  }
});

test("rejects foreign origins and malformed payloads", async () => {
  const request = (origin, body) => new Request("https://example.test/scores", {
    method: "POST", headers: { Origin: origin, "Content-Type": "application/json" }, body,
  });
  assert.equal((await worker.fetch(request("https://other.test", "{}"), {})).status, 403);
  assert.equal((await worker.fetch(request("https://margushanni.github.io", "{"), {})).status, 400);
  assert.equal((await worker.fetch(request("https://margushanni.github.io", "x".repeat(1025)), {})).status, 413);
});
