import Link from "next/link";
import { notFound } from "next/navigation";
import { getDiscoverBottleById, getDiscoverBottles } from "@/lib/data/discovery";
import { formatLabel, formatPrice } from "@/lib/format";
import { getMashBillDisplay, getMashBillTags } from "@/lib/mash-bill";

interface BottleDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export async function generateStaticParams() {
  const bottles = await getDiscoverBottles();

  return bottles.map((bottle) => ({
    id: bottle.id,
  }));
}

export default async function BottleDetailPage({ params }: BottleDetailPageProps) {
  const { id } = await params;
  const bottle = await getDiscoverBottleById(id);

  if (!bottle) {
    notFound();
  }

  const mashBillDisplay = getMashBillDisplay(bottle);
  const mashBillTags = getMashBillTags(bottle);

  return (
    <article className="space-y-8">
      <div className="space-y-4">
        <Link className="text-sm font-medium text-copper hover:text-charcoal" href="/discover">
          Back to Discover
        </Link>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase text-copper">{formatLabel(bottle.style)}</p>
            <h1 className="mt-2 text-3xl font-semibold text-charcoal">{bottle.name}</h1>
            <p className="mt-2 text-charcoal/70">{bottle.brandFamily ?? "Unknown brand family"}</p>
          </div>
          <div className="rounded border border-charcoal/10 bg-white px-3 py-2 text-sm text-charcoal/70">
            Seed detail record
          </div>
        </div>
      </div>

      <section className="grid gap-4 md:grid-cols-4">
        <div className="rounded border border-charcoal/10 bg-white p-4">
          <p className="text-sm text-charcoal/55">Proof</p>
          <p className="mt-1 text-2xl font-semibold text-charcoal">{bottle.proof ?? "Unknown"}</p>
        </div>
        <div className="rounded border border-charcoal/10 bg-white p-4">
          <p className="text-sm text-charcoal/55">Typical Price</p>
          <p className="mt-1 text-2xl font-semibold text-charcoal">{formatPrice(bottle.typicalPrice)}</p>
        </div>
        <div className="rounded border border-charcoal/10 bg-white p-4">
          <p className="text-sm text-charcoal/55">Age</p>
          <p className="mt-1 text-2xl font-semibold text-charcoal">{bottle.ageStatement ?? "NAS"}</p>
        </div>
        <div className="rounded border border-charcoal/10 bg-white p-4">
          <p className="text-sm text-charcoal/55">Style</p>
          <p className="mt-1 text-2xl font-semibold text-charcoal">{formatLabel(bottle.style)}</p>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-charcoal">Flavor Tags</h2>
        <div className="flex flex-wrap gap-2">
          {bottle.flavorTags.map((tag) => (
            <span className="rounded border border-charcoal/10 bg-white px-3 py-2 text-sm text-charcoal/70" key={tag}>
              {tag}
            </span>
          ))}
        </div>
      </section>

      <section className="rounded border border-charcoal/10 bg-white p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase text-copper">Discovery Metadata</p>
            <h2 className="mt-1 text-xl font-semibold text-charcoal">Mash Bill</h2>
          </div>
          <span className="w-fit rounded bg-charcoal/5 px-2 py-1 text-xs font-medium text-charcoal">
            {bottle.mashBillConfidence ?? "Unknown"}
          </span>
        </div>

        <dl className="mt-4 grid gap-4 text-sm md:grid-cols-3">
          <div>
            <dt className="text-charcoal/55">Mash Bill</dt>
            <dd className="mt-1 font-semibold text-charcoal">{mashBillDisplay}</dd>
          </div>
          <div>
            <dt className="text-charcoal/55">Family</dt>
            <dd className="mt-1 font-semibold text-charcoal">{bottle.mashBillFamily ?? "Unknown"}</dd>
          </div>
          <div>
            <dt className="text-charcoal/55">Type</dt>
            <dd className="mt-1 font-semibold text-charcoal">{bottle.mashBillType ?? "Unknown"}</dd>
          </div>
        </dl>

        {mashBillTags.length ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {mashBillTags.map((tag) => (
              <span className="rounded border border-charcoal/10 bg-paper px-2 py-1 text-xs text-charcoal/70" key={tag}>
                {tag}
              </span>
            ))}
          </div>
        ) : null}

        {bottle.mashBillSource || bottle.mashBillNotes ? (
          <div className="mt-4 space-y-2 border-t border-charcoal/10 pt-4 text-sm text-charcoal/70">
            {bottle.mashBillSource ? (
              <p>
                <span className="font-semibold text-charcoal">Source:</span> {bottle.mashBillSource}
              </p>
            ) : null}
            {bottle.mashBillNotes ? (
              <p>
                <span className="font-semibold text-charcoal">Notes:</span> {bottle.mashBillNotes}
              </p>
            ) : null}
          </div>
        ) : null}
      </section>

      <section className="space-y-4">
        <div>
          <p className="text-sm font-medium uppercase text-copper">Relationship Data</p>
          <h2 className="mt-1 text-2xl font-semibold text-charcoal">Who Makes This?</h2>
        </div>

        <div className="overflow-hidden rounded border border-charcoal/10 bg-white">
          <div className="hidden grid-cols-[1fr_1fr_1fr_1fr_2fr_1fr] gap-3 border-b border-charcoal/10 bg-paper px-4 py-3 text-sm font-semibold text-charcoal md:grid">
            <div>Relationship</div>
            <div>Entity</div>
            <div>Entity Type</div>
            <div>Confidence</div>
            <div>Source Notes</div>
            <div>Last Verified</div>
          </div>

          <div className="divide-y divide-charcoal/10">
            {bottle.relationships.map((relationship) => (
              <div
                className="grid gap-3 px-4 py-4 text-sm text-charcoal/75 md:grid-cols-[1fr_1fr_1fr_1fr_2fr_1fr]"
                key={relationship.id}
              >
                <div>
                  <p className="font-semibold text-charcoal md:hidden">Relationship</p>
                  {formatLabel(relationship.relationshipType)}
                </div>
                <div>
                  <p className="font-semibold text-charcoal md:hidden">Entity</p>
                  <span className="font-medium text-charcoal">{relationship.entity?.name ?? "Unknown entity"}</span>
                </div>
                <div>
                  <p className="font-semibold text-charcoal md:hidden">Entity Type</p>
                  {formatLabel(relationship.entity?.entityType)}
                </div>
                <div>
                  <p className="font-semibold text-charcoal md:hidden">Confidence</p>
                  <span className="rounded bg-charcoal/5 px-2 py-1 text-xs font-medium text-charcoal">
                    {relationship.confidence}
                  </span>
                </div>
                <div>
                  <p className="font-semibold text-charcoal md:hidden">Source Notes</p>
                  {relationship.sourceNotes ?? "No source notes yet."}
                </div>
                <div>
                  <p className="font-semibold text-charcoal md:hidden">Last Verified</p>
                  {relationship.lastVerified ?? "Unknown"}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {bottle.notes ? (
        <section className="rounded border border-charcoal/10 bg-white p-4">
          <h2 className="text-xl font-semibold text-charcoal">Notes</h2>
          <p className="mt-2 text-charcoal/75">{bottle.notes}</p>
        </section>
      ) : null}
    </article>
  );
}
