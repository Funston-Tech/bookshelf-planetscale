import { createPool, type Pool, type PoolOptions } from "mysql2/promise";

export function createDatabasePool(
  connectionString: string,
  useTls = false,
): Pool {
  const url = new URL(connectionString);
  if (url.protocol !== "mysql:") {
    throw new Error("DATABASE_URL must be a mysql:// connection string.");
  }

  const database = decodeURIComponent(url.pathname.replace(/^\//, ""));
  if (!url.username || !database) {
    throw new Error("DATABASE_URL must include a user and database name.");
  }

  const options: PoolOptions = {
    host: url.hostname,
    port: url.port ? Number(url.port) : 3306,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database,
    connectionLimit: 5,
    maxIdle: 2,
    idleTimeout: 60_000,
    enableKeepAlive: true,
    dateStrings: true,
    timezone: "Z",
    ssl: useTls
      ? { rejectUnauthorized: true, verifyIdentity: true, minVersion: "TLSv1.2" }
      : undefined,
  };

  return createPool(options);
}

const globalForDatabase = globalThis as typeof globalThis & {
  bookshelfPool?: Pool;
};

export function getDatabasePool(): Pool {
  if (!globalForDatabase.bookshelfPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL is required to read the reading list.");
    }

    globalForDatabase.bookshelfPool = createDatabasePool(
      connectionString,
      process.env.DATABASE_SSL === "true",
    );
  }

  return globalForDatabase.bookshelfPool;
}
