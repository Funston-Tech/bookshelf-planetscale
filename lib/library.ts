import type {
  Pool,
  ResultSetHeader,
  RowDataPacket,
} from "mysql2/promise";
import type { Book, Note, Status } from "./types";
import {
  optionalPage,
  optionalRating,
  requiredId,
  requiredStatus,
  requiredText,
} from "./validation";

type BookRow = RowDataPacket & {
  id: number;
  title: string;
  author: string;
  status: Status;
  rating: number | null;
  addedAt: string;
};

type NoteRow = RowDataPacket & {
  id: number;
  bookId: number;
  body: string;
  page: number | null;
  createdAt: string;
};

export type CreateBookInput = {
  title: string;
  author: string;
  status: string;
};

export type UpdateBookInput = CreateBookInput & {
  rating: number | null;
};

export type NoteInput = {
  body: string;
  page: number | null;
};

const BOOK_COLUMNS = `
  id, title, author, status, rating,
  added_at AS addedAt
`;

const NOTE_COLUMNS = `
  id, book_id AS bookId, body, page,
  created_at AS createdAt
`;

function isoDate(value: string): string {
  return new Date(`${value.replace(" ", "T")}Z`).toISOString();
}

function toBook(row: BookRow): Book {
  return { ...row, addedAt: isoDate(row.addedAt) };
}

function toNote(row: NoteRow): Note {
  return { ...row, createdAt: isoDate(row.createdAt) };
}

export class LibraryRepository {
  constructor(private readonly database: Pool) {}

  async listBooks(): Promise<Book[]> {
    const [rows] = await this.database.execute<BookRow[]>(
      `SELECT ${BOOK_COLUMNS} FROM books ORDER BY added_at DESC, id DESC`,
    );
    return rows.map(toBook);
  }

  async getBook(id: number): Promise<Book | null> {
    requiredId(id, "Book");
    const [rows] = await this.database.execute<BookRow[]>(
      `SELECT ${BOOK_COLUMNS} FROM books WHERE id = ?`,
      [id],
    );
    return rows[0] ? toBook(rows[0]) : null;
  }

  async createBook(input: CreateBookInput): Promise<Book> {
    const title = requiredText(input.title, "Title", 200);
    const author = requiredText(input.author, "Author", 200);
    const status = requiredStatus(input.status);

    const [result] = await this.database.execute<ResultSetHeader>(
      "INSERT INTO books (title, author, status) VALUES (?, ?, ?)",
      [title, author, status],
    );
    const book = await this.getBook(result.insertId);
    if (!book) throw new Error("The new book could not be read back.");
    return book;
  }

  async updateBook(id: number, input: UpdateBookInput): Promise<Book | null> {
    requiredId(id, "Book");
    const title = requiredText(input.title, "Title", 200);
    const author = requiredText(input.author, "Author", 200);
    const status = requiredStatus(input.status);
    const rating = optionalRating(input.rating);

    await this.database.execute<ResultSetHeader>(
      `UPDATE books
       SET title = ?, author = ?, status = ?, rating = ?
       WHERE id = ?`,
      [title, author, status, rating, id],
    );
    return this.getBook(id);
  }

  async updateBookStatus(id: number, value: string): Promise<boolean> {
    requiredId(id, "Book");
    const status = requiredStatus(value);
    const [result] = await this.database.execute<ResultSetHeader>(
      "UPDATE books SET status = ? WHERE id = ?",
      [status, id],
    );
    return result.affectedRows > 0 || (await this.getBook(id)) !== null;
  }

  async deleteBook(id: number): Promise<boolean> {
    requiredId(id, "Book");
    const [result] = await this.database.execute<ResultSetHeader>(
      "DELETE FROM books WHERE id = ?",
      [id],
    );
    return result.affectedRows > 0;
  }

  async listNotes(bookId: number): Promise<Note[]> {
    requiredId(bookId, "Book");
    const [rows] = await this.database.execute<NoteRow[]>(
      `SELECT ${NOTE_COLUMNS}
       FROM notes WHERE book_id = ? ORDER BY created_at ASC, id ASC`,
      [bookId],
    );
    return rows.map(toNote);
  }

  async createNote(bookId: number, input: NoteInput): Promise<Note> {
    requiredId(bookId, "Book");
    const body = requiredText(input.body, "Note", 5000);
    const page = optionalPage(input.page);

    const [result] = await this.database.execute<ResultSetHeader>(
      "INSERT INTO notes (book_id, body, page) VALUES (?, ?, ?)",
      [bookId, body, page],
    );
    const [rows] = await this.database.execute<NoteRow[]>(
      `SELECT ${NOTE_COLUMNS} FROM notes WHERE id = ?`,
      [result.insertId],
    );
    if (!rows[0]) throw new Error("The new note could not be read back.");
    return toNote(rows[0]);
  }

  async updateNote(id: number, input: NoteInput): Promise<Note | null> {
    requiredId(id, "Note");
    const body = requiredText(input.body, "Note", 5000);
    const page = optionalPage(input.page);

    await this.database.execute<ResultSetHeader>(
      "UPDATE notes SET body = ?, page = ? WHERE id = ?",
      [body, page, id],
    );

    const [rows] = await this.database.execute<NoteRow[]>(
      `SELECT ${NOTE_COLUMNS} FROM notes WHERE id = ?`,
      [id],
    );
    return rows[0] ? toNote(rows[0]) : null;
  }

  async deleteNote(id: number): Promise<boolean> {
    requiredId(id, "Note");
    const [result] = await this.database.execute<ResultSetHeader>(
      "DELETE FROM notes WHERE id = ?",
      [id],
    );
    return result.affectedRows > 0;
  }
}
