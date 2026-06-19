# Bourbon Discovery App Technical Implementation Plan

## Summary

This project is a personal bourbon and rye discovery app for one user. It will use Next.js App Router, React, TypeScript, Tailwind CSS, Turso/libSQL for hosted catalog data, and IndexedDB for mobile caching. The app must be Vercel-compatible and mobile-first, with special attention to fast use while shopping in liquor stores.

The main product goal is to make whiskey relationship data easy to explore without pretending that uncertain producer, owner, distillery, bottler, or source information is always definitive.

## Project Notes

- Unless the user specifically calls out rye as separate, the term "bourbon" should be treated as shorthand for bourbon and rye together.
- The shared ChatGPT starting point at `https://chatgpt.com/s/t_6a1a2a73829c8191847b9c7bf8baeff2` should be used as seed context for an initial producer/distillery list. It includes Buffalo Trace, Heaven Hill, Wild Turkey, Maker's Mark, Woodford Reserve, Michter's, Old Forester / Brown-Forman, Bardstown Bourbon Company, New Riff, and WhistlePig.

## Core Goals

1. Help discover which bottles are connected to which producers, owners, distilleries, brand families, bottlers, or sources.
2. Help quickly evaluate bottles while shopping.
3. Track bourbons and ryes that are tried, owned, wanted, liked, disliked, or avoided.
4. Support uncertain whiskey relationship data using confidence levels.
5. Recommend similar bottles based on ratings, flavor tags, producer/distillery relationships, proof, price, and style.

## Explicit Non-Goals

- Public user accounts
- Social features
- Bourbon basics education section
- Barcode scanning
- Bottle image recognition
- Store inventory integrations
- AI assistant
- Price tracking APIs

## Proposed Folder Structure

```text
app/
  page.tsx
  discover/page.tsx
  bottles/[id]/page.tsx
  shelf/page.tsx
  store-mode/page.tsx
  explorer/page.tsx
  layout.tsx
  globals.css

components/
  bottle/
  dashboard/
  explorer/
  shelf/
  store-mode/
  ui/

lib/
  google-sheets/
    client.ts
    sheets.ts
    mappers.ts
  data/
    bottles.ts
    relationships.ts
    producers.ts
    shelf.ts
    tasting-notes.ts
    store-finds.ts
  recommendations/
    scoring.ts
  types.ts
  utils.ts

public/
```

## Runtime Data Model

The runtime backend is Turso/libSQL. Google Sheets and CSV files may remain useful as optional import/admin workflows, but they are not the source used by the deployed app.

Core runtime tables:

- `bottles`
- `producers`
- `distilleries`
- `bottle_relationships`
- `release_watchlist`
- `personal_bottle_tags`
- `my_shelf`
- `tasting_notes`
- `store_finds`
- `sync_queue`

The original Google Sheets tab names map to these tables:

- `Bottles` -> `bottles`
- `Producers` -> `producers`
- `Distilleries` -> `distilleries`
- `BottleRelationships` -> `bottle_relationships`
- `MyShelf` -> `my_shelf`
- `TastingNotes` -> `tasting_notes`
- `StoreFinds` -> `store_finds`

### Bottles

Stores canonical bottle records.

| Column | Purpose |
| --- | --- |
| `id` | Stable bottle identifier |
| `name` | Bottle name |
| `brandFamily` | Brand family name when known |
| `style` | Bourbon, rye, wheated bourbon, finished rye, etc. |
| `proof` | Bottle proof |
| `ageStatement` | Age statement text |
| `msrp` | MSRP when known |
| `typicalPrice` | Typical observed shelf price |
| `mash_bill` | Display mash bill text when known |
| `mash_bill_family` | Known mash bill family, such as Mash Bill #1 |
| `mash_bill_type` | Discovery classification, such as Wheated Bourbon or High-Rye Bourbon |
| `corn_pct` | Optional corn percentage |
| `rye_pct` | Optional rye percentage |
| `wheat_pct` | Optional wheat percentage |
| `malted_barley_pct` | Optional malted barley percentage |
| `other_grain_pct` | Optional other grain percentage |
| `mash_bill_confidence` | High, Medium, Low, or Unknown |
| `mash_bill_source` | Source label or citation note for mash bill data |
| `mash_bill_notes` | Notes explaining uncertainty or context |
| `flavorTags` | Comma-separated tags |
| `notes` | General bottle notes |
| `active` | Whether the bottle should appear in normal browsing |

Template: `docs/google-sheets/bottles-template.csv` includes these Bottles columns plus example rows for exact and unknown mash bill data.

### BottleRelationships

Stores relationship data between bottles and entities. This is the most important modeling table.

