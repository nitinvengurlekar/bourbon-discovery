"use client";

import type { MyShelf, PersonalBottleTag, ShelfStatus } from "@/lib/types";

const dbName = "bourbon-discovery";
const storeName = "personal";
const personalKey = "latest";

export interface PersonalPayload {
  shelfRecords: MyShelf[];
  tags: PersonalBottleTag[];
  cachedAt: string;
}

export interface PersonalLoadResult {
  payload?: PersonalPayload;
  source: "network" | "cache" | "none";
  needsAccess?: boolean;
}

export interface ShelfStatusMutation {
  bottleId: string;
  status: ShelfStatus;
  selected: boolean;
  notes?: string;
}

export interface PersonalTagMutation {
  bottleId: string;
  tag: string;
  selected: boolean;
  notes?: string;
}

function openPersonalDb() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(dbName, 2);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains("catalog")) {
        db.createObjectStore("catalog");
      }

      if (!db.objectStoreNames.contains(storeName)) {
        db.createObjectStore(storeName);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function readCachedPersonal() {
  const db = await openPersonalDb();

  return new Promise<PersonalPayload | undefined>((resolve, reject) => {
    const transaction = db.transaction(storeName, "readonly");
    const store = transaction.objectStore(storeName);
    const request = store.get(personalKey);

    request.onsuccess = () => resolve(request.result as PersonalPayload | undefined);
    request.onerror = () => reject(request.error);
  });
}

async function writeCachedPersonal(payload: PersonalPayload) {
  const db = await openPersonalDb();

  return new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(storeName, "readwrite");
    const store = transaction.objectStore(storeName);
    const request = store.put(payload, personalKey);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

async function fetchJson<T>(path: string, init?: RequestInit) {
  const response = await fetch(path, {
    credentials: "same-origin",
    ...init,
    headers: {
      "content-type": "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const error = new Error(`Request failed with status ${response.status}`);
    error.name = response.status === 401 ? "Unauthorized" : "RequestError";
    throw error;
  }

  return (await response.json()) as T;
}

async function refreshPersonalFromNetwork() {
  const [shelfResponse, tagsResponse] = await Promise.all([
    fetchJson<{ shelfRecords: MyShelf[] }>("/api/personal/shelf"),
    fetchJson<{ tags: PersonalBottleTag[] }>("/api/personal/tags"),
  ]);

  const payload: PersonalPayload = {
    shelfRecords: shelfResponse.shelfRecords,
    tags: tagsResponse.tags,
    cachedAt: new Date().toISOString(),
  };

  await writeCachedPersonal(payload);
  return payload;
}

export async function loadPersonalWithCache(): Promise<PersonalLoadResult> {
  let needsAccess = false;

  try {
    const payload = await refreshPersonalFromNetwork();
    return { payload, source: "network" };
  } catch (error) {
    needsAccess = error instanceof Error && error.name === "Unauthorized";
  }

  const cachedPayload = await readCachedPersonal();
  return cachedPayload ? { payload: cachedPayload, source: "cache", needsAccess } : { source: "none", needsAccess };
}

export async function setShelfStatusWithCache(input: ShelfStatusMutation) {
  await fetchJson("/api/personal/shelf", {
    body: JSON.stringify(input),
    method: "PATCH",
  });

  return refreshPersonalFromNetwork();
}

export async function setPersonalTagWithCache(input: PersonalTagMutation) {
  await fetchJson("/api/personal/tags", {
    body: JSON.stringify(input),
    method: "PATCH",
  });

  return refreshPersonalFromNetwork();
}
