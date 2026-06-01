import {
  seedBottleRelationships,
  seedBottles,
  seedDistilleries,
  seedProducers,
} from "@/lib/seed-data";
import { getMashBillDisplay, getMashBillTags } from "@/lib/mash-bill";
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

export function getDiscoverBottles(filters: DiscoverFilters = {}): DiscoverBottle[] {
  const search = filters.search?.trim().toLowerCase();

  return seedBottles
    .filter((bottle) => bottle.active)
    .map((bottle) => ({
      ...bottle,
      relationships: seedBottleRelationships
        .filter((relationship) => relationship.bottleId === bottle.id)
        .map((relationship) => ({
          ...relationship,
          entity: seedProducers.find((producer) => producer.id === relationship.entityId),
        })),
    }))
    .filter((bottle) => {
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
    });
}

export function getDiscoverProducers(): Producer[] {
  return seedProducers;
}

export function getDiscoverBottleById(id: string): DiscoverBottle | undefined {
  return getDiscoverBottles().find((bottle) => bottle.id === id);
}

export function getEntityExplorerRecords(): EntityExplorerRecord[] {
  return seedProducers
    .map((producer) => {
      const connections = seedBottleRelationships
        .filter((relationship) => relationship.entityId === producer.id)
        .map((relationship) => ({
          relationship,
          bottle: seedBottles.find((bottle) => bottle.id === relationship.bottleId),
        }))
        .filter((connection): connection is EntityBottleConnection => Boolean(connection.bottle));

      const relationshipTypes = Array.from(
        new Set(connections.map((connection) => connection.relationship.relationshipType)),
      ).sort();

      return {
        ...producer,
        distilleries: seedDistilleries.filter((distillery) => distillery.producerId === producer.id),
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

export function getDiscoverStyles(): string[] {
  return Array.from(
    new Set(
      seedBottles
        .map((bottle) => bottle.style)
        .filter((style): style is BottleStyle => Boolean(style)),
    ),
  ).sort();
}

export function getSeedSummary() {
  return {
    bottleCount: seedBottles.length,
    producerCount: seedProducers.length,
    distilleryCount: seedDistilleries.length,
    relationshipCount: seedBottleRelationships.length,
  };
}
