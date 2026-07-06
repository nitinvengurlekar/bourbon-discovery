"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { DiscoverBottle } from "@/lib/data/discovery";
import type { MyShelf, PersonalBottleTag, ShelfStatus } from "@/lib/types";
import { loadPersonalWithCache, setShelfStatusWithCache } from "@/lib/client/personal-cache";
import { formatLabel, formatPrice } from "@/lib/format";

interface StoreModeClientProps {
  bottles: DiscoverBottle[];
}

const statusLabels: Record<ShelfStatus, string> = {
  tried: "Tried",
  own: "Own",
  want: "Want",
  like: "Like",
  dislike: "Dislike",
  avoid: "Avoid",
};

const statusPriority: ShelfStatus[] = ["avoid", "want", "own", "like", "tried", "dislike"];

const primaryStatusActions: Array<{ status: ShelfStatus; label: string }> = [
  { status: "want", label: "Want" },
  { status: "avoid", label: "Avoid" },
  { status: "tried", label: "Tried" },
];

const secondaryStatusActions: Array<{ status: ShelfStatus; label: string }> = [
  { status: "own", label: "Own" },
  { status: "like", label: "Like" },
  { status: "dislike", label: "Dislike" },
];

function buildStatusMap(records: MyShelf[]) {
  return records.reduce((statusMap, record) => {
    const statuses = statusMap.get(record.bottleId) ?? new Set<ShelfStatus>();
    statuses.add(record.status);
    statusMap.set(record.bottleId, statuses);
    return statusMap;
  }, new Map<string, Set<ShelfStatus>>());
}

function statusScore(statuses: Set<ShelfStatus> | undefined) {
  if (!statuses) {
    return statusPriority.length;
  }

  const firstPriorityIndex = statusPriority.findIndex((status) => statuses.has(status));
  return firstPriorityIndex === -1 ? statusPriority.length : firstPriorityIndex;
}

