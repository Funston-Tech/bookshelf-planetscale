"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getLibrary } from "./data";
import { LibraryInputError } from "@/lib/validation";

export type ActionState = { error?: string };

function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof LibraryInputError) return error.message;
  console.error(fallback, error);
  return fallback;
}

export async function createBookAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await getLibrary().createBook({
      title: String(formData.get("title") ?? ""),
      author: String(formData.get("author") ?? ""),
      status: String(formData.get("status") ?? "want-to-read"),
    });
  } catch (error) {
    return {
      error: errorMessage(error, "The book could not be saved. Try again."),
    };
  }

  revalidatePath("/");
  redirect("/");
}

export async function createNoteAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const bookId = Number(formData.get("bookId"));
  const pageValue = String(formData.get("page") ?? "").trim();

  try {
    await getLibrary().createNote(bookId, {
      body: String(formData.get("body") ?? ""),
      page: pageValue ? Number(pageValue) : null,
    });
  } catch (error) {
    return {
      error: errorMessage(error, "The note could not be saved. Try again."),
    };
  }

  revalidatePath(`/books/${bookId}`);
  return {};
}

export async function updateBookStatusAction(
  bookId: number,
  status: string,
): Promise<ActionState> {
  try {
    const updated = await getLibrary().updateBookStatus(bookId, status);
    if (!updated) return { error: "That book is no longer on the shelf." };
  } catch (error) {
    return {
      error: errorMessage(error, "The status could not be saved. Try again."),
    };
  }

  revalidatePath("/");
  revalidatePath(`/books/${bookId}`);
  return {};
}
