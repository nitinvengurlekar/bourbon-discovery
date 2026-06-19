import { seedReleaseWatchlist } from "../release-watchlist-data";
import type {
  BottleStyle,
  ReleaseWatchlistItem,
  ReleaseWatchlistPriority,
  ReleaseWatchlistStatus,
} from "../types";
import { getTursoClient, hasTursoConfig } from "../db/client";

type DbRow = Record<string, unknown>;

function valueAsString(value: unknown) {
  return typeof value === "string" && value.length ? value : undefined;
}

function valueAsNumber(value: unknown) {
  return typeof value === "number" ? value : undefined;
}

function mapReleaseWatchlistItem(row: DbRow): ReleaseWatchlistItem {
  return {
    id: String(row.id),
    name: String(row.name),
    brandFamily: valueAsString(row.brand_family),
    style: valueAsString(row.style) as BottleStyle | undefined,
    producerId: valueAsString(row.producer_id),
    relatedBottleId: valueAsString(row.related_bottle_id),
    releaseYear: Number(row.release_year),
    expectedReleaseMonth: valueAsString(row.expected_release_month),
    proof: valueAsNumber(row.proof),
    ageStatement: valueAsString(row.age_statement),
    msrp: valueAsNumber(row.msrp),
    priority: String(row.priority) as ReleaseWatchlistPriority,
    status: String(row.status) as ReleaseWatchlistStatus,
    sourceName: String(row.source_name),
    sourceUrl: String(row.source_url),
    sourceNotes: valueAsString(row.source_notes),
    reason: valueAsString(row.reason),
  };
}

export async function getReleaseWatchlistItems(): Promise<ReleaseWatchlistItem[]> {
  if (!hasTursoConfig()) {
    return seedReleaseWatchlist;
  }

  const result = await getTursoClient().execute(`
    SELECT *
    FROM release_watchlist
    ORDER BY
      CASE priority
        WHEN 'high' THEN 1
        WHEN 'medium' THEN 2
        ELSE 3
      END,
      release_year,
      expected_release_month,
      name
  `);

  return result.rows.map((row) => mapReleaseWatchlistItem(row as DbRow));
}
