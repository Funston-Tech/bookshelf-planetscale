import "server-only";
import { getDatabasePool } from "@/lib/database";
import { LibraryRepository } from "@/lib/library";

export function getLibrary(): LibraryRepository {
  return new LibraryRepository(getDatabasePool());
}
