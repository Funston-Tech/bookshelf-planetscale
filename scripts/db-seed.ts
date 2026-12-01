import { databasePoolFromEnvironment } from "./environment";
import { applySqlFile } from "./sql";

async function main() {
  const database = databasePoolFromEnvironment();
  try {
    await applySqlFile(database, "db/seed.sql");
    console.log("Synthetic books and notes were added.");
  } finally {
    await database.end();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
