# syntax=docker/dockerfile:1.4

# Stage 1: Base image with Node.js and pnpm
FROM node:lts-alpine AS base
RUN corepack enable && corepack prepare pnpm --activate
# Configure pnpm home and store for better Docker layer caching
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
RUN pnpm config set store-dir /pnpm/store

# Stage 2: Builder stage
FROM base AS builder
RUN apk update
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Generate a partial monorepo with a pruned lockfile for onboarding-service workspace
COPY . .
RUN pnpm dlx turbo prune @lumina/onboarding-service --docker

# Stage 3: Installer stage
FROM base AS installer
RUN apk update
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copy turbo.json and package files for better layer caching
COPY --from=builder /app/turbo.json ./turbo.json
COPY --from=builder /app/out/json/ .

# Fetch and install dependencies (without caching)
RUN pnpm fetch --frozen-lockfile && pnpm install --frozen-lockfile

# Build the project
COPY --from=builder /app/out/full/ .
RUN pnpm turbo run build --filter=@lumina/onboarding-service

# Stage 4: Production image
FROM node:lts-alpine AS production
ENV NODE_ENV=production
WORKDIR /app

# Install pnpm for production
RUN corepack enable && corepack prepare pnpm --activate

# Copy built Next.js application
COPY --from=installer /app/apps/onboarding-service/.next ./apps/onboarding-service/.next
COPY --from=installer /app/node_modules ./node_modules
COPY --from=installer /app/apps/onboarding-service/node_modules ./apps/onboarding-service/node_modules

# Copy workspace packages that are dependencies
COPY --from=installer /app/packages ./packages

# Copy necessary files from builder stage
COPY --from=builder /app/out/full/apps/onboarding-service/package.json ./apps/onboarding-service/package.json
COPY --from=builder /app/out/full/apps/onboarding-service/next.config.js ./apps/onboarding-service/next.config.js

# Copy instrumentation file for environment validation
COPY --from=builder /app/out/full/apps/onboarding-service/instrumentation.ts ./apps/onboarding-service/instrumentation.ts

EXPOSE 3000
WORKDIR /app/apps/onboarding-service
CMD ["pnpm", "start"]