export function StoreModeClient({ bottles }: StoreModeClientProps) {
  const [search, setSearch] = useState("");
  const [shelfRecords, setShelfRecords] = useState<MyShelf[]>([]);
  const [personalTags, setPersonalTags] = useState<PersonalBottleTag[]>([]);
  const [personalSource, setPersonalSource] = useState<"network" | "cache" | "none">("none");
  const [personalError, setPersonalError] = useState("");
  const [savingStatusKey, setSavingStatusKey] = useState("");

  useEffect(() => {
    let cancelled = false;

    loadPersonalWithCache()
      .then(({ payload, source, needsAccess }) => {
        if (cancelled) {
          return;
        }

        if (payload && source !== "none") {
          setShelfRecords(payload.shelfRecords);
          setPersonalTags(payload.tags);
          setPersonalSource(source);
          return;
        }

        setPersonalSource(source);
        if (needsAccess) {
          setPersonalError("Unlock catalog refresh on Discover to sync personal statuses.");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPersonalError("Personal statuses are unavailable right now.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const shelfStatusesByBottleId = useMemo(() => buildStatusMap(shelfRecords), [shelfRecords]);

  const personalTagsByBottleId = useMemo(() => {
    return personalTags.reduce((tagMap, record) => {
      const tags = tagMap.get(record.bottleId) ?? [];
      tags.push(record.tag);
      tagMap.set(record.bottleId, tags);
      return tagMap;
    }, new Map<string, string[]>());
  }, [personalTags]);

  const filteredBottles = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return bottles
      .filter((bottle) => {
        if (!normalizedSearch) {
          return true;
        }

        const statuses = Array.from(shelfStatusesByBottleId.get(bottle.id) ?? [])
          .flatMap((status) => [status, statusLabels[status]])
          .join(" ");
        const personalTagText = (personalTagsByBottleId.get(bottle.id) ?? []).join(" ");
        const searchableText = [
          bottle.name,
          bottle.brandFamily,
          bottle.style,
          bottle.flavorTags.join(" "),
          statuses,
          personalTagText,
          bottle.relationships.map((relationship) => relationship.entity?.name ?? "").join(" "),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return searchableText.includes(normalizedSearch);
      })
      .sort((left, right) => {
        const leftScore = statusScore(shelfStatusesByBottleId.get(left.id));
        const rightScore = statusScore(shelfStatusesByBottleId.get(right.id));

        if (leftScore !== rightScore) {
          return leftScore - rightScore;
        }

        return left.name.localeCompare(right.name);
      });
  }, [bottles, personalTagsByBottleId, search, shelfStatusesByBottleId]);

  const isStatusSearch = Object.keys(statusLabels).includes(search.trim().toLowerCase());
  const hasPersonalData = shelfRecords.length > 0 || personalTags.length > 0;
  const hasSyncedPersonalData = personalSource !== "none";

  const handleToggleShelfStatus = async (bottleId: string, status: ShelfStatus) => {
    const statusKey = `${bottleId}-${status}`;
    const selected = shelfStatusesByBottleId.get(bottleId)?.has(status) ?? false;

    setSavingStatusKey(statusKey);
    setPersonalError("");

    try {
      const payload = await setShelfStatusWithCache({ bottleId, status, selected: !selected });
      setShelfRecords(payload.shelfRecords);
      setPersonalTags(payload.tags);
      setPersonalSource("network");
    } catch {
      setPersonalError("Could not save that bottle status. Unlock catalog refresh on this device, then try again.");
    } finally {
      setSavingStatusKey("");
    }
  };

  return (
    <section className="space-y-5">
      <div className="space-y-2">
        <p className="text-sm font-medium uppercase text-copper">In Store</p>
        <h1 className="text-3xl font-semibold text-charcoal">In Store</h1>
        <p className="max-w-2xl text-charcoal/75">
          Fast lookup for bottle decisions, with your Discover statuses carried over.
        </p>
      </div>

      <div className="sticky top-[57px] z-10 border-b border-charcoal/10 bg-paper py-3 sm:top-[73px]">
        <label className="space-y-1 text-sm">
          <span className="font-medium text-charcoal">Bottle search</span>
          <input
            className="w-full rounded border border-charcoal/20 bg-white px-3 py-3 text-base outline-none transition focus:border-copper"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search bottle, producer, tag, status"
            type="search"
            value={search}
          />
        </label>
      </div>

      <div className="flex flex-col items-start gap-2 text-sm text-charcoal/70 sm:flex-row sm:items-center sm:justify-between">
        <p>
          Showing <span className="font-semibold text-charcoal">{filteredBottles.length}</span> bottles
          {personalSource === "cache" ? <span className="ml-2 text-copper">personal cached</span> : null}
        </p>
        <Link className="font-medium text-copper hover:text-charcoal" href="/discover">
          Edit statuses
        </Link>
      </div>

      {personalError ? (
        <p className="rounded border border-copper/20 bg-white px-4 py-3 text-sm font-medium text-copper">
          {personalError}
        </p>
      ) : null}

      {isStatusSearch && !hasPersonalData ? (
        <p className="rounded border border-copper/20 bg-white px-4 py-3 text-sm text-charcoal/75">
          {hasSyncedPersonalData
            ? "No personal statuses are saved yet for this device. Add Want, Tried, Own, or Avoid from Discover."
            : "Status searches use your personal bottle data. Open Discover and unlock catalog refresh on this device to sync statuses like Want, Tried, Own, and Avoid."}
        </p>
      ) : null}

      <div className="grid gap-3">
        {filteredBottles.map((bottle) => {
          const statuses = Array.from(shelfStatusesByBottleId.get(bottle.id) ?? []);

          return (
            <article
              className="min-w-0 max-w-full overflow-hidden rounded border border-charcoal/10 bg-white p-4 shadow-sm"
              key={bottle.id}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="break-words text-lg font-semibold leading-tight text-charcoal">
                    <Link className="transition hover:text-copper" href={`/bottles/${bottle.id}`}>
                      {bottle.name}
                    </Link>
                  </h2>
                  <p className="mt-1 text-sm text-charcoal/65">{bottle.brandFamily ?? "Unknown brand family"}</p>
                </div>
                <span className="shrink-0 rounded bg-rye/25 px-2 py-1 text-xs font-medium text-charcoal">
                  {formatLabel(bottle.style)}
                </span>
              </div>

              <dl className="mt-3 grid grid-cols-3 gap-3 text-sm">
                <div>
                  <dt className="text-charcoal/55">Proof</dt>
                  <dd className="font-semibold text-charcoal">{bottle.proof ?? "Unknown"}</dd>
                </div>
                <div>
                  <dt className="text-charcoal/55">Price</dt>
                  <dd className="font-semibold text-charcoal">{formatPrice(bottle.typicalPrice)}</dd>
                </div>
                <div>
                  <dt className="text-charcoal/55">Age</dt>
                  <dd className="font-semibold text-charcoal">{bottle.ageStatement ?? "NAS"}</dd>
                </div>
              </dl>

              <div className="mt-3 flex flex-wrap gap-2">
                {statuses.length ? (
                  statuses.map((status) => (
                    <span
                      className={`rounded border px-2 py-1 text-xs font-semibold ${
                        status === "avoid"
                          ? "border-red-700/20 bg-red-50 text-red-800"
                          : "border-copper/25 bg-copper/10 text-charcoal"
                      }`}
                      key={status}
                    >
                      {statusLabels[status]}
                    </span>
                  ))
                ) : (
                  <span className="rounded border border-charcoal/10 px-2 py-1 text-xs text-charcoal/55">
                    No personal status
                  </span>
                )}
                {(personalTagsByBottleId.get(bottle.id) ?? []).map((tag) => (
                  <span className="rounded border border-charcoal/10 px-2 py-1 text-xs text-charcoal/65" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-4 border-t border-charcoal/10 pt-3">
                <p className="mb-2 text-xs font-semibold uppercase text-charcoal/60">Quick decision</p>
                <div className="grid grid-cols-3 gap-2">
                  {primaryStatusActions.map((option) => {
                    const selected = shelfStatusesByBottleId.get(bottle.id)?.has(option.status) ?? false;
                    const statusKey = `${bottle.id}-${option.status}`;

                    return (
                      <button
                        aria-pressed={selected}
                        className={`min-h-11 rounded border px-2 text-xs font-semibold transition ${
                          selected
                            ? "border-copper bg-copper text-white"
                            : "border-charcoal/15 bg-paper text-charcoal hover:border-copper"
                        } disabled:cursor-wait disabled:opacity-60`}
                        disabled={savingStatusKey === statusKey}
                        key={option.status}
                        onClick={() => void handleToggleShelfStatus(bottle.id, option.status)}
                        type="button"
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
                <details className="mt-2 rounded border border-charcoal/10 bg-paper/60">
                  <summary className="cursor-pointer list-none px-3 py-2 text-xs font-semibold text-charcoal/65">
                    More statuses
                  </summary>
                  <div className="grid grid-cols-3 gap-2 border-t border-charcoal/10 p-2">
                    {secondaryStatusActions.map((option) => {
                      const selected = shelfStatusesByBottleId.get(bottle.id)?.has(option.status) ?? false;
                      const statusKey = `${bottle.id}-${option.status}`;

                      return (
                        <button
                          aria-pressed={selected}
                          className={`min-h-10 rounded border px-2 text-xs font-semibold transition ${
                            selected
                              ? "border-copper bg-copper text-white"
                              : "border-charcoal/15 bg-white text-charcoal hover:border-copper"
                          } disabled:cursor-wait disabled:opacity-60`}
                          disabled={savingStatusKey === statusKey}
                          key={option.status}
                          onClick={() => void handleToggleShelfStatus(bottle.id, option.status)}
                          type="button"
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </details>
              </div>
            </article>
          );
        })}
      </div>

      {!filteredBottles.length ? (
        <p className="rounded border border-charcoal/10 bg-white px-4 py-5 text-sm text-charcoal/70">
          No bottles match this search.
        </p>
      ) : null}
    </section>
  );
}
