# InfraLearn — Architecture Report

## Overview

InfraLearn is a digital infrastructure learning platform built on Next.js 16 + Supabase + Vercel AI SDK + Google Gemini. The architecture follows a feature-oriented directory structure with clear separation of concerns across 6 architectural layers.

## Directory Architecture

```
src/
├── ai/                    # AI layer — agents, orchestration, model client
│   ├── agents/            # Agent registry pattern (register, lookup, execute)
│   └── orchestration/     # Pipeline orchestration engine
├── app/                   # Next.js App Router (routes, layouts, pages)
│   ├── (auth)/            # Auth group: login, signup, verify-email
│   ├── (dashboard)/       # Dashboard group: dashboard, courses, lessons, profile
│   ├── api/               # API routes: AI generation, auth logout, OAuth callback
│   └── layout.tsx         # Root layout with AppProvider + ToastProvider
├── components/            # Shared UI components
│   ├── auth/              # Login/signup forms
│   ├── courses/           # Course cards, sidebar, progress bar, module list
│   ├── layout/            # Navbar, sidebar, command palette
│   ├── profile/           # Profile form
│   └── ui/                # Design system primitives (badge, button, card, modal, etc.)
├── core/                  # Bridge layer — config, providers, hooks, types, services
│   ├── config/            # app.config.ts (feature flags, limits, env)
│   ├── providers/         # AppProvider (context for feature flags)
│   └── hooks/             # useLoading
├── enterprise/            # Organization types, plan quotas
├── features/              # Feature barrels (public API surface for each domain)
│   ├── adaptive/          # Adaptive learning barrel
│   ├── analytics/         # Analytics barrel
│   ├── auth/              # Auth barrel
│   ├── courses/           # Courses barrel
│   ├── dashboard/         # Dashboard barrel
│   ├── learning/          # Learning barrel
│   ├── onboarding/        # Onboarding barrel
│   ├── organizations/     # Organizations barrel
│   ├── realtime/          # Realtime barrel
│   ├── streaming/         # Streaming barrel
│   └── ui/                # UI barrel
├── intelligence/          # Adaptive learning intelligence engine
├── lib/                   # Core business logic (Supabase, actions, hooks, utils)
│   ├── actions/           # Server actions (auth, courses, profile)
│   ├── hooks/             # useAuth (canonical)
│   ├── instructor/        # Instructor CRUD, authorization, validation
│   ├── supabase/          # Server/client/middleware Supabase clients
│   ├── utils/             # cn utility
│   └── validators/        # Input validators
├── motion/                # Motion system (framer-motion + lenis)
│   ├── cinematic/         # PageTransition, ModalTransition, CardHover, RevealOnScroll
│   ├── primitives/        # FadeIn, SlideIn, ScaleIn, StaggerContainer, variants
│   ├── smooth-scroll/     # Lenis SmoothScrollProvider
│   ├── visuals/           # ProgressGlow, SkeletonPulse, CountUp
│   └── wrappers/          # PageFadeIn, PageStagger, StaggerItem, PageCardHover
└── types/                 # TypeScript types (lms, database)
```

## Key Architectural Decisions

1. **Feature barrels are the public API surface** — `features/*/index.ts` re-exports from `lib/`, `components/`, `types/`. Old import paths still work for backward compatibility.
2. **`core/` is a bridge layer** — re-exports from `lib/` and `types/` for gradual migration to the new structure.
3. **Agent registry pattern** — AI agents are registered dynamically, looked up by capability, and the orchestration engine executes multi-step pipelines.
4. **Motion system is layered** — config → primitives → cinematic → wrappers. Server pages use `PageFadeIn`/`PageStagger`/`StaggerItem` client wrappers.
5. **Feature flags** — `AppProvider` + `appConfig.features` controls AI generation, adaptive learning, analytics, etc.

## Data Flow

```
User → Next.js Route → Server Component (Supabase query) → Client Component (interaction)
                                              ↓
                                      Server Actions (mutations)
                                              ↓
                                       Supabase Database
```

## API Routes

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/ai/generate-course` | POST | AI course generation (streamText → toTextStreamResponse) |
| `/api/auth/logout` | POST | Auth logout |
| `/auth/callback` | GET | OAuth callback |

## External Dependencies

- **Next.js 16.2.5** (Turbopack)
- **Supabase** (auth, database, storage)
- **Vercel AI SDK** (streamText, AI SDK core)
- **Google Gemini** (via @ai-sdk/google)
- **framer-motion** (via `motion` package)
- **lenis** (smooth scroll)
- **gsap** (available, not yet used in pages)
- **Radix UI** (underlying primitives for some UI components)
- **Tailwind CSS v4** (with `@theme inline` design tokens)

## File Count

121 TypeScript/TSX source files across the codebase.
