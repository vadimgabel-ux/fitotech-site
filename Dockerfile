FROM node:22-alpine AS build
WORKDIR /app
# better-sqlite3 needs Python + build tools to compile its native binding
RUN apk add --no-cache python3 make g++
COPY package.json package-lock.json* ./
RUN npm ci || npm install
COPY . .
# Google tag IDs are inlined into the HTML at build time, so they must be
# present in THIS stage (passed via compose `build.args`), not at runtime.
ARG PUBLIC_GA4_ID=""
ARG PUBLIC_GOOGLE_ADS_ID=""
ARG PUBLIC_ADS_LABELS="{}"
ENV PUBLIC_GA4_ID=$PUBLIC_GA4_ID \
    PUBLIC_GOOGLE_ADS_ID=$PUBLIC_GOOGLE_ADS_ID \
    PUBLIC_ADS_LABELS=$PUBLIC_ADS_LABELS
RUN npm run build

# Runtime: Astro Node standalone server (handles static + /api routes)
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=4321
COPY --from=build /app/dist ./dist
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/node_modules ./node_modules
# The shop uses a small SQLite file for orders — kept on a docker volume
RUN mkdir -p /var/lib/fitotech-shop
EXPOSE 4321
CMD ["node", "./dist/server/entry.mjs"]
