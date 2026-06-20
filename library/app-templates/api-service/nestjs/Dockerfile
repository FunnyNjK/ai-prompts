# syntax=docker/dockerfile:1

# --- Stage 1: build -----------------------------------------------------------
FROM node:22-slim AS build
WORKDIR /app

# Install deps first (cached unless lockfile changes).
COPY package.json package-lock.json ./
RUN npm ci

# Compile TypeScript to dist/.
COPY . .
RUN npm run build

# --- Stage 2: runtime ---------------------------------------------------------
FROM node:22-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production

# Production deps only.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Copy compiled output from the build stage.
COPY --from=build /app/dist ./dist

# Drop privileges (the node:slim image ships a non-root `node` user).
USER node

EXPOSE 3000
CMD ["node", "dist/main"]
