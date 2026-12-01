import { databasePoolFromEnvironment } from "./environment";
import { applySqlFile } from "./sql";

async function main() {
  const database = databasePoolFromEnvironment();
  try {
    await applySqlFile(database, "db/schema.sql");
    console.log("Reading-list schema is ready.");
  } finally {
    await database.end();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
