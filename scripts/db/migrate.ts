import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { createClient } from "@libsql/client";
import "./load-env.ts";

const migrationsDir = join(process.cwd(), "db", "migrations");
const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!url || (!authToken && !url.startsWith("file:"))) {
  throw new Error("Missing TURSO_DATABASE_URL or TURSO_AUTH_TOKEN.");
}

const client = createClient({ url, authToken });

const migrationFiles = (await readdir(migrationsDir))
  .filter((file) => file.endsWith(".sql"))
  .sort((left, right) => left.localeCompare(right));

for (const file of migrationFiles) {
  const sql = await readFile(join(migrationsDir, file), "utf-8");
  await client.executeMultiple(sql);
  console.log(`Applied ${file}`);
}

console.log(`Applied ${migrationFiles.length} migration files.`);
