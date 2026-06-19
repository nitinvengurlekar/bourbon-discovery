"use client";

import { type FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Confidence, MyShelf, ShelfStatus } from "@/lib/types";
import type { DiscoverBottle, SeedSummary } from "@/lib/data/discovery";
import { formatLabel, formatPrice } from "@/lib/format";
import { getMashBillDisplay, getMashBillTags } from "@/lib/mash-bill";
import { loadCatalogWithCache, unlockCatalogAccess } from "@/lib/client/catalog-cache";
import { loadPersonalWithCache, setShelfStatusWithCache } from "@/lib/client/personal-cache";

interface DiscoverClientProps {
  bottles: DiscoverBottle[];
  producers: Array<{ id: string; name: string }>;
  styles: string[];
  summary: SeedSummary;
}

const confidenceOptions: Array<Confidence | "all"> = ["all", "High", "Medium", "Low", "Unknown"];

const shelfStatusOptions: Array<{ status: ShelfStatus; label: string }> = [
  { status: "tried", label: "Tried" },
  { status: "own", label: "Own" },
  { status: "want", label: "Want" },
  { status: "like", label: "Like" },
  { status: "dislike", label: "Dislike" },
  { status: "avoid", label: "Avoid" },
];

export function DiscoverClient({
  bottles: initialBottles,
  producers: initialProducers,
  styles: initialStyles,
  summary: initialSummary,
}: DiscoverClientProps) {
  const [bottles, setBottles] = useState(initialBottles);
  const [producers, setProducers] = useState(initialProducers);
  const [styles, setStyles] = useState(initialStyles);
  const [summary, setSummary] = useState(initialSummary);
  const [catalogSource, setCatalogSource] = useState<"server" | "network" | "cache">("server");
  const [needsAccess, setNeedsAccess] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [accessStatus, setAccessStatus] = useState<"idle" | "checking" | "unlocked" | "error">("idle");
  const [accessError, setAccessError] = useState("");
  const [shelfRecords, setShelfRecords] = useState<MyShelf[]>([]);
  const [personalSource, setPersonalSource] = useState<"network" | "cache" | "none">("none");
  const [personalError, setPersonalError] = useState("");
  const [savingStatusKey, setSavingStatusKey] = useState("");
  const [search, setSearch] = useState("");
  const [style, setStyle] = useState("all");
  const [producerId, setProducerId] = useState("all");
  const [confidence, setConfidence] = useState<Confidence | "all">("all");

  const applyCatalogPayload = useCallback((payload: {
    bottles: DiscoverBottle[];
    producers: Array<{ id: string; name: string }>;
    styles: string[];
    summary: SeedSummary;
  }) => {
    setBottles(payload.bottles);
    setProducers(payload.producers);
    setStyles(payload.styles);
    setSummary(payload.summary);
  }, []);

  const refreshPersonalState = useCallback(async () => {
    const { payload, source, needsAccess: personalNeedsAccess } = await loadPersonalWithCache();

    if (payload && source !== "none") {
      setShelfRecords(payload.shelfRecords);
      setPersonalSource(source);
      setPersonalError("");
      return;
    }

    setPersonalSource(source);
    if (personalNeedsAccess) {
      setPersonalError("Unlock catalog refresh to sync personal bottle statuses.");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    loadCatalogWithCache().then(({ payload, source, needsAccess: catalogNeedsAccess }) => {
      if (cancelled) {
        return;
      }

      if (!payload || source === "none") {
        setNeedsAccess(Boolean(catalogNeedsAccess));
        return;
      }

      applyCatalogPayload(payload);
      setCatalogSource(source);
      setNeedsAccess(Boolean(catalogNeedsAccess));
    });

    return () => {
      cancelled = true;
    };
  }, [applyCatalogPayload]);

  useEffect(() => {
    let cancelled = false;

    refreshPersonalState().catch(() => {
      if (!cancelled) {
        setPersonalError("Personal bottle statuses are unavailable right now.");
      }
    });

    return () => {
      cancelled = true;
    };
  }, [refreshPersonalState]);

  const handleUnlockCatalog = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!passcode.trim()) {
      setAccessError("Passcode required");
      setAccessStatus("error");
      return;
    }

    setAccessStatus("checking");
    setAccessError("");

    try {
      await unlockCatalogAccess(passcode);
      const { payload, source, needsAccess: catalogNeedsAccess } = await loadCatalogWithCache();

      if (payload && source !== "none") {
        applyCatalogPayload(payload);
        setCatalogSource(source);
      }

      setNeedsAccess(Boolean(catalogNeedsAccess));
      setAccessStatus("unlocked");
      setPasscode("");
      await refreshPersonalState();
    } catch {
      setAccessError("Passcode did not match");
      setAccessStatus("error");
    }
  };

  const shelfStatusesByBottleId = useMemo(() => {
    return shelfRecords.reduce((statusMap, record) => {
      const statuses = statusMap.get(record.bottleId) ?? new Set<ShelfStatus>();
      statuses.add(record.status);
      statusMap.set(record.bottleId, statuses);
      return statusMap;
    }, new Map<string, Set<ShelfStatus>>());
  }, [shelfRecords]);

  const handleToggleShelfStatus = async (bottleId: string, status: ShelfStatus) => {
    const statusKey = `${bottleId}-${status}`;
    const selected = shelfStatusesByBottleId.get(bottleId)?.has(status) ?? false;

    setSavingStatusKey(statusKey);
    setPersonalError("");

    try {
      const payload = await setShelfStatusWithCache({ bottleId, status, selected: !selected });
      setShelfRecords(payload.shelfRecords);
      setPersonalSource("network");
    } catch {
      setPersonalError("Could not save that bottle status.");
    } finally {
      setSavingStatusKey("");
    }
  };

  const filteredBottles = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return bottles.filter((bottle) => {
      const relationshipText = bottle.relationships
        .map((relationship) => `${relationship.entity?.name ?? ""} ${relationship.relationshipType}`)
        .join(" ")
        .toLowerCase();
      const searchableText = [
        bottle.name,
        bottle.brandFamily,
        bottle.style,
        bottle.flavorTags.join(" "),
        getMashBillDisplay(bottle),
        bottle.mashBillFamily,
        bottle.mashBillType,
        bottle.mashBillSource,
        bottle.mashBillNotes,
        getMashBillTags(bottle).join(" "),
        relationshipText,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = !normalizedSearch || searchableText.includes(normalizedSearch);
      const matchesStyle = style === "all" || bottle.style === style;
      const matchesProducer =
        producerId === "all" || bottle.relationships.some((relationship) => relationship.entityId === producerId);
      const matchesConfidence =
        confidence === "all" || bottle.relationships.some((relationship) => relationship.confidence === confidence);

      return matchesSearch && matchesStyle && matchesProducer && matchesConfidence;
    });
  }, [bottles, confidence, producerId, search, style]);

  return (
    <div className="space-y-6">
      <section className="grid gap-3 rounded border border-charcoal/10 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="space-y-1 text-sm">
          <span className="font-medium text-charcoal">Search</span>
          <input
            className="w-full rounded border border-charcoal/20 bg-paper px-3 py-2 text-base outline-none transition focus:border-copper"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Bottle, tag, producer"
            type="search"
            value={search}
          />
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-charcoal">Style</span>
          <select
            className="w-full rounded border border-charcoal/20 bg-paper px-3 py-2 text-base outline-none transition focus:border-copper"
            onChange={(event) => setStyle(event.target.value)}
            value={style}
          >
            <option value="all">All styles</option>
            {styles.map((styleOption) => (
              <option key={styleOption} value={styleOption}>
                {formatLabel(styleOption)}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-charcoal">Producer / Owner</span>
          <select
            className="w-full rounded border border-charcoal/20 bg-paper px-3 py-2 text-base outline-none transition focus:border-copper"
            onChange={(event) => setProducerId(event.target.value)}
            value={producerId}
          >
            <option value="all">All entities</option>
            {producers.map((producer) => (
              <option key={producer.id} value={producer.id}>
                {producer.name}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-charcoal">Confidence</span>
          <select
            className="w-full rounded border border-charcoal/20 bg-paper px-3 py-2 text-base outline-none transition focus:border-copper"
            onChange={(event) => setConfidence(event.target.value as Confidence | "all")}
            value={confidence}
          >
            {confidenceOptions.map((confidenceOption) => (
              <option key={confidenceOption} value={confidenceOption}>
                {confidenceOption === "all" ? "All confidence" : confidenceOption}
              </option>
            ))}
          </select>
        </label>
      </section>

      <div className="flex flex-col items-stretch gap-3 text-sm text-charcoal/70 sm:flex-row sm:items-center sm:justify-between">
        <p>
          Showing <span className="font-semibold text-charcoal">{filteredBottles.length}</span> of{" "}
          <span className="font-semibold text-charcoal">{summary.bottleCount}</span> bottles
          {catalogSource === "cache" ? <span className="ml-2 text-copper">cached</span> : null}
          {catalogSource === "network" ? <span className="ml-2 text-green-700">live</span> : null}
          {personalSource === "cache" ? <span className="ml-2 text-copper">personal cached</span> : null}
        </p>
        <button
          className="rounded border border-charcoal/15 px-3 py-2 text-charcoal transition hover:border-copper sm:self-auto"
          onClick={() => {
            setSearch("");
            setStyle("all");
            setProducerId("all");
            setConfidence("all");
          }}
          type="button"
        >
          Reset
        </button>
      </div>

      {needsAccess ? (
        <form
          className="grid gap-3 rounded border border-copper/30 bg-white p-4 text-sm shadow-sm sm:grid-cols-[1fr_auto]"
          onSubmit={handleUnlockCatalog}
        >
          <label className="space-y-1">
            <span className="font-medium text-charcoal">Catalog refresh passcode</span>
            <input
              autoComplete="current-password"
              className="w-full rounded border border-charcoal/20 bg-paper px-3 py-2 text-base outline-none transition focus:border-copper"
              onChange={(event) => setPasscode(event.target.value)}
              placeholder="Private passcode"
              type="password"
              value={passcode}
            />
            {accessError ? <span className="block text-xs font-medium text-red-700">{accessError}</span> : null}
          </label>
          <button
            className="self-end rounded bg-charcoal px-4 py-2 font-semibold text-paper transition hover:bg-copper disabled:cursor-not-allowed disabled:opacity-60"
            disabled={accessStatus === "checking"}
            type="submit"
          >
            {accessStatus === "checking" ? "Checking" : "Unlock"}
          </button>
        </form>
      ) : accessStatus === "unlocked" ? (
        <p className="rounded border border-green-700/20 bg-white px-4 py-3 text-sm font-medium text-green-800">
          Catalog refresh unlocked on this device.
        </p>
      ) : null}

      {personalError ? (
        <p className="rounded border border-copper/20 bg-white px-4 py-3 text-sm font-medium text-copper">
          {personalError}
        </p>
      ) : null}

      <section className="grid gap-4 lg:grid-cols-2">
        {filteredBottles.map((bottle) => (
          <article className="min-w-0 max-w-full rounded border border-charcoal/10 bg-white p-4 shadow-sm" key={bottle.id}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="break-words text-lg font-semibold leading-tight text-charcoal sm:text-xl">
                  <Link className="transition hover:text-copper" href={`/bottles/${bottle.id}`}>
                    {bottle.name}
                  </Link>
                </h2>
                <p className="text-sm text-charcoal/65">{bottle.brandFamily ?? "Unknown brand family"}</p>
              </div>
              <span className="shrink-0 rounded bg-rye/25 px-2 py-1 text-xs font-medium text-charcoal sm:text-sm">
                {formatLabel(bottle.style)}
              </span>
            </div>

            <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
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

            <div className="mt-4 flex flex-wrap gap-2">
              {bottle.flavorTags.map((tag) => (
                <span className="rounded border border-charcoal/10 px-2 py-1 text-xs text-charcoal/70" key={tag}>
                  {tag}
                </span>
              ))}
            </div>

            <div className="mt-4 border-t border-charcoal/10 pt-4">
              <p className="mb-2 text-xs font-semibold uppercase text-charcoal/60">My status</p>
              <div className="-mx-1 flex min-w-0 max-w-full gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:grid sm:grid-cols-6 sm:overflow-visible sm:px-0 sm:pb-0">
                {shelfStatusOptions.map((option) => {
                  const selected = shelfStatusesByBottleId.get(bottle.id)?.has(option.status) ?? false;
                  const statusKey = `${bottle.id}-${option.status}`;

                  return (
                    <button
                      aria-pressed={selected}
                      className={`min-h-10 min-w-20 whitespace-nowrap rounded border px-2 text-xs font-semibold transition sm:min-w-0 ${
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
            </div>

            <div className="mt-4 space-y-2 border-t border-charcoal/10 pt-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-charcoal">Who makes this?</p>
                <Link className="text-sm font-medium text-copper hover:text-charcoal" href={`/bottles/${bottle.id}`}>
                  Details
                </Link>
              </div>
              {bottle.relationships.map((relationship) => (
                <div className="flex flex-wrap items-center gap-2 text-sm text-charcoal/75" key={relationship.id}>
                  <span>{formatLabel(relationship.relationshipType)}</span>
                  <span className="text-charcoal/35">/</span>
                  <span className="font-medium text-charcoal">{relationship.entity?.name ?? "Unknown entity"}</span>
                  <span className="rounded bg-charcoal/5 px-2 py-1 text-xs">{relationship.confidence}</span>
                </div>
              ))}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
