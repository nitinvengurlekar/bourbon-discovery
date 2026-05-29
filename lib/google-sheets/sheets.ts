import type {
  Bottle,
  BottleRelationship,
  Distillery,
  MyShelf,
  Producer,
  StoreFind,
  TastingNote,
} from "@/lib/types";

export async function getBottles(): Promise<Bottle[]> {
  return [];
}

export async function getBottleById(id: string): Promise<Bottle | undefined> {
  const bottles = await getBottles();
  return bottles.find((bottle) => bottle.id === id);
}

export async function getShelfRecords(): Promise<MyShelf[]> {
  return [];
}

export async function getTastingNotes(): Promise<TastingNote[]> {
  return [];
}

export async function getDistilleries(): Promise<Distillery[]> {
  return [];
}

export async function getProducers(): Promise<Producer[]> {
  return [];
}

export async function getBottleRelationships(): Promise<BottleRelationship[]> {
  return [];
}

export async function getStoreFinds(): Promise<StoreFind[]> {
  return [];
}

export async function appendShelfRecord(record: MyShelf): Promise<MyShelf> {
  return record;
}

export async function updateShelfRecord(record: MyShelf): Promise<MyShelf> {
  return record;
}

export async function appendTastingNote(note: TastingNote): Promise<TastingNote> {
  return note;
}

export async function appendStoreFind(find: StoreFind): Promise<StoreFind> {
  return find;
}
