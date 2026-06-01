import assert from "node:assert/strict";
import { test } from "node:test";
import { scoreMashBillSimilarity } from "../lib/recommendations/scoring.ts";

function bottle(overrides) {
  return {
    id: "test-bottle",
    name: "Test Bottle",
    flavorTags: [],
    active: true,
    ...overrides,
  };
}

test("boosts shared mash bill type more than family-only data", () => {
  const typeScore = scoreMashBillSimilarity(
    bottle({
      mashBillType: "Wheated Bourbon",
      mashBillConfidence: "Medium",
    }),
    bottle({
      mashBillType: "Wheated Bourbon",
      mashBillConfidence: "Medium",
    }),
  );
  const familyScore = scoreMashBillSimilarity(
    bottle({
      mashBillFamily: "Buffalo Trace Mash Bill #1",
      mashBillConfidence: "Medium",
    }),
    bottle({
      mashBillFamily: "Buffalo Trace Mash Bill #1",
      mashBillConfidence: "Medium",
    }),
  );

  assert.ok(typeScore.score > familyScore.score);
  assert.ok(typeScore.reasons.some((reason) => reason.includes("Shared mash bill type")));
});

test("scores family-only matches without exact percentages", () => {
  const result = scoreMashBillSimilarity(
    bottle({
      mashBillFamily: "Wild Turkey bourbon mash bill",
      mashBillConfidence: "Medium",
    }),
    bottle({
      mashBillFamily: "Wild Turkey bourbon mash bill",
      mashBillConfidence: "Medium",
    }),
  );

  assert.equal(result.score, 2.25);
  assert.deepEqual(result.reasons, ["Shared mash bill family: Wild Turkey bourbon mash bill"]);
});

test("adds a small boost for similar exact grain percentages", () => {
  const result = scoreMashBillSimilarity(
    bottle({
      mashBillType: "Wheated Bourbon",
      mashBillConfidence: "High",
      cornPct: 70,
      wheatPct: 16,
      maltedBarleyPct: 14,
    }),
    bottle({
      mashBillType: "Wheated Bourbon",
      mashBillConfidence: "High",
      cornPct: 70,
      wheatPct: 15,
      maltedBarleyPct: 15,
    }),
  );

  assert.ok(result.score > 6);
  assert.ok(result.reasons.includes("Similar exact grain percentages"));
});

test("returns no mash bill signal for unknown or missing data", () => {
  const result = scoreMashBillSimilarity(
    bottle({
      mashBillType: "Unknown",
      mashBillConfidence: "Unknown",
    }),
    bottle({
      mashBillType: "Wheated Bourbon",
      mashBillConfidence: "Medium",
    }),
  );

  assert.deepEqual(result, { score: 0, reasons: [] });
});

