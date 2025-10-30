# Onboarding Service

Standalone Next.js 15 service for Lumina's user onboarding flow.

## Overview

This service extracts the onboarding experience from the main client application into an independent microservice, enabling:
- Independent deployment and scaling
- Server-side rendering for improved performance
- Dedicated monitoring and analytics
- Simplified main application

## Technology Stack

- **Next.js 15** - App Router with React Server Components
- **React 18** - UI framework
- **TypeScript** - Type-safe development
- **NextAuth.js v5** - Authentication with Keycloak OIDC
- **Vitest** - Unit testing
- **Playwright** - E2E testing

## Development

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Run tests
pnpm test

# Type checking
pnpm type-check

# Linting
pnpm lint
```

## Project Structure

```
apps/onboarding-service/
├── src/
│   └── app/              # Next.js App Router
│       ├── layout.tsx    # Root layout
│       ├── page.tsx      # Root redirect
│       ├── welcome/      # Step 1: Welcome
│       ├── profile/      # Step 2: Profile Setup
│       ├── concept/      # Step 3: Concept Introduction
│       ├── tutorial/     # Step 4: Interactive Tutorial
│       ├── goals/        # Step 5: Goals & Preferences
│       ├── preview/      # Step 6: Path Preview
│       └── complete/     # Step 7: Completion
├── package.json
├── tsconfig.json
├── next.config.js
└── README.md
```

## Environment Variables

See `.env.example` for required configuration.

## Documentation

- [Architecture](../../.kiro/specs/onboarding-nextjs-extraction/design.md)
- [Requirements](../../.kiro/specs/onboarding-nextjs-extraction/requirements.md)
- [Implementation Tasks](../../.kiro/specs/onboarding-nextjs-extraction/tasks.md)
