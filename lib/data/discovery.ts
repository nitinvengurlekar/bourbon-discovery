import { getMashBillDisplay, getMashBillTags } from "@/lib/mash-bill";
import {
  getCatalogBottleById,
  getCatalogBottleRelationships,
  getCatalogBottles,
  getCatalogDistilleries,
  getCatalogProducers,
} from "./catalog-repository";
import type { Bottle, BottleRelationship, BottleStyle, Confidence, Distillery, Producer } from "@/lib/types";

export interface BottleRelationshipView extends BottleRelationship {
  entity?: Producer;
}

export interface DiscoverBottle extends Bottle {
  relationships: BottleRelationshipView[];
}

export interface DiscoverFilters {
  search?: string;
  style?: string;
  producerId?: string;
  confidence?: Confidence | "all";
}

export interface EntityBottleConnection {
  bottle: Bottle;
  relationship: BottleRelationship;
}

export interface EntityExplorerRecord extends Producer {
  distilleries: Distillery[];
  connections: EntityBottleConnection[];
  groupedConnections: Array<{
    relationshipType: string;
    connections: EntityBottleConnection[];
  }>;
}

export interface SeedSummary {
  bottleCount: number;
  producerCount: number;
  distilleryCount: number;
  relationshipCount: number;
}

async function getCatalogSnapshot() {
  const [bottles, relationships, producers, distilleries] = await Promise.all([
    getCatalogBottles(),
    getCatalogBottleRelationships(),
    getCatalogProducers(),
    getCatalogDistilleries(),
  ]);

  return { bottles, relationships, producers, distilleries };
}

function attachRelationships(
  bottle: Bottle,
  relationships: BottleRelationship[],
  producers: Producer[],
): DiscoverBottle {
  return {
    ...bottle,
    relationships: relationships
      .filter((relationship) => relationship.bottleId === bottle.id)
      .map((relationship) => ({
        ...relationship,
        entity: producers.find((producer) => producer.id === relationship.entityId),
      })),
  };
}

function matchesDiscoverFilters(bottle: DiscoverBottle, filters: DiscoverFilters) {
  const search = filters.search?.trim().toLowerCase();
  const producerNames = bottle.relationships
    .map((relationship) => relationship.entity?.name)
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const tags = bottle.flavorTags.join(" ").toLowerCase();
  const mashBillText = [
    getMashBillDisplay(bottle),
    bottle.mashBillFamily,
    bottle.mashBillType,
    bottle.mashBillSource,
    bottle.mashBillNotes,
    getMashBillTags(bottle).join(" "),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  const matchesSearch =
    !search ||
    bottle.name.toLowerCase().includes(search) ||
    bottle.brandFamily?.toLowerCase().includes(search) ||
    tags.includes(search) ||
    mashBillText.includes(search) ||
    producerNames.includes(search);

  const matchesStyle = !filters.style || filters.style === "all" || bottle.style === filters.style;
  const matchesProducer =
    !filters.producerId ||
    filters.producerId === "all" ||
    bottle.relationships.some((relationship) => relationship.entityId === filters.producerId);
  const matchesConfidence =
    !filters.confidence ||
    filters.confidence === "all" ||
    bottle.relationships.some((relationship) => relationship.confidence === filters.confidence);

  return matchesSearch && matchesStyle && matchesProducer && matchesConfidence;
}

export async function getDiscoverBottles(filters: DiscoverFilters = {}): Promise<DiscoverBottle[]> {
  const { bottles, relationships, producers } = await getCatalogSnapshot();

  return bottles
    .map((bottle) => attachRelationships(bottle, relationships, producers))
    .filter((bottle) => matchesDiscoverFilters(bottle, filters));
}

export async function getDiscoverProducers(): Promise<Producer[]> {
  return getCatalogProducers();
}

export async function getDiscoverBottleById(id: string): Promise<DiscoverBottle | undefined> {
  const { relationships, producers } = await getCatalogSnapshot();
  const bottle = await getCatalogBottleById(id);

  return bottle ? attachRelationships(bottle, relationships, producers) : undefined;
}

export async function getEntityExplorerRecords(): Promise<EntityExplorerRecord[]> {
  const { bottles, relationships, producers, distilleries } = await getCatalogSnapshot();

  return producers
    .map((producer) => {
      const connections = relationships
        .filter((relationship) => relationship.entityId === producer.id)
        .map((relationship) => ({
          relationship,
          bottle: bottles.find((bottle) => bottle.id === relationship.bottleId),
        }))
        .filter((connection): connection is EntityBottleConnection => Boolean(connection.bottle));

      const relationshipTypes = Array.from(
        new Set(connections.map((connection) => connection.relationship.relationshipType)),
      ).sort();

      return {
        ...producer,
        distilleries: distilleries.filter((distillery) => distillery.producerId === producer.id),
        connections,
        groupedConnections: relationshipTypes.map((relationshipType) => ({
          relationshipType,
          connections: connections.filter(
            (connection) => connection.relationship.relationshipType === relationshipType,
          ),
        })),
      };
    })
    .sort((left, right) => left.name.localeCompare(right.name));
}

export async function getDiscoverStyles(): Promise<string[]> {
  const bottles = await getCatalogBottles();
  const styleOrder: BottleStyle[] = ["bourbon", "wheated_bourbon", "rye", "finished_bourbon", "finished_rye", "other"];

  return Array.from(
    new Set(
      bottles
        .map((bottle) => bottle.style)
        .filter((style): style is BottleStyle => Boolean(style)),
    ),
  ).sort((left, right) => {
    const leftIndex = styleOrder.indexOf(left);
    const rightIndex = styleOrder.indexOf(right);

    if (leftIndex === -1 && rightIndex === -1) {
      return left.localeCompare(right);
    }

    if (leftIndex === -1) {
      return 1;
    }

    if (rightIndex === -1) {
      return -1;
    }

    return leftIndex - rightIndex;
  });
}

export async function getSeedSummary(): Promise<SeedSummary> {
  const { bottles, producers, distilleries, relationships } = await getCatalogSnapshot();

  return {
    bottleCount: bottles.length,
    producerCount: producers.length,
    distilleryCount: distilleries.length,
    relationshipCount: relationships.length,
  };
}

export async function getCatalogPayload() {
  const [bottles, producers, styles, summary] = await Promise.all([
    getDiscoverBottles(),
    getDiscoverProducers(),
    getDiscoverStyles(),
    getSeedSummary(),
  ]);

  return {
    bottles,
    producers,
    styles,
    summary,
    cachedAt: new Date().toISOString(),
  };
}
