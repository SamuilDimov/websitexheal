FROM node:22-bookworm-slim AS build
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY . .
ENV NODE_ENV=production STRAPI_TELEMETRY_DISABLED=true
RUN npm run build

FROM node:22-bookworm-slim
ENV NODE_ENV=production STRAPI_TELEMETRY_DISABLED=true NODE_OPTIONS=--max-old-space-size=1400
WORKDIR /app
COPY --from=build --chown=node:node /app /app
RUN mkdir -p /data/public/uploads /app/database/migrations && chown -R node:node /data /app/database && chown node:node /app
USER node
EXPOSE 1337
CMD ["npm", "start"]
