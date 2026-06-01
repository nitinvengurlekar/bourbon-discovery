import type { Bottle, Confidence } from "../types";

export interface MashBillScoreResult {
  score: number;
  reasons: string[];
}

const confidenceWeights: Record<Confidence, number> = {
  High: 1,
  Medium: 0.75,
  Low: 0.35,
  Unknown: 0,
};

const grainFields: Array<keyof Pick<Bottle, "cornPct" | "ryePct" | "wheatPct" | "maltedBarleyPct" | "otherGrainPct">> = [
  "cornPct",
  "ryePct",
  "wheatPct",
  "maltedBarleyPct",
  "otherGrainPct",
];

function normalize(value?: string) {
  return value?.trim().toLowerCase();
}

function getConfidenceWeight(left: Bottle, right: Bottle) {
  const leftWeight = confidenceWeights[left.mashBillConfidence ?? "Unknown"];
  const rightWeight = confidenceWeights[right.mashBillConfidence ?? "Unknown"];

  return Math.min(leftWeight, rightWeight);
}

function scorePercentageSimilarity(left: Bottle, right: Bottle) {
  const similarities = grainFields
    .map((field) => {
      const leftValue = left[field];
      const rightValue = right[field];

      if (typeof leftValue !== "number" || typeof rightValue !== "number") {
        return undefined;
      }

      return Math.max(0, 1 - Math.abs(leftValue - rightValue) / 20);
    })
    .filter((value): value is number => typeof value === "number");

  if (!similarities.length) {
    return 0;
  }

  return similarities.reduce((total, value) => total + value, 0) / similarities.length;
}

export function scoreMashBillSimilarity(left: Bottle, right: Bottle): MashBillScoreResult {
  const confidenceWeight = getConfidenceWeight(left, right);
  const reasons: string[] = [];
  let score = 0;

  if (!confidenceWeight) {
    return { score, reasons };
  }

  const leftType = normalize(left.mashBillType);
  const rightType = normalize(right.mashBillType);
  if (leftType && leftType !== "unknown" && leftType === rightType) {
    score += 6 * confidenceWeight;
    reasons.push(`Shared mash bill type: ${left.mashBillType}`);
  }

  const leftFamily = normalize(left.mashBillFamily);
  const rightFamily = normalize(right.mashBillFamily);
  if (leftFamily && leftFamily !== "unknown" && leftFamily === rightFamily) {
    score += 3 * confidenceWeight;
    reasons.push(`Shared mash bill family: ${left.mashBillFamily}`);
  }

  const percentageSimilarity = scorePercentageSimilarity(left, right);
  if (percentageSimilarity > 0.75) {
    score += 2 * percentageSimilarity * confidenceWeight;
    reasons.push("Similar exact grain percentages");
  }

  return {
    score: Number(score.toFixed(2)),
    reasons,
  };
}

