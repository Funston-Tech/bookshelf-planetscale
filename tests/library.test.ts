import assert from "node:assert/strict";
import test from "node:test";
import type { RowDataPacket } from "mysql2/promise";
import { LibraryRepository } from "../lib/library";
import type { Book, Note } from "../lib/types";
import { applySqlFile } from "../scripts/sql";
import {
  createTestDatabase,
  resetTestDatabase,
} from "./test-database";

test("MySQL library CRUD and note relationships", async (t) => {
  const database = createTestDatabase();
  const library = new LibraryRepository(database);
  let firstBook: Book | null = null;
  let secondBook: Book | null = null;
  let firstNote: Note | null = null;
  let secondNote: Note | null = null;

  try {
    await resetTestDatabase(database);
    await database.query("DELETE FROM notes");
    await database.query("DELETE FROM books");

    await t.test("starts with an empty shelf", async () => {
      assert.deepEqual(await library.listBooks(), []);
    });

    await t.test("creates and reads books", async () => {
      firstBook = await library.createBook({
        title: "  A MySQL Book  ",
        author: "  Synthetic Author  ",
        status: "want-to-read",
      });
      secondBook = await library.createBook({
        title: "Another Book",
        author: "Another Author",
        status: "reading",
      });

      assert.equal(firstBook.title, "A MySQL Book");
      assert.equal(firstBook.author, "Synthetic Author");
      assert.equal(firstBook.rating, null);
      assert.ok(firstBook.addedAt.endsWith("Z"));
      assert.deepEqual(await library.getBook(firstBook.id), firstBook);
      assert.equal((await library.listBooks()).length, 2);
      assert.equal(await library.getBook(999_999), null);
    });

    await t.test("updates a status and a complete book record", async () => {
      assert.ok(firstBook);
      assert.equal(await library.updateBookStatus(firstBook.id, "reading"), true);

      firstBook = await library.updateBook(firstBook.id, {
        title: "A MySQL Book, Revised",
        author: "Synthetic Author",
        status: "finished",
        rating: 4,
      });
      assert.ok(firstBook);
      assert.equal(firstBook.title, "A MySQL Book, Revised");
      assert.equal(firstBook.status, "finished");
      assert.equal(firstBook.rating, 4);
      assert.equal(await library.updateBookStatus(firstBook.id, "finished"), true);
      assert.deepEqual(
        await library.updateBook(firstBook.id, {
          title: "A MySQL Book, Revised",
          author: "Synthetic Author",
          status: "finished",
          rating: 4,
        }),
        firstBook,
      );
      assert.equal(
        await library.updateBook(999_999, {
          title: "Missing",
          author: "Missing",
          status: "reading",
          rating: null,
        }),
        null,
      );
    });

    await t.test("creates, reads, and updates child notes", async () => {
      assert.ok(firstBook);
      firstNote = await library.createNote(firstBook.id, {
        body: "First child note",
        page: 12,
      });
      secondNote = await library.createNote(firstBook.id, {
        body: "Second child note",
        page: null,
      });

      assert.equal(firstNote.bookId, firstBook.id);
      assert.equal(secondNote.bookId, firstBook.id);
      assert.deepEqual(
        (await library.listNotes(firstBook.id)).map((note) => note.id),
        [firstNote.id, secondNote.id],
      );

      firstNote = await library.updateNote(firstNote.id, {
        body: "Updated child note",
        page: 99,
      });
      assert.ok(firstNote);
      assert.equal(firstNote.body, "Updated child note");
      assert.equal(firstNote.page, 99);
      assert.deepEqual(
        await library.updateNote(firstNote.id, {
          body: "Updated child note",
          page: 99,
        }),
        firstNote,
      );
      assert.equal(
        await library.updateNote(999_999, { body: "Missing", page: null }),
        null,
      );
    });

    await t.test("rejects a note whose parent book does not exist", async () => {
      assert.ok(firstBook);
      await assert.rejects(
        library.createNote(999_999, { body: "Orphan", page: null }),
      );
      assert.equal((await library.listNotes(firstBook.id)).length, 2);
    });

    await t.test("deletes notes and cascades book deletion to remaining notes", async () => {
      assert.ok(firstBook);
      assert.ok(firstNote);
      assert.ok(secondNote);
      assert.equal(await library.deleteNote(secondNote.id), true);
      assert.equal(await library.deleteNote(secondNote.id), false);
      assert.equal(await library.deleteBook(firstBook.id), true);
      assert.equal(await library.deleteBook(firstBook.id), false);
      assert.equal(await library.getBook(firstBook.id), null);

      const [rows] = await database.execute<RowDataPacket[]>(
        "SELECT COUNT(*) AS count FROM notes WHERE id = ?",
        [firstNote.id],
      );
      assert.equal(Number(rows[0].count), 0);
      assert.ok(secondBook);
      assert.deepEqual(await library.listNotes(secondBook.id), []);
    });

    await t.test("loads the synthetic seeds reproducibly without orphan rows", async () => {
      await resetTestDatabase(database);
      await applySqlFile(database, "db/seed.sql");

      assert.deepEqual(
        (await library.listBooks()).map((book) => book.id),
        [4, 3, 2, 1],
      );
      assert.equal((await library.listNotes(1)).length, 2);
      assert.equal((await library.listNotes(2)).length, 1);

      const [rows] = await database.execute<RowDataPacket[]>(
        `SELECT COUNT(*) AS count FROM notes
         LEFT JOIN books ON books.id = notes.book_id
         WHERE books.id IS NULL`,
      );
      assert.equal(Number(rows[0].count), 0);
    });
  } finally {
    await database.end();
  }
});
