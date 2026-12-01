import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Pool } from "mysql2/promise";

export async function applySqlFile(pool: Pool, relativePath: string) {
  const file = await readFile(path.resolve(process.cwd(), relativePath), "utf8");
  const statements = file
    .split("\n")
    .filter((line) => !line.trimStart().startsWith("--"))
    .join("\n")
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean);

  for (const statement of statements) {
    await pool.query(statement);
  }
}
