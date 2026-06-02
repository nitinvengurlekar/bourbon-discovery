"use client";

import type { DiscoverBottle, SeedSummary } from "@/lib/data/discovery";
import type { Producer } from "@/lib/types";

const dbName = "bourbon-discovery";
const storeName = "catalog";
const catalogKey = "latest";
const accessTokenKey = "bourbon-app-access-token";

export interface CatalogPayload {
  bottles: DiscoverBottle[];
  producers: Array<Pick<Producer, "id" | "name">>;
  styles: string[];
  summary: SeedSummary;
  cachedAt: string;
}

export interface CatalogLoadResult {
  payload?: CatalogPayload;
  source: "network" | "cache" | "none";
  needsAccess?: boolean;
}

function openCatalogDb() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(dbName, 2);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(storeName)) {
        db.createObjectStore(storeName);
      }

      if (!db.objectStoreNames.contains("personal")) {
        db.createObjectStore("personal");
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function readCachedCatalog() {
  const db = await openCatalogDb();

  return new Promise<CatalogPayload | undefined>((resolve, reject) => {
    const transaction = db.transaction(storeName, "readonly");
    const store = transaction.objectStore(storeName);
    const request = store.get(catalogKey);

    request.onsuccess = () => resolve(request.result as CatalogPayload | undefined);
    request.onerror = () => reject(request.error);
  });
}

async function writeCachedCatalog(payload: CatalogPayload) {
  const db = await openCatalogDb();

  return new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(storeName, "readwrite");
    const store = transaction.objectStore(storeName);
    const request = store.put(payload, catalogKey);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

function getStoredAccessToken() {
  return window.localStorage.getItem(accessTokenKey);
}

export function setCatalogAccessToken(token: string) {
  window.localStorage.setItem(accessTokenKey, token);
}

export async function unlockCatalogAccess(passcode: string) {
  const response = await fetch("/api/access", {
    body: JSON.stringify({ passcode }),
    credentials: "same-origin",
    headers: { "content-type": "application/json" },
    method: "POST",
  });

  if (!response.ok) {
    throw new Error("Invalid passcode");
  }
}

export async function loadCatalogWithCache(): Promise<CatalogLoadResult> {
  let needsAccess = false;

  try {
    const token = getStoredAccessToken();
    const response = await fetch("/api/catalog", {
      credentials: "same-origin",
      headers: token ? { "x-app-access-token": token } : undefined,
    });

    if (response.ok) {
      const payload = (await response.json()) as CatalogPayload;
      await writeCachedCatalog(payload);
      return { payload, source: "network" };
    }

    needsAccess = response.status === 401;
  } catch {
    // Use the local cache below when the network or API is unavailable.
  }

  const cachedPayload = await readCachedCatalog();
  return cachedPayload ? { payload: cachedPayload, source: "cache", needsAccess } : { source: "none", needsAccess };
}
