import { ProducersClient } from "@/app/producers/producers-client";
import { getEntityExplorerRecords, getSeedSummary } from "@/lib/data/discovery";

export default async function ProducersPage() {
  const [records, summary] = await Promise.all([getEntityExplorerRecords(), getSeedSummary()]);

  return (
    <section className="space-y-6">
      <div className="space-y-4">
        <p className="text-sm font-medium uppercase text-copper">Explorer</p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-charcoal">Distilleries / Producers</h1>
            <p className="mt-2 max-w-2xl text-charcoal/75">
              Search the starter entities and see connected bourbons grouped by relationship type.
            </p>
          </div>
          <div className="rounded border border-charcoal/10 bg-white px-3 py-2 text-sm text-charcoal/70">
            {summary.producerCount} entities / {summary.distilleryCount} distilleries
          </div>
        </div>
      </div>

      <ProducersClient records={records} />
    </section>
  );
}
