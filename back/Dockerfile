# ============================================================
# Stage 1: Dependencies — install production deps only
# ============================================================
FROM node:22-alpine AS deps

WORKDIR /app

# Copy only manifests to leverage Docker layer cache
COPY package.json package-lock.json ./

# Install production dependencies only (no devDeps, no nodemon, no jest)
RUN npm ci --omit=dev --ignore-scripts

# ============================================================
# Stage 2: Production runner
# ============================================================
FROM node:22-alpine AS runner

# Install dumb-init for proper signal handling inside containers
RUN apk add --no-cache dumb-init

WORKDIR /app

# Create a non-root user/group
RUN addgroup -S clinic && adduser -S clinic -G clinic

# Copy production node_modules from deps stage
COPY --from=deps /app/node_modules ./node_modules

# Copy application source (node_modules excluded via .dockerignore)
COPY . .

# Transfer ownership to non-root user
RUN chown -R clinic:clinic /app

USER clinic

# Backend listens on this port (matches PORT env var default)
EXPOSE 5000

# Health check — hits the /health endpoint added in index.js
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD wget -qO- http://localhost:5000/health || exit 1

# Use dumb-init as PID 1 to forward signals correctly
ENTRYPOINT ["dumb-init", "--"]

# Run with plain node (no nodemon) for production
CMD ["node", "index.js"]