| Column | Purpose |
| --- | --- |
| `id` | Stable relationship identifier |
| `bottleId` | Related bottle ID |
| `entityId` | Related producer, distillery, owner, bottler, source, or brand family ID |
| `relationshipType` | Producer, owner, distillery, bottled by, sourced from, brand family, contract distilled by |
| `confidence` | High, Medium, Low, or Unknown |
| `sourceNotes` | Short note explaining the evidence or uncertainty |
| `lastVerified` | Date this relationship was last checked |

### ReleaseWatchlist

Stores curated limited or upcoming releases separately from the main bottle catalog. This prevents Discovery from becoming a complete market database while still letting the app track releases that matter for producer, brand-family, mash-bill, and shopping context.

| Column | Purpose |
| --- | --- |
| `id` | Stable release identifier |
| `name` | Release name |
| `brand_family` | Related brand family |
| `style` | Bourbon, rye, wheated bourbon, etc. |
| `producer_id` | Related producer when already modeled |
| `related_bottle_id` | Existing catalog bottle family anchor when available |
| `release_year` | Release year |
| `expected_release_month` | Expected month when known |
| `proof` | Release proof when known |
| `age_statement` | Age statement when known |
| `msrp` | MSRP when known |
| `priority` | High, medium, or low watch priority |
| `status` | Expected, announced, released, or research |
| `source_name` | Source label |
| `source_url` | Source URL |
| `source_notes` | Short source context |
| `reason` | Why this release belongs on the curated watchlist |

### Producers

Stores producer-like entities. Internally, the app should treat producers, owners, bottlers, sources, and brand families as entities rather than assuming every entry is a distillery.

| Column | Purpose |
| --- | --- |
| `id` | Stable entity identifier |
| `name` | Entity name |
| `entityType` | Producer, owner, distillery, bottler, source, or brand family |
| `parentEntityId` | Optional parent entity |
| `location` | Entity location |
| `notes` | Entity notes |

### Distilleries

Stores distillery-specific records where a separate distillery tab is useful.

| Column | Purpose |
| --- | --- |
| `id` | Stable distillery identifier |
| `name` | Distillery name |
| `producerId` | Related producer or owner ID |
| `location` | Distillery location |
| `notes` | Distillery notes |

### MyShelf

Stores personal bottle state.

| Column | Purpose |
| --- | --- |
| `id` | Stable shelf entry identifier |
| `bottleId` | Related bottle ID |
| `status` | Tried, own, want, like, dislike, or avoid |
| `personalRating` | Personal rating |
| `ownedQuantity` | Number owned |
| `openBottle` | Whether a bottle is open |
| `favorite` | Whether this is a favorite |
| `notes` | Personal notes |

### TastingNotes

Stores tasting history and impressions.

| Column | Purpose |
| --- | --- |
| `id` | Stable tasting note identifier |
| `bottleId` | Related bottle ID |
| `date` | Tasting date |
| `rating` | Rating for this tasting |
| `nose` | Nose notes |
| `palate` | Palate notes |
| `finish` | Finish notes |
| `flavorTags` | Comma-separated flavor tags |
| `wouldBuyAgain` | Buy-again flag |
| `notes` | General tasting notes |

### StoreFinds

Stores shopping evaluations.

| Column | Purpose |
| --- | --- |
| `id` | Stable store-find identifier |
| `bottleName` | Bottle name typed in store mode |
| `matchedBottleId` | Matched canonical bottle ID when available |
| `storeName` | Store name |
| `price` | Shelf price |
| `proof` | Observed proof |
| `size` | Bottle size |
| `seenDate` | Date seen |
| `decision` | Buy, consider, pass, research, or avoid |
| `notes` | Shopping notes |

## TypeScript Interfaces

Core shared types should live in `lib/types.ts`.

```ts
export type Confidence = "High" | "Medium" | "Low" | "Unknown";

export type RelationshipType =
  | "producer"
  | "owner"
  | "distillery"
  | "bottled_by"
  | "sourced_from"
  | "brand_family"
  | "contract_distilled_by";

export type EntityType =
  | "producer"
  | "owner"
  | "distillery"
  | "bottler"
  | "source"
  | "brand_family";

export interface Bottle {
  id: string;
  name: string;
  brandFamily?: string;
  style?: string;
  proof?: number;
  ageStatement?: string;
  msrp?: number;
  typicalPrice?: number;
  mashBill?: string;
  mashBillFamily?: string;
  mashBillType?: string;
  cornPct?: number;
  ryePct?: number;
  wheatPct?: number;
  maltedBarleyPct?: number;
  otherGrainPct?: number;
  mashBillConfidence?: string;
  mashBillSource?: string;
  mashBillNotes?: string;
  flavorTags: string[];
  notes?: string;
  active: boolean;
}

export interface BottleRelationship {
  id: string;
  bottleId: string;
  entityId: string;
  relationshipType: RelationshipType;
  confidence: Confidence;
  sourceNotes?: string;
  lastVerified?: string;
}

export interface ProducerEntity {
  id: string;
  name: string;
  entityType: EntityType;
  parentEntityId?: string;
  location?: string;
  notes?: string;
}

export interface Distillery {
  id: string;
  name: string;
  producerId?: string;
  location?: string;
  notes?: string;
}

export type ShelfStatus =
  | "tried"
  | "own"
  | "want"
  | "like"
  | "dislike"
  | "avoid";

export interface ShelfEntry {
  id: string;
  bottleId: string;
  status: ShelfStatus;
  personalRating?: number;
  ownedQuantity?: number;
  openBottle?: boolean;
  favorite?: boolean;
  notes?: string;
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
```

