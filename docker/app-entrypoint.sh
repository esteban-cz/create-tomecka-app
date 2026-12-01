#!/bin/sh
set -eu

MONGODB_URI="$(node --input-type=module -e '
  const database = encodeURIComponent(process.env.MONGO_DATABASE || "dev");
  const username = encodeURIComponent(process.env.MONGO_APP_USERNAME || "app");
  const password = process.env.MONGO_APP_PASSWORD;
  if (!password) throw new Error("MONGO_APP_PASSWORD is required");
  process.stdout.write(`mongodb://${username}:${encodeURIComponent(password)}@mongodb:27017/${database}?authSource=${database}`);
')"
export MONGODB_URI

exec "$@"
