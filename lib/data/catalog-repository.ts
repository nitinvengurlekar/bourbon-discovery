import { getTursoClient, hasTursoConfig } from "../db/client";
import {
  seedBottleRelationships,
  seedBottles,
  seedDistilleries,
  seedProducers,
} from "../seed-data";
import type {
  Bottle,
  BottleRelationship,
  BottleStyle,
  Confidence,
  Distillery,
  EntityType,
  MashBillType,
  Producer,
  RelationshipType,
} from "../types";

type DbRow = Record<string, unknown>;

function shouldFallbackToSeed() {
  return !hasTursoConfig() || process.env.CATALOG_FALLBACK_TO_SEED === "true";
}

function valueAsString(value: unknown) {
  return typeof value === "string" && value.length ? value : undefined;
}

function valueAsNumber(value: unknown) {
  return typeof value === "number" ? value : undefined;
}

function valueAsBoolean(value: unknown) {
  return value === 1 || value === true;
}

function parseFlavorTags(value: unknown) {
  if (typeof value !== "string") {
    return [];
  }

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((tag): tag is string => typeof tag === "string") : [];
  } catch {
    return value
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
  }
}

function mapBottle(row: DbRow): Bottle {
  return {
    id: String(row.id),
    name: String(row.name),
    brandFamily: valueAsString(row.brand_family),
    style: valueAsString(row.style) as BottleStyle | undefined,
    proof: valueAsNumber(row.proof),
    ageStatement: valueAsString(row.age_statement),
    msrp: valueAsNumber(row.msrp),
    typicalPrice: valueAsNumber(row.typical_price),
    mashBill: valueAsString(row.mash_bill),
    mashBillFamily: valueAsString(row.mash_bill_family),
    mashBillType: valueAsString(row.mash_bill_type) as MashBillType | undefined,
    cornPct: valueAsNumber(row.corn_pct),
    ryePct: valueAsNumber(row.rye_pct),
    wheatPct: valueAsNumber(row.wheat_pct),
    maltedBarleyPct: valueAsNumber(row.malted_barley_pct),
    otherGrainPct: valueAsNumber(row.other_grain_pct),
    mashBillConfidence: valueAsString(row.mash_bill_confidence) as Confidence | undefined,
    mashBillSource: valueAsString(row.mash_bill_source),
    mashBillNotes: valueAsString(row.mash_bill_notes),
    flavorTags: parseFlavorTags(row.flavor_tags),
    notes: valueAsString(row.notes),
    active: valueAsBoolean(row.active),
  };
}

function mapProducer(row: DbRow): Producer {
  return {
    id: String(row.id),
    name: String(row.name),
    entityType: String(row.entity_type) as EntityType,
    parentEntityId: valueAsString(row.parent_entity_id),
    location: valueAsString(row.location),
    notes: valueAsString(row.notes),
  };
}

function mapDistillery(row: DbRow): Distillery {
  return {
    id: String(row.id),
    name: String(row.name),
    producerId: valueAsString(row.producer_id),
    location: valueAsString(row.location),
    notes: valueAsString(row.notes),
  };
}

function mapRelationship(row: DbRow): BottleRelationship {
  return {
    id: String(row.id),
    bottleId: String(row.bottle_id),
    entityId: String(row.entity_id),
    relationshipType: String(row.relationship_type) as RelationshipType,
    confidence: String(row.confidence) as Confidence,
    sourceNotes: valueAsString(row.source_notes),
    lastVerified: valueAsString(row.last_verified),
  };
}

async function runWithSeedFallback<T>(query: () => Promise<T>, fallback: () => T) {
  if (!hasTursoConfig()) {
    return fallback();
  }

  try {
    return await query();
  } catch (error) {
    if (shouldFallbackToSeed()) {
      console.warn("Falling back to seed catalog data.", error);
      return fallback();
    }

    throw error;
  }
}

export async function getCatalogBottles(): Promise<Bottle[]> {
  return runWithSeedFallback(
    async () => {
      const result = await getTursoClient().execute("SELECT * FROM bottles WHERE active = 1 ORDER BY name");
      return result.rows.map((row) => mapBottle(row as DbRow));
    },
    () => seedBottles.filter((bottle) => bottle.active),
  );
}

export async function getCatalogBottleById(id: string): Promise<Bottle | undefined> {
  return runWithSeedFallback(
    async () => {
      const result = await getTursoClient().execute({
        sql: "SELECT * FROM bottles WHERE id = ? LIMIT 1",
        args: [id],
      });
      const row = result.rows[0];
      return row ? mapBottle(row as DbRow) : undefined;
    },
    () => seedBottles.find((bottle) => bottle.id === id && bottle.active),
  );
}

export async function getCatalogProducers(): Promise<Producer[]> {
  return runWithSeedFallback(
    async () => {
      const result = await getTursoClient().execute("SELECT * FROM producers ORDER BY name");
      return result.rows.map((row) => mapProducer(row as DbRow));
    },
    () => seedProducers,
  );
}

export async function getCatalogDistilleries(): Promise<Distillery[]> {
  return runWithSeedFallback(
    async () => {
      const result = await getTursoClient().execute("SELECT * FROM distilleries ORDER BY name");
      return result.rows.map((row) => mapDistillery(row as DbRow));
    },
    () => seedDistilleries,
  );
}

export async function getCatalogBottleRelationships(): Promise<BottleRelationship[]> {
  return runWithSeedFallback(
    async () => {
      const result = await getTursoClient().execute("SELECT * FROM bottle_relationships ORDER BY id");
      return result.rows.map((row) => mapRelationship(row as DbRow));
    },
    () => seedBottleRelationships,
  );
}

