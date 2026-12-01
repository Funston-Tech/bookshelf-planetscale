import Link from "next/link";
import { getLibrary } from "@/app/data";
import { NoteForm } from "./note-form";
import { StatusSelect } from "./status-select";

export const dynamic = "force-dynamic";

export default async function BookPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const bookId = Number(id);
  const book = Number.isSafeInteger(bookId) && bookId > 0
    ? await getLibrary().getBook(bookId)
    : null;

  if (!book) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-12">
        <Link href="/" className="text-sm underline">
          Back
        </Link>
        <p className="mt-6 text-sm text-gray-500">That book is not on the shelf.</p>
      </main>
    );
  }

  const bookNotes = await getLibrary().listNotes(book.id);

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <Link href="/" className="text-sm underline">
        Back
      </Link>

      <h1 className="mt-6 text-2xl font-semibold">{book.title}</h1>
      <p className="text-gray-500">{book.author}</p>

      <StatusSelect
        key={`status-${book.id}`}
        bookId={book.id}
        initialStatus={book.status}
      />

      <h2 className="mt-10 text-lg font-medium">Notes</h2>
      {bookNotes.length === 0 ? (
        <p className="mt-2 text-sm text-gray-500">No notes yet.</p>
      ) : (
        <ul className="mt-2 space-y-3">
          {bookNotes.map((note) => (
            <li key={note.id} className="text-sm">
              {note.page ? (
                <span className="text-gray-500">p.{note.page} — </span>
              ) : null}
              {note.body}
            </li>
          ))}
        </ul>
      )}

      <NoteForm key={`notes-${book.id}`} bookId={book.id} />
    </main>
  );
}
