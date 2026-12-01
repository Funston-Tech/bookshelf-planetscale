import type { Pool } from "mysql2/promise";
import { createDatabasePool } from "../lib/database";
import { applySqlFile } from "../scripts/sql";

function testDatabaseUrl(): string {
  const value = process.env.TEST_DATABASE_URL;
  if (!value) {
    throw new Error(
      "TEST_DATABASE_URL is required; tests delete every row in their database.",
    );
  }

  const url = new URL(value);
  const localHosts = new Set(["127.0.0.1", "localhost", "[::1]"]);
  const database = decodeURIComponent(url.pathname.replace(/^\//, ""));
  if (
    url.protocol !== "mysql:" ||
    !localHosts.has(url.hostname) ||
    database !== "bookshelf_test"
  ) {
    throw new Error(
      "TEST_DATABASE_URL must be a local mysql:// URL for the disposable bookshelf_test database.",
    );
  }

  return value;
}

export const TEST_DATABASE_URL = testDatabaseUrl();

export function createTestDatabase(): Pool {
  return createDatabasePool(TEST_DATABASE_URL);
}

export async function resetTestDatabase(database: Pool) {
  await applySqlFile(database, "db/schema.sql");
  await database.query("DELETE FROM notes");
  await database.query("DELETE FROM books");
  await applySqlFile(database, "db/seed.sql");
}
