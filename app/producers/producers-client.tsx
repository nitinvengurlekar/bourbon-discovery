"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { FamilyTree } from "@/app/producers/family-tree";
import type { EntityExplorerRecord } from "@/lib/data/discovery";
import { formatLabel, formatPrice } from "@/lib/format";

interface ProducersClientProps {
  records: EntityExplorerRecord[];
}

export function ProducersClient({ records }: ProducersClientProps) {
  const [search, setSearch] = useState("");

  const filteredRecords = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    if (!normalizedSearch) {
      return records;
    }

    return records.filter((record) => {
      const distilleryText = record.distilleries.map((distillery) => distillery.name).join(" ");
      const bottleText = record.connections.map((connection) => connection.bottle.name).join(" ");
      const searchableText = [record.name, record.entityType, record.location, distilleryText, bottleText]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedSearch);
    });
  }, [records, search]);

  return (
    <div className="space-y-6">
      <section className="rounded border border-charcoal/10 bg-white p-4">
        <label className="space-y-1 text-sm">
          <span className="font-medium text-charcoal">Search entities or connected bottles</span>
          <input
            className="w-full rounded border border-charcoal/20 bg-paper px-3 py-2 text-base outline-none transition focus:border-copper"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Heaven Hill, Sazerac Rye, New Riff"
            type="search"
            value={search}
          />
        </label>
      </section>

      <p className="text-sm text-charcoal/70">
        Showing <span className="font-semibold text-charcoal">{filteredRecords.length}</span> of{" "}
        <span className="font-semibold text-charcoal">{records.length}</span> entities
      </p>

      <section className="space-y-4">
        {filteredRecords.map((record) => (
          <article className="rounded border border-charcoal/10 bg-white p-4 shadow-sm" key={record.id}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-charcoal">{record.name}</h2>
                <p className="mt-1 text-sm text-charcoal/65">
                  {formatLabel(record.entityType)} {record.location ? `/ ${record.location}` : ""}
                </p>
              </div>
              <div className="rounded bg-rye/20 px-3 py-2 text-sm font-medium text-charcoal">
                {record.connections.length} connected bottle{record.connections.length === 1 ? "" : "s"}
              </div>
            </div>

            {record.notes ? <p className="mt-3 max-w-3xl text-sm text-charcoal/75">{record.notes}</p> : null}

            {record.distilleries.length ? (
              <div className="mt-4">
                <p className="text-sm font-semibold text-charcoal">Distilleries</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {record.distilleries.map((distillery) => (
                    <span className="rounded border border-charcoal/10 px-2 py-1 text-xs text-charcoal/70" key={distillery.id}>
                      {distillery.name}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            <FamilyTree record={record} />

            <div className="mt-4 space-y-4 border-t border-charcoal/10 pt-4">
              {record.groupedConnections.map((group) => (
                <div key={group.relationshipType}>
                  <p className="text-sm font-semibold text-charcoal">{formatLabel(group.relationshipType)}</p>
                  <div className="mt-2 grid gap-2 md:grid-cols-2">
                    {group.connections.map(({ bottle, relationship }) => (
                      <Link
                        className="rounded border border-charcoal/10 bg-paper p-3 transition hover:border-copper"
                        href={`/bottles/${bottle.id}`}
                        key={relationship.id}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-charcoal">{bottle.name}</p>
                            <p className="text-sm text-charcoal/60">{formatLabel(bottle.style)}</p>
                          </div>
                          <span className="rounded bg-white px-2 py-1 text-xs font-medium text-charcoal">
                            {relationship.confidence}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-charcoal/70">
                          {bottle.proof ?? "Unknown"} proof / {formatPrice(bottle.typicalPrice)}
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
