#!/bin/sh
set -eu

MONGO_CONNECTION_URL="$(node --input-type=module -e '
  const password = process.env.MONGO_APP_PASSWORD;
  if (!password) throw new Error("MONGO_APP_PASSWORD is required");
  const database = encodeURIComponent(process.env.MONGO_DATABASE || "dev");
  const username = encodeURIComponent(process.env.MONGO_APP_USERNAME || "app");
  process.stdout.write(`mongodb://${username}:${encodeURIComponent(password)}@mongodb:27017/${database}?authSource=${database}`);
')"
export MONGO_CONNECTION_URL

exec "$@"
