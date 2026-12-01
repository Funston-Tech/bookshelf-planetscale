import { loadEnvConfig } from "@next/env";
import type { Pool } from "mysql2/promise";
import { createDatabasePool } from "../lib/database";

loadEnvConfig(process.cwd());

export function databasePoolFromEnvironment(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("Set DATABASE_URL in the environment or .env.local first.");
  }

  return createDatabasePool(
    connectionString,
    process.env.DATABASE_SSL === "true",
  );
}
