import { createClient, type Client } from "@libsql/client";
import { getTursoConfig } from "../config";

let cachedClient: Client | undefined;

export function hasTursoConfig() {
  return Boolean(getTursoConfig());
}

export function createTursoClient() {
  const config = getTursoConfig();

  if (!config) {
    throw new Error("Missing Turso environment variables.");
  }

  return createClient({
    url: config.url,
    authToken: config.authToken,
  });
}

export function getTursoClient() {
  cachedClient ??= createTursoClient();
  return cachedClient;
}
