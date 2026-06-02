import { getTursoClient, hasTursoConfig } from "../db/client";
import type { MyShelf, PersonalBottleTag, ShelfStatus } from "../types";

type DbRow = Record<string, unknown>;

export interface ShelfStatusInput {
  bottleId: string;
  status: ShelfStatus;
  selected: boolean;
  notes?: string;
}

export interface PersonalTagInput {
  bottleId: string;
  tag: string;
  selected: boolean;
  notes?: string;
}

function requireTurso() {
  if (!hasTursoConfig()) {
    throw new Error("Missing Turso environment variables.");
  }
}

function valueAsString(value: unknown) {
  return typeof value === "string" && value.length ? value : undefined;
}

function valueAsNumber(value: unknown) {
  return typeof value === "number" ? value : undefined;
}

function valueAsBoolean(value: unknown) {
  return value === 1 || value === true;
}

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function shelfRecordId(bottleId: string, status: ShelfStatus) {
  return `shelf-${bottleId}-${status}`;
}

function personalTagId(bottleId: string, tag: string) {
  return `tag-${bottleId}-${slugify(tag)}`;
}

function mapShelfRecord(row: DbRow): MyShelf {
  return {
    id: String(row.id),
    bottleId: String(row.bottle_id),
    status: String(row.status) as ShelfStatus,
    personalRating: valueAsNumber(row.personal_rating),
    ownedQuantity: valueAsNumber(row.owned_quantity),
    openBottle: valueAsBoolean(row.open_bottle),
    favorite: valueAsBoolean(row.favorite),
    notes: valueAsString(row.notes),
    createdAt: valueAsString(row.created_at),
    updatedAt: valueAsString(row.updated_at),
  };
}

function mapPersonalTag(row: DbRow): PersonalBottleTag {
  return {
    id: String(row.id),
    bottleId: String(row.bottle_id),
    tag: String(row.tag),
    source: (valueAsString(row.source) ?? "manual") as PersonalBottleTag["source"],
    notes: valueAsString(row.notes),
    createdAt: valueAsString(row.created_at),
    updatedAt: valueAsString(row.updated_at),
  };
}

export async function getShelfRecords(): Promise<MyShelf[]> {
  requireTurso();

  const result = await getTursoClient().execute(
    "SELECT * FROM my_shelf ORDER BY updated_at DESC, bottle_id, status",
  );

  return result.rows.map((row) => mapShelfRecord(row as DbRow));
}

export async function getPersonalBottleTags(): Promise<PersonalBottleTag[]> {
  requireTurso();

  const result = await getTursoClient().execute(
    "SELECT * FROM personal_bottle_tags ORDER BY updated_at DESC, bottle_id, tag",
  );

  return result.rows.map((row) => mapPersonalTag(row as DbRow));
}

export async function setShelfStatus(input: ShelfStatusInput): Promise<MyShelf | undefined> {
  requireTurso();

  const id = shelfRecordId(input.bottleId, input.status);

  if (!input.selected) {
    await getTursoClient().execute({
      sql: "DELETE FROM my_shelf WHERE id = ?",
      args: [id],
    });
    return undefined;
  }

  await getTursoClient().execute({
    sql: `
      INSERT INTO my_shelf (id, bottle_id, status, notes, updated_at)
      VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(id) DO UPDATE SET
        notes = excluded.notes,
        updated_at = CURRENT_TIMESTAMP
    `,
    args: [id, input.bottleId, input.status, input.notes ?? null],
  });

  const result = await getTursoClient().execute({
    sql: "SELECT * FROM my_shelf WHERE id = ? LIMIT 1",
    args: [id],
  });

  return result.rows[0] ? mapShelfRecord(result.rows[0] as DbRow) : undefined;
}

export async function setPersonalBottleTag(input: PersonalTagInput): Promise<PersonalBottleTag | undefined> {
  requireTurso();

  const normalizedTag = input.tag.trim();
  if (!normalizedTag) {
    throw new Error("Tag is required.");
  }

  const id = personalTagId(input.bottleId, normalizedTag);

  if (!input.selected) {
    await getTursoClient().execute({
      sql: "DELETE FROM personal_bottle_tags WHERE id = ?",
      args: [id],
    });
    return undefined;
  }

  await getTursoClient().execute({
    sql: `
      INSERT INTO personal_bottle_tags (id, bottle_id, tag, source, notes, updated_at)
      VALUES (?, ?, ?, 'manual', ?, CURRENT_TIMESTAMP)
      ON CONFLICT(id) DO UPDATE SET
        notes = excluded.notes,
        updated_at = CURRENT_TIMESTAMP
    `,
    args: [id, input.bottleId, normalizedTag, input.notes ?? null],
  });

  const result = await getTursoClient().execute({
    sql: "SELECT * FROM personal_bottle_tags WHERE id = ? LIMIT 1",
    args: [id],
  });

  return result.rows[0] ? mapPersonalTag(result.rows[0] as DbRow) : undefined;
}
