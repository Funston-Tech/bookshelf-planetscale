"use client";

import { useState, useTransition } from "react";
import { updateBookStatusAction } from "@/app/actions";
import { STATUSES, type Status } from "@/lib/types";

export function StatusSelect({
  bookId,
  initialStatus,
}: {
  bookId: number;
  initialStatus: Status;
}) {
  const [status, setStatus] = useState(initialStatus);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function updateStatus(nextStatus: Status) {
    const previousStatus = status;
    setStatus(nextStatus);
    setError(undefined);

    startTransition(async () => {
      const result = await updateBookStatusAction(bookId, nextStatus);
      if (result.error) {
        setStatus(previousStatus);
        setError(result.error);
      }
    });
  }

  return (
    <div className="mt-6">
      <div className="flex items-center gap-2">
        <select
          aria-label="Reading status"
          value={status}
          disabled={pending}
          onChange={(event) => updateStatus(event.target.value as Status)}
          className="rounded border border-gray-300 px-2 py-1 text-sm"
        >
          {STATUSES.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </div>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}
