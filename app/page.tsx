import Link from "next/link";
import { getDiscoverBottles, getEntityExplorerRecords, getSeedSummary } from "@/lib/data/discovery";

export default async function HomePage() {
  const summary = await getSeedSummary();
  const highConfidenceCount = (await getDiscoverBottles({
    confidence: "High",
  })).length;
  const entityRecords = await getEntityExplorerRecords();
  const topEntities = entityRecords
    .filter((record) => record.connections.length > 0)
    .sort((left, right) => right.connections.length - left.connections.length)
    .slice(0, 4);

  return (
    <section className="space-y-8">
      <div className="space-y-4">
        <p className="text-sm font-medium uppercase text-copper">Home</p>
        <h1 className="text-3xl font-semibold text-charcoal">Bourbon Discovery Dashboard</h1>
        <p className="max-w-2xl text-charcoal/75">
          Starter dashboard for exploring the seed bourbon list, relationship confidence, and connected producers.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded border border-charcoal/10 bg-white p-4">
          <p className="text-sm text-charcoal/55">Seed Bottles</p>
          <p className="mt-1 text-3xl font-semibold text-charcoal">{summary.bottleCount}</p>
        </div>
        <div className="rounded border border-charcoal/10 bg-white p-4">
          <p className="text-sm text-charcoal/55">Entities</p>
          <p className="mt-1 text-3xl font-semibold text-charcoal">{summary.producerCount}</p>
        </div>
        <div className="rounded border border-charcoal/10 bg-white p-4">
          <p className="text-sm text-charcoal/55">Relationships</p>
          <p className="mt-1 text-3xl font-semibold text-charcoal">{summary.relationshipCount}</p>
        </div>
        <div className="rounded border border-charcoal/10 bg-white p-4">
          <p className="text-sm text-charcoal/55">High Confidence</p>
          <p className="mt-1 text-3xl font-semibold text-charcoal">{highConfidenceCount}</p>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <Link className="rounded border border-charcoal/10 bg-white p-4 shadow-sm transition hover:border-copper" href="/discover">
          <p className="text-sm font-medium uppercase text-copper">Discover</p>
          <h2 className="mt-2 text-2xl font-semibold text-charcoal">Search Bottles</h2>
          <p className="mt-2 text-sm text-charcoal/70">Filter by style, producer, confidence, and flavor tags.</p>
        </Link>
        <Link className="rounded border border-charcoal/10 bg-white p-4 shadow-sm transition hover:border-copper" href="/producers">
          <p className="text-sm font-medium uppercase text-copper">Explorer</p>
          <h2 className="mt-2 text-2xl font-semibold text-charcoal">Trace Producers</h2>
          <p className="mt-2 text-sm text-charcoal/70">
            See which bottles connect to producers, owners, and distilleries.
          </p>
        </Link>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-charcoal">Most Connected Entities</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {topEntities.map((entity) => (
            <Link
              className="rounded border border-charcoal/10 bg-white p-4 transition hover:border-copper"
              href="/producers"
              key={entity.id}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-charcoal">{entity.name}</p>
                  <p className="text-sm text-charcoal/60">{entity.location ?? "Location unknown"}</p>
                </div>
                <span className="rounded bg-rye/20 px-2 py-1 text-xs font-medium text-charcoal">
                  {entity.connections.length} links
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </section>
  );
}
