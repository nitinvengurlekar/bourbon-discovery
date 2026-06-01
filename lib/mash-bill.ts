import type { Bottle, MashBillType } from "@/lib/types";

const unknownValues = new Set(["", "unknown", "not publicly disclosed"]);

function isKnownText(value?: string) {
  return Boolean(value && !unknownValues.has(value.trim().toLowerCase()));
}

function formatPct(label: string, value?: number) {
  return typeof value === "number" ? `${value}% ${label}` : undefined;
}

export function buildMashBillFromPercentages(bottle: Bottle) {
  return [
    formatPct("corn", bottle.cornPct),
    formatPct("rye", bottle.ryePct),
    formatPct("wheat", bottle.wheatPct),
    formatPct("malted barley", bottle.maltedBarleyPct),
    formatPct("other grain", bottle.otherGrainPct),
  ]
    .filter(Boolean)
    .join(" / ");
}

export function getMashBillDisplay(bottle: Bottle) {
  if (isKnownText(bottle.mashBill)) {
    return bottle.mashBill;
  }

  const percentageDisplay = buildMashBillFromPercentages(bottle);
  if (percentageDisplay) {
    return percentageDisplay;
  }

  const fallbackParts = [bottle.mashBillFamily, bottle.mashBillType].filter((value): value is string =>
    isKnownText(value),
  );

  return fallbackParts.length ? fallbackParts.join(" / ") : "Not publicly disclosed";
}

export function getMashBillTags(bottle: Bottle): MashBillType[] {
  if (bottle.mashBillType && bottle.mashBillType !== "Unknown") {
    return [bottle.mashBillType];
  }

  if (bottle.style === "wheated_bourbon" || (bottle.wheatPct ?? 0) > 0) {
    return ["Wheated Bourbon"];
  }

  if (bottle.style === "rye") {
    return ["Rye Whiskey"];
  }

  if (bottle.style === "finished_bourbon" || bottle.style === "finished_rye") {
    return bottle.style === "finished_rye" ? ["Rye Whiskey"] : ["Traditional Bourbon"];
  }

  if (bottle.style === "bourbon") {
    return ["Traditional Bourbon"];
  }

  return [];
}

