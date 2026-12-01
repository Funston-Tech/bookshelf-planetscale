import { STATUSES, type Status } from "./types";

export class LibraryInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LibraryInputError";
  }
}

export function requiredId(value: number, label = "Record"): number {
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new LibraryInputError(`${label} id must be a positive integer.`);
  }
  return value;
}

export function requiredText(
  value: string,
  label: string,
  maximumLength: number,
): string {
  const text = value.trim();
  if (!text) throw new LibraryInputError(`${label} is required.`);
  if (text.length > maximumLength) {
    throw new LibraryInputError(
      `${label} must be ${maximumLength} characters or fewer.`,
    );
  }
  return text;
}

export function requiredStatus(value: string): Status {
  if (!(STATUSES as readonly string[]).includes(value)) {
    throw new LibraryInputError("Choose a valid reading status.");
  }
  return value as Status;
}

export function optionalPage(value: number | null): number | null {
  if (value === null) return null;
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new LibraryInputError("Page must be a positive whole number.");
  }
  return value;
}

export function optionalRating(value: number | null): number | null {
  if (value === null) return null;
  if (!Number.isInteger(value) || value < 1 || value > 5) {
    throw new LibraryInputError("Rating must be a whole number from 1 to 5.");
  }
  return value;
}
