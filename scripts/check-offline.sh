#!/bin/sh
set -eu

export COMPOSE_PROJECT_NAME=bookshelf-offline-check
export BOOKSHELF_MYSQL_PORT="${BOOKSHELF_MYSQL_PORT:-3307}"
export BOOKSHELF_MYSQL_DATABASE=bookshelf_test
export DATABASE_URL="mysql://bookshelf:bookshelf@127.0.0.1:${BOOKSHELF_MYSQL_PORT}/${BOOKSHELF_MYSQL_DATABASE}"
export TEST_DATABASE_URL="$DATABASE_URL"
export DATABASE_SSL=false

cleanup() {
  docker compose down --volumes --remove-orphans
}
trap cleanup EXIT INT TERM

docker compose up --detach --wait
npm run db:setup
npm run db:seed
npm run check
