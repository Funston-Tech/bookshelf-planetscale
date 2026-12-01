import { createTestDatabase, resetTestDatabase } from "./test-database";

export default async function globalSetup() {
  const database = createTestDatabase();
  try {
    await resetTestDatabase(database);
  } finally {
    await database.end();
  }
}
