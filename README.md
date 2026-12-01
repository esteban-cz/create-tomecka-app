# Create Tomecka App

A Next.js starter with TypeScript, Tailwind CSS, shadcn/ui, and reusable layout
components. Docker Compose runs the app, MongoDB, and the Mongonaut database
browser.

## Local development

Install Docker with the Compose plugin and use the Node.js version in `.nvmrc`.
From the project directory, run `nvm use` if you manage Node.js with nvm, then run
`npm run dev`. Docker installs the app dependencies and starts Next.js with hot
reload. The first run creates a private `.env` with random credentials.

- App at [http://localhost:3000](http://localhost:3000)
- Mongonaut at [http://localhost:3030](http://localhost:3030), using
  `MONGONAUT_PASSWORD` from `.env`

Edit `APP_PORT` or `MONGONAUT_PORT` in `.env` to change the localhost ports. If
you change the app port, update `NEXT_PUBLIC_BASE_URL` to match.

| Command                    | Effect                                                                |
| -------------------------- | --------------------------------------------------------------------- |
| `npm run dev`              | Builds and starts the development stack, then follows the app logs.   |
| `npm run logs`             | Follows the app logs. Press Ctrl+C to exit the log stream.            |
| `npm run stop`             | Stops the stack and keeps its containers and data.                    |
| `npm run down`             | Removes the containers and networks and keeps the MongoDB data.       |
| `npm run db:backup`        | Saves a compressed database archive in the ignored `backups/` folder. |
| `npm run docker:dev:reset` | Removes the stack and its volumes, permanently deleting local data.   |

Keep `.env` with the corresponding database volumes. MongoDB applies the
initial credentials when it initializes an empty volume.

## Production build and smoke test

If the development stack is running, stop it with `npm run down`. Use the
following commands to run the production image locally and run the smoke test.

```bash
node docker/setup-env.mjs
docker compose -f compose.yaml -f compose.local.yaml up --build -d --wait --wait-timeout 180
npm run test:stack
```

The smoke test checks the homepage, MongoDB connectivity through `/api/health`,
and Mongonaut readiness. When finished, run
`docker compose -f compose.yaml -f compose.local.yaml down` to keep the data for
the next run.

For deployment, use `compose.yaml` and set `NEXT_PUBLIC_BASE_URL` to the public
app URL before building. The local override publishes the app and Mongonaut
ports on localhost for testing.

## Optional additions

The `estyxq` AddCN registry has optional shadcn items for robots and sitemap
(`robots-sitemap.json`), Better Auth (`better-auth.json`), mail (`mail.json`), and
PWA support (`pwa.json`). Run `npm ci` to install the local CLI. Set
`REGISTRY_ITEM_URL` in your shell to the item URL from your registry account and
pass it to the CLI.

```bash
npx shadcn add "$REGISTRY_ITEM_URL"
```

Review the files and dependencies added by the CLI. Keep registry credentials out
of tracked files.

## Before committing

From the project directory, install dependencies, generate the route types, and
run the local checks.

```bash
npm ci
npx next typegen
npm run check
```

`npm run check` runs ESLint and TypeScript. `npm run pre` formats the project,
runs the same checks, and audits npm dependencies. CI also runs the production
dependency audit and the Docker smoke test.
