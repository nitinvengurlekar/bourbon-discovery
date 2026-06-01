import { createClient } from "@libsql/client";
import "./load-env.ts";
import {
  seedBottleRelationships,
  seedBottles,
  seedDistilleries,
  seedProducers,
} from "../../lib/seed-data.ts";

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!url || (!authToken && !url.startsWith("file:"))) {
  throw new Error("Missing TURSO_DATABASE_URL or TURSO_AUTH_TOKEN.");
}

const client = createClient({ url, authToken });

function boolToInt(value?: boolean) {
  return value ? 1 : 0;
}

await client.batch(
  [
    "DELETE FROM bottle_relationships",
    "DELETE FROM distilleries",
    "DELETE FROM producers",
    "DELETE FROM bottles",
  ].map((sql) => ({ sql, args: [] })),
  "write",
);

await client.batch(
  seedBottles.map((bottle) => ({
    sql: `
      INSERT INTO bottles (
        id, name, brand_family, style, proof, age_statement, msrp, typical_price,
        mash_bill, mash_bill_family, mash_bill_type, corn_pct, rye_pct, wheat_pct,
        malted_barley_pct, other_grain_pct, mash_bill_confidence, mash_bill_source,
        mash_bill_notes, flavor_tags, notes, active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    args: [
      bottle.id,
      bottle.name,
      bottle.brandFamily ?? null,
      bottle.style ?? null,
      bottle.proof ?? null,
      bottle.ageStatement ?? null,
      bottle.msrp ?? null,
      bottle.typicalPrice ?? null,
      bottle.mashBill ?? null,
      bottle.mashBillFamily ?? null,
      bottle.mashBillType ?? null,
      bottle.cornPct ?? null,
      bottle.ryePct ?? null,
      bottle.wheatPct ?? null,
      bottle.maltedBarleyPct ?? null,
      bottle.otherGrainPct ?? null,
      bottle.mashBillConfidence ?? null,
      bottle.mashBillSource ?? null,
      bottle.mashBillNotes ?? null,
      JSON.stringify(bottle.flavorTags),
      bottle.notes ?? null,
      boolToInt(bottle.active),
    ],
  })),
  "write",
);

await client.batch(
  seedProducers.map((producer) => ({
    sql: `
      INSERT INTO producers (id, name, entity_type, parent_entity_id, location, notes)
      VALUES (?, ?, ?, ?, ?, ?)
    `,
    args: [
      producer.id,
      producer.name,
      producer.entityType,
      producer.parentEntityId ?? null,
      producer.location ?? null,
      producer.notes ?? null,
    ],
  })),
  "write",
);

await client.batch(
  seedDistilleries.map((distillery) => ({
    sql: `
      INSERT INTO distilleries (id, name, producer_id, location, notes)
      VALUES (?, ?, ?, ?, ?)
    `,
    args: [
      distillery.id,
      distillery.name,
      distillery.producerId ?? null,
      distillery.location ?? null,
      distillery.notes ?? null,
    ],
  })),
  "write",
);

await client.batch(
  seedBottleRelationships.map((relationship) => ({
    sql: `
      INSERT INTO bottle_relationships (
        id, bottle_id, entity_id, relationship_type, confidence, source_notes, last_verified
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
    args: [
      relationship.id,
      relationship.bottleId,
      relationship.entityId,
      relationship.relationshipType,
      relationship.confidence,
      relationship.sourceNotes ?? null,
      relationship.lastVerified ?? null,
    ],
  })),
  "write",
);

console.log(
  JSON.stringify(
    {
      bottles: seedBottles.length,
      producers: seedProducers.length,
      distilleries: seedDistilleries.length,
      relationships: seedBottleRelationships.length,
    },
    null,
    2,
  ),
);
