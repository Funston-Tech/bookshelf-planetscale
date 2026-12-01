"use client";

import { useActionState } from "react";
import { createNoteAction, type ActionState } from "@/app/actions";

const initialState: ActionState = {};

export function NoteForm({ bookId }: { bookId: number }) {
  const [state, formAction, pending] = useActionState(
    createNoteAction,
    initialState,
  );

  return (
    <form action={formAction} className="mt-6 space-y-2">
      <input type="hidden" name="bookId" value={bookId} />
      <textarea
        name="body"
        rows={3}
        placeholder="Add a note"
        required
        maxLength={5000}
        className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
      />
      <div className="flex items-center gap-2">
        <input
          type="number"
          name="page"
          placeholder="Page"
          min={1}
          step={1}
          className="w-24 rounded border border-gray-300 px-2 py-1 text-sm"
        />
        <button
          type="submit"
          disabled={pending}
          className="text-sm underline disabled:no-underline"
        >
          {pending ? "Saving…" : "Save note"}
        </button>
      </div>
      {state.error ? (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
