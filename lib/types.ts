export const STATUSES = ["want-to-read", "reading", "finished"] as const;

export type Status = (typeof STATUSES)[number];

export type Book = {
  id: number;
  title: string;
  author: string;
  status: Status;
  rating: number | null;
  addedAt: string;
};

export type Note = {
  id: number;
  bookId: number;
  body: string;
  page: number | null;
  createdAt: string;
};

export const STATUS_LABELS: Record<Status, string> = {
  "want-to-read": "Want to read",
  reading: "Reading",
  finished: "Finished",
};
