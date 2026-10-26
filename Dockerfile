FROM oven/bun:1.3.14 AS deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

FROM deps AS build
WORKDIR /app
COPY . .
ARG VITE_API_URL
ARG VITE_BETTER_AUTH_URL
RUN if [ -n "$VITE_API_URL" ] || [ -f .env.local ]; then \
      if [ -n "$VITE_API_URL" ]; then \
        printf 'VITE_API_URL=%s\nVITE_BETTER_AUTH_URL=%s\n' \
          "$VITE_API_URL" "${VITE_BETTER_AUTH_URL:-$VITE_API_URL}" > .env.production ; \
      else \
        cp .env.local .env.production ; \
      fi ; \
    fi
RUN bun run build

FROM oven/bun:1.3.14 AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8000

COPY --from=build /app/.output ./.output

EXPOSE 8000
CMD ["bun", ".output/server/index.mjs"]
