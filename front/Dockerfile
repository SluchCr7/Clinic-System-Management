# ============================================================
# Stage 1: Dependencies
# ============================================================
FROM node:22-alpine AS deps

WORKDIR /app

COPY package.json package-lock.json ./

# Install ALL dependencies (including devDeps) needed for `next build`
RUN npm ci --ignore-scripts

# ============================================================
# Stage 2: Builder — compile TypeScript & generate .next/standalone
# ============================================================
FROM node:22-alpine AS builder

WORKDIR /app

# Copy node_modules from deps stage
COPY --from=deps /app/node_modules ./node_modules

# Copy source
COPY . .

# NEXT_PUBLIC_* vars are baked into the JS bundle at build time.
# We pass a placeholder here; the real value is supplied at runtime
# via the override technique in next.config.ts (or via entrypoint).
# Because this project uses `output: "standalone"`, NEXT_PUBLIC vars
# that reference browser-side URLs must be provided at build time OR
# handled with runtime config. We provide the Docker-service-name-safe
# value so the SSR side works; browser requests use the same value
# (the user MUST set NEXT_PUBLIC_API_URL to a URL reachable from the
# browser, i.e. http://<host-ip-or-domain>:3001).
ARG NEXT_PUBLIC_API_URL=http://localhost:3001/api
ARG NEXT_PUBLIC_API_URL_SOCKET=http://localhost:3001

ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL_SOCKET=$NEXT_PUBLIC_API_URL_SOCKET

# Disable Next.js telemetry during build
ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

# ============================================================
# Stage 3: Production runner — only standalone output
# ============================================================
FROM node:22-alpine AS runner

RUN apk add --no-cache dumb-init

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Non-root user
RUN addgroup -S clinic && adduser -S clinic -G clinic

# Copy the minimal standalone server produced by Next.js
COPY --from=builder --chown=clinic:clinic /app/.next/standalone ./
COPY --from=builder --chown=clinic:clinic /app/.next/static ./.next/static
COPY --from=builder --chown=clinic:clinic /app/public ./public

USER clinic

EXPOSE 3000

# Health check — Next.js standalone server listens on PORT (default 3000)
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD wget -qO- http://localhost:3000/ || exit 1

ENTRYPOINT ["dumb-init", "--"]

# Next.js standalone entry point
CMD ["node", "server.js"]
