import { expect, test } from "@playwright/test";
import type { RowDataPacket } from "mysql2/promise";
import { createTestDatabase } from "./test-database";

test("browser writes persist to MySQL and keep notes attached to their book", async ({
  page,
}) => {
  const database = createTestDatabase();
  const title = "The Browser Book";
  const noteBody = "A note written through the browser";

  try {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Reading list" }),
    ).toBeVisible();
    await expect(page.getByText("Station Eleven", { exact: true })).toBeVisible();

    await page.getByRole("link", { name: "Add a book" }).click();
    await page.getByPlaceholder("Title").fill(title);
    await page.getByPlaceholder("Author").fill("Synthetic Browser Author");
    await page.locator('select[name="status"]').selectOption("reading");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await page.waitForURL((url) => url.pathname === "/");

    const bookRow = page.locator("li").filter({ hasText: title });
    await expect(bookRow).toContainText("Reading");
    await bookRow.getByRole("link").click();
    await expect(
      page.getByRole("heading", { name: title, exact: true }),
    ).toBeVisible();

    const [bookRows] = await database.execute<RowDataPacket[]>(
      "SELECT id FROM books WHERE title = ?",
      [title],
    );
    const bookId = Number(bookRows[0].id);
    expect(bookId).toBeGreaterThan(0);

    await page.getByPlaceholder("Add a note").fill(noteBody);
    await page.getByPlaceholder("Page").fill("123");
    await page.getByRole("button", { name: "Save note" }).click();
    await expect(
      page.getByRole("listitem").filter({ hasText: noteBody }),
    ).toBeVisible();
    await expect(page.getByText("p.123 —", { exact: true })).toBeVisible();

    await page.reload();
    await expect(
      page.getByRole("listitem").filter({ hasText: noteBody }),
    ).toBeVisible();

    const status = page.getByLabel("Reading status");
    await status.selectOption("finished");
    await expect
      .poll(async () => {
        const [rows] = await database.execute<RowDataPacket[]>(
          "SELECT status FROM books WHERE id = ?",
          [bookId],
        );
        return rows[0]?.status;
      })
      .toBe("finished");

    await page.reload();
    await expect(page.getByLabel("Reading status")).toHaveValue("finished");

    const [noteRows] = await database.execute<RowDataPacket[]>(
      "SELECT book_id AS bookId, body, page FROM notes WHERE body = ?",
      [noteBody],
    );
    expect(noteRows).toHaveLength(1);
    expect(Number(noteRows[0].bookId)).toBe(bookId);
    expect(Number(noteRows[0].page)).toBe(123);

    await page.goto("/");
    await expect(page.locator("li").filter({ hasText: title })).toContainText(
      "Finished",
    );
  } finally {
    await database.end();
  }
});
