import { createClient } from "@libsql/client";
import "./load-env.ts";
import { seedReleaseWatchlist } from "../../lib/release-watchlist-data.ts";

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!url || (!authToken && !url.startsWith("file:"))) {
  throw new Error("Missing TURSO_DATABASE_URL or TURSO_AUTH_TOKEN.");
}

const client = createClient({ url, authToken });

await client.execute("DELETE FROM release_watchlist");

await client.batch(
  seedReleaseWatchlist.map((item) => ({
    sql: `
      INSERT INTO release_watchlist (
        id, name, brand_family, style, producer_id, related_bottle_id,
        release_year, expected_release_month, proof, age_statement, msrp,
        priority, status, source_name, source_url, source_notes, reason
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    args: [
      item.id,
      item.name,
      item.brandFamily ?? null,
      item.style ?? null,
      item.producerId ?? null,
      item.relatedBottleId ?? null,
      item.releaseYear,
      item.expectedReleaseMonth ?? null,
      item.proof ?? null,
      item.ageStatement ?? null,
      item.msrp ?? null,
      item.priority,
      item.status,
      item.sourceName,
      item.sourceUrl,
      item.sourceNotes ?? null,
      item.reason ?? null,
    ],
  })),
  "write",
);

const byPriority = seedReleaseWatchlist.reduce<Record<string, number>>((counts, item) => {
  counts[item.priority] = (counts[item.priority] ?? 0) + 1;
  return counts;
}, {});

console.log(
  JSON.stringify(
    {
      releaseWatchlistItems: seedReleaseWatchlist.length,
      byPriority,
    },
    null,
    2,
  ),
);
