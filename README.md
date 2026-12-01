# Bookshelf

A small reading list for books I want to read, am reading, and have finished.
Each book can have notes with an optional page number.

Books and notes live in PlanetScale MySQL. Server Components read the library,
and Server Actions handle book creation, status changes, and note creation. The
`mysql2` pool runs only on the server, so database credentials are not sent to
the browser. MySQL is the system of record; the browser does not keep a second
copy of the library.

## Database setup

Install the locked dependencies and create a local environment file:

```bash
npm ci
cp .env.example .env.local
```

Create a PlanetScale database, then put its MySQL connection string in
`.env.local`:

```dotenv
DATABASE_URL=mysql://username:password@host/database
DATABASE_SSL=true
```

Replace every part of the example URL with the connection values from the
database. URL-encode special characters in the username or password. Keep TLS
enabled with `DATABASE_SSL=true`.

In the database's **Settings → General**, enable **Allow foreign key
constraints** and save the setting. This schema requires enforced foreign keys,
which PlanetScale supports in unsharded environments.

Apply the schema and, optionally, load the synthetic books and notes:

```bash
npm run db:setup
npm run db:seed
npm run dev
```

Open http://localhost:3000. `db:setup` creates the tables if they do not exist
using direct DDL. On a branch that requires deploy requests, submit
`db/schema.sql` through that schema-change flow instead. The seed command is
repeatable and is intended for a development database; it writes synthetic book
IDs 1–4 and note IDs 1–3. Seeding is not automatic.

The schema defines `notes.book_id` as a foreign key to `books.id`. Deleting a
book cascades to its notes, and MySQL rejects a note for a missing book. All
application values are passed as SQL parameters.

## Local MySQL

The included Compose file provides the same schema and query path without a
hosted database. Put these values in `.env.local`:

```dotenv
DATABASE_URL=mysql://bookshelf:bookshelf@127.0.0.1:3306/bookshelf
DATABASE_SSL=false
```

Then run:

```bash
docker compose up -d
npm run db:setup
npm run db:seed
npm run dev
```

The Compose database uses MySQL 8.4.7 and a named local volume. Stop it with
`docker compose down`; add `--volumes` to remove the local data as well.

## Checks

The credential-free check starts a disposable MySQL container on port 3307,
runs the complete check suite, and removes its container and volume afterward:

```bash
npx playwright install chromium
npm run check:offline
```

An existing Chromium-compatible browser can be used instead by setting
`PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to its executable. Set
`BOOKSHELF_MYSQL_PORT` if port 3307 is already in use. Port 3100 must be free
for the isolated browser-test server.

`check:offline` runs:

- The schema and synthetic-seed setup commands.
- ESLint and TypeScript.
- MySQL contract tests for book and note creation, reads, updates, deletes,
  rejected orphan notes, cascade deletion, and repeatable synthetic seeds.
- A Playwright browser flow covering seeded reads, adding a book, adding a
  note, changing status, reload persistence, list updates, and direct SQL
  verification of the note's `book_id`.
- A production Next.js build.

The workflow in `.github/workflows/ci.yml` runs this same check without hosted
database credentials. Direct test runs require `TEST_DATABASE_URL`; it must be
a local MySQL URL for a disposable database named exactly `bookshelf_test`.
The tests delete and reseed that database, and the URL guard refuses the
`bookshelf` development database and non-local hosts.

The final local run of `npm run check:offline` passed against MySQL 8.4.7,
using the installed Chrome executable for Playwright: 8 database tests and 1
browser test passed, followed by a successful production build.

A hosted PlanetScale instance was not available for these checks. Hosted TLS
authentication, applying the schema and seeds, and executing the application
queries and foreign-key cascade on PlanetScale remain untested. Those code
paths were exercised locally through the same `mysql2` pool, SQL files, Server
Components, and Server Actions.

## Files

- `db/schema.sql` — tables, constraints, indexes, and note foreign key
- `db/seed.sql` — repeatable synthetic books and child notes
- `lib/database.ts` — MySQL pool and TLS configuration
- `lib/library.ts` — parameterized book and note queries
- `app/data.ts` — server-only repository access
- `app/actions.ts` — validated browser write actions and route refreshes
- `app/page.tsx` — database-backed reading list
- `app/books/new` — add-a-book form
- `app/books/[id]` — book status and notes
- `tests/library.test.ts` — MySQL CRUD and relationship contract
- `tests/library.spec.ts` — browser persistence flow