## Data Access Approach

- Use Turso/libSQL from server-side code only.
- Store Turso credentials and app access tokens in environment variables.
- Keep DB client code inside `lib/db`.
- Keep catalog repository code inside `lib/data`.
- Use server components and route handlers for data loading.
- Add lightweight caching with Next.js `revalidate` or memoized fetch helpers.
- Treat Turso as the source of truth for runtime catalog data.
- Do not add Prisma; use raw SQL or lightweight query helpers.
- Cache catalog payloads in IndexedDB for mobile weak-signal use.
- Keep Google Sheets as optional import/admin workflow only.

Expected future environment variables:

```text
TURSO_DATABASE_URL=
TURSO_AUTH_TOKEN=
APP_ACCESS_TOKEN=
CATALOG_FALLBACK_TO_SEED=true
```

## Required Pages

### Home / Dashboard

Show recent shelf activity, wanted bottles, favorites, quick access to Store Mode, and useful relationship discoveries.

### Discover

Provide searchable and filterable bottle browsing by name, style, proof, price range, flavor tags, relationship entity, and confidence level.

### Bottle Detail

Show bottle metadata, personal shelf status, tasting notes, similar bottles, and a required "Who Makes This?" section.

The "Who Makes This?" section must show:

- Relationship type
- Entity name
- Entity type
- Confidence
- Source notes
- Last verified

### My Shelf

Track bottles that are tried, owned, wanted, liked, disliked, or avoided.

### Store Mode

Provide a fast mobile-first evaluation flow for liquor-store use. It should emphasize search, proof, price, known relationships, personal status, and quick decisions.

### Producer / Distillery Explorer

Search entities such as Heaven Hill, Buffalo Trace, Wild Turkey, Brown-Forman, Four Roses, MGP / Ross & Squibb, Willett, Bardstown Bourbon Company, or New Riff. Show connected bourbons and ryes grouped by relationship type.

## Recommendation Approach

Recommendations should start with a transparent scoring model, not hidden automation.

Factors:

- Personal ratings
- Matching flavor tags
- Shared producer, distillery, owner, bottler, source, or brand family
- Similar proof
- Similar price range
- Same or related style
- Avoid and dislike statuses should reduce or exclude recommendations

## Page Implementation Sequence

1. Scaffold the Next.js app with TypeScript and Tailwind.
2. Add shared types and the Google Sheets access layer.
3. Build placeholder routes for all required pages.
4. Build Home / Dashboard.
5. Build Discover.
6. Build Bottle Detail, including "Who Makes This?".
7. Build My Shelf.
8. Build Store Mode.
9. Build Producer / Distillery Explorer.
10. Add recommendation scoring.
11. Polish responsive behavior for laptop and mobile store use.

## Risks And Questions

- Google Sheets writes need careful row handling to avoid overwriting the wrong data.
- Relationship data may be incomplete, conflicting, or uncertain, so the UI must show confidence clearly.
- Some entities may appear both in `Producers` and `Distilleries`; the app should use a canonical entity model internally where practical.
- Store Mode should initially support quick capture and evaluation without external inventory or price APIs.
- Live Turso integration requires credential setup before deployment.

## Work On Later

- Add a refresh button to update the app with latest bourbon releases and pricing. This should remain future scope because it requires current external data sources and should not become a price tracking API integration unless explicitly approved.
- Add a dark mode toggle for Mac and Samsung phone use. Store the preference locally, apply it across navigation, cards, inputs, and mobile layouts, and smoke test both light and dark themes before enabling it by default.

## First Small Coding Task Recommendation

After this planning commit, scaffold the Next.js app with TypeScript and Tailwind, then add:

- Shared types in `lib/types.ts`
- Initial app shell layout
- Placeholder pages for the six required routes
- `.env.local.example` documenting required Google Sheets variables

Do not wire live Google Sheets reads until the sheet schema is confirmed.
