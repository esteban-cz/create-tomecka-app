# syntax=docker/dockerfile:1

FROM node:26.14.0-bookworm-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS dependencies
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci

FROM dependencies AS development
COPY --chmod=0555 docker/app-entrypoint.sh /usr/local/bin/app-entrypoint.sh
RUN mkdir -p .next && chown node:node .next
ENV NODE_ENV=development
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=20s --start-period=60s --retries=5 \
  CMD ["node", "-e", "const http = require('node:http'); const req = http.get('http://127.0.0.1:3000/api/health', res => { res.resume(); process.exit(res.statusCode === 200 ? 0 : 1); }); req.on('error', () => process.exit(1)); req.setTimeout(15000, () => { req.destroy(); process.exit(1); });"]
ENTRYPOINT ["app-entrypoint.sh"]
CMD ["npm", "run", "next:dev", "--", "--hostname", "0.0.0.0"]

FROM base AS builder
COPY --from=dependencies /app/node_modules ./node_modules
COPY . .

# Public variables are embedded in the Next.js build. Never pass secrets here.
ARG NEXT_PUBLIC_BASE_URL=http://localhost:3000
ENV NEXT_PUBLIC_BASE_URL=$NEXT_PUBLIC_BASE_URL
RUN npm run next:build

FROM base AS runner
ENV NODE_ENV=production \
    HOSTNAME=0.0.0.0 \
    PORT=3000

COPY --chmod=0555 docker/app-entrypoint.sh /usr/local/bin/app-entrypoint.sh
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public

# Next.js needs a writable cache for image optimization and revalidation.
RUN mkdir -p .next/cache && chown -R node:node .next

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD ["node", "-e", "const http = require('node:http'); const req = http.get('http://127.0.0.1:3000/api/health', res => { res.resume(); process.exit(res.statusCode === 200 ? 0 : 1); }); req.on('error', () => process.exit(1)); req.setTimeout(4000, () => { req.destroy(); process.exit(1); });"]

ENTRYPOINT ["app-entrypoint.sh"]
CMD ["node", "server.js"]
