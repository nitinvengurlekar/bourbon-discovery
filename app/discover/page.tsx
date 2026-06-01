import { DiscoverClient } from "@/app/discover/discover-client";
import { getDiscoverBottles, getDiscoverProducers, getDiscoverStyles, getSeedSummary } from "@/lib/data/discovery";

export default async function DiscoverPage() {
  const [bottles, producers, styles, summary] = await Promise.all([
    getDiscoverBottles(),
    getDiscoverProducers(),
    getDiscoverStyles(),
    getSeedSummary(),
  ]);

  return (
    <section className="space-y-6">
      <div className="space-y-4">
        <p className="text-sm font-medium uppercase text-copper">Discover</p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-charcoal">Discover Bottles</h1>
            <p className="mt-2 max-w-2xl text-charcoal/75">
              Search the starter bourbon and rye list by bottle, flavor tag, style, producer, owner, or relationship
              confidence.
            </p>
          </div>
          <div className="rounded border border-charcoal/10 bg-white px-3 py-2 text-sm text-charcoal/70">
            {summary.bottleCount} bottles / {summary.producerCount} entities / {summary.relationshipCount} links
          </div>
        </div>
      </div>

      <DiscoverClient bottles={bottles} producers={producers} styles={styles} summary={summary} />
    </section>
  );
}
