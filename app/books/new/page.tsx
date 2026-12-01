"use client";

import Link from "next/link";
import { useActionState } from "react";
import { createBookAction, type ActionState } from "@/app/actions";

const initialState: ActionState = {};

export default function NewBookPage() {
  const [state, formAction, pending] = useActionState(
    createBookAction,
    initialState,
  );

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <Link href="/" className="text-sm underline">
        Back
      </Link>

      <h1 className="mt-6 text-2xl font-semibold">Add a book</h1>

      <form action={formAction} className="mt-6 space-y-3">
        <input
          name="title"
          placeholder="Title"
          required
          maxLength={200}
          className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
        />
        <input
          name="author"
          placeholder="Author"
          required
          maxLength={200}
          className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
        />
        <select
          name="status"
          defaultValue="want-to-read"
          className="rounded border border-gray-300 px-2 py-1 text-sm"
        >
          <option value="want-to-read">want-to-read</option>
          <option value="reading">reading</option>
          <option value="finished">finished</option>
        </select>
        {state.error ? (
          <p role="alert" className="text-sm text-red-600">
            {state.error}
          </p>
        ) : null}
        <div>
          <button
            type="submit"
            disabled={pending}
            className="text-sm underline disabled:no-underline"
          >
            {pending ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </main>
  );
}
