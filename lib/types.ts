export type Confidence = "High" | "Medium" | "Low" | "Unknown";

export type MashBillType =
  | "Low-Rye Bourbon"
  | "Traditional Bourbon"
  | "High-Rye Bourbon"
  | "Wheated Bourbon"
  | "Four-Grain Bourbon"
  | "Rye Whiskey"
  | "High-Rye Rye"
  | "Barely Legal Rye"
  | "MGP 95/5 Rye"
  | "Unknown";

export type BottleStyle =
  | "bourbon"
  | "rye"
  | "wheated_bourbon"
  | "finished_bourbon"
  | "finished_rye"
  | "other";

export interface Bottle {
  id: string;
  name: string;
  brandFamily?: string;
  style?: BottleStyle;
  proof?: number;
  ageStatement?: string;
  msrp?: number;
  typicalPrice?: number;
  mashBill?: string;
  mashBillFamily?: string;
  mashBillType?: MashBillType;
  cornPct?: number;
  ryePct?: number;
  wheatPct?: number;
  maltedBarleyPct?: number;
  otherGrainPct?: number;
  mashBillConfidence?: Confidence;
  mashBillSource?: string;
  mashBillNotes?: string;
  flavorTags: string[];
  notes?: string;
  active: boolean;
}

export type ShelfStatus = "tried" | "own" | "want" | "like" | "dislike" | "avoid";

export interface PersonalBottleTag {
  id: string;
  bottleId: string;
  tag: string;
  source: "manual" | "import" | "system";
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface MyShelf {
  id: string;
  bottleId: string;
  status: ShelfStatus;
  personalRating?: number;
  ownedQuantity?: number;
  openBottle?: boolean;
  favorite?: boolean;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TastingNote {
  id: string;
  bottleId: string;
  date?: string;
  rating?: number;
  nose?: string;
  palate?: string;
  finish?: string;
  flavorTags: string[];
  wouldBuyAgain?: boolean;
  notes?: string;
}

export interface Distillery {
  id: string;
  name: string;
  producerId?: string;
  location?: string;
  notes?: string;
}

export type EntityType = "producer" | "owner" | "distillery" | "bottler" | "source" | "brand_family";

export interface Producer {
  id: string;
  name: string;
  entityType: EntityType;
  parentEntityId?: string;
  location?: string;
  notes?: string;
}

export type RelationshipType =
  | "producer"
  | "owner"
  | "distillery"
  | "bottled_by"
  | "sourced_from"
  | "brand_family"
  | "contract_distilled_by";

export interface BottleRelationship {
  id: string;
  bottleId: string;
  entityId: string;
  relationshipType: RelationshipType;
  confidence: Confidence;
  sourceNotes?: string;
  lastVerified?: string;
}

export type StoreDecision = "buy" | "consider" | "pass" | "research" | "avoid";

export interface StoreFind {
  id: string;
  bottleName: string;
  matchedBottleId?: string;
  storeName?: string;
  price?: number;
  proof?: number;
  size?: string;
  seenDate?: string;
  decision?: StoreDecision;
  notes?: string;
}

export type ReleaseWatchlistPriority = "high" | "medium" | "low";

export type ReleaseWatchlistStatus = "expected" | "announced" | "released" | "research";

export interface ReleaseWatchlistItem {
  id: string;
  name: string;
  brandFamily?: string;
  style?: BottleStyle;
  producerId?: string;
  relatedBottleId?: string;
  releaseYear: number;
  expectedReleaseMonth?: string;
  proof?: number;
  ageStatement?: string;
  msrp?: number;
  priority: ReleaseWatchlistPriority;
  status: ReleaseWatchlistStatus;
  sourceName: string;
  sourceUrl: string;
  sourceNotes?: string;
  reason?: string;
}
