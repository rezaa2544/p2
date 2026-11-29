FROM node:22-bookworm-slim

ARG M15_RUN_INSTANCE
LABEL io.payesh.m15-01.run="${M15_RUN_INSTANCE}"

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev \
  && mkdir -p /run/m15 /app/server/data /app/tools \
  && chmod 711 /run/m15 \
  && chmod 700 /app/server/data \
  && chown -R node:node /run/m15 /app/server /app/tools

COPY --chown=node:node server/ ./server/
COPY --chown=node:node authz/write-perms.json ./authz/write-perms.json
# ABAC policy is fail-closed load-bearing at import (server/sync.js:52 → server/abac.js:27
# throws ABAC_POLICY_UNREADABLE without it — 18-day CI red streak RCA, 2026-11-29).
COPY --chown=node:node authz/abac-policies.json ./authz/abac-policies.json
COPY --chown=node:node index.html USER_GUIDE.html account-deletion.html privacy.html ./
COPY --chown=node:node tools/m15-01-route-load.js ./tools/m15-01-route-load.js
ENV NODE_ENV=test
USER node
CMD ["node", "server/index.js"]
