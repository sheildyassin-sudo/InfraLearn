# InfraLearn — Scalability Roadmap

## Current State

- **Build**: Passes cleanly (Next.js 16.2.5 Turbopack, TypeScript strict, all 13 routes)
- **Lint**: 2 pre-existing errors, 15 pre-existing warnings (none from new architecture)
- **Architecture**: 6-layer feature-oriented structure with agent registry, orchestration, motion, intelligence, enterprise, and core layers
- **Motion**: framer-motion primitives + cinematic transitions + Lenis smooth scroll integrated into key pages
- **AI**: Agent registry + orchestration engine, course generator registered with input validation + feature flag

## Short-Term (Next 2-4 Weeks)

### 1. Fix Pre-Existing Lint Issues
- `use-auth.ts:46` — `react-hooks/set-state-in-effect` (refactor `fetchUser()` to avoid cascading renders)
- `course-actions.ts:154` — `@typescript-eslint/no-explicit-any` (type the Supabase response properly)
- Remove unused vars in error.tsx, logout route, login-form, course-sidebar, module-list

### 2. Technical Debt Resolution
- **Dashboard inline Supabase queries** → extract to server actions (`src/lib/actions/courses.ts` already has `getUserCourses`, `getUserCourseProgress`)
- **EnrollForm direct Supabase call** → use `enrollInCourseAction` from `src/lib/actions/courses.ts`
- **`<img>` in course-card.tsx** → use `next/image` (like course-card-link.tsx already does)

### 3. Auth on AI Route
- Add Supabase auth check to `/api/ai/generate-course` — currently no auth required
- Add rate limiting (per-user, per-IP)

### 4. GSAP Integration
- `gsap` is installed but not used yet — integrate for scroll-triggered animations on marketing/landing pages
- Consider `ScrollTrigger` for parallax course detail headers

## Medium-Term (1-3 Months)

### 5. Feature Barrels Population
- Feature barrels (`features/*/index.ts`) currently re-export from existing locations
- Gradually migrate logic INTO feature directories with self-contained modules
- Each feature becomes independently testable and tree-shakeable

### 6. Intelligence Engine Activation
- `src/intelligence/engine.ts` is architecture-ready
- Connect to Supabase for learning progress data
- Implement adaptive learning algorithms (spaced repetition, difficulty scaling)
- Toggle via `appConfig.features.adaptiveLearning`

### 7. Enterprise Features
- Organization CRUD via `src/enterprise/organization.ts`
- Plan quotas enforcement (free/pro/enterprise)
- Multi-tenancy with Row Level Policies in Supabase

### 8. Realtime
- Supabase Realtime for live progress tracking
- Toggle via `appConfig.features.realtime`
- Use cases: collaborative learning, live instructor dashboard

## Long-Term (3-6 Months)

### 9. Multi-Agent Orchestration
- Course generation pipeline: outline agent → content agent → quiz agent → review agent
- Use `src/ai/orchestration/engine.ts` Orchestrator class
- Parallel execution for independent steps, sequential for dependent steps

### 10. Streaming Features
- Server-sent events for real-time course generation progress
- Toggle via `appConfig.features.streaming`

### 11. Analytics
- Learning analytics pipeline
- Toggle via `appConfig.features.analytics`
- Track: time-on-task, completion rates, quiz scores, drop-off points

### 12. Performance
- Implement `React.memo` / `useMemo` for heavy components (lesson experience sidebar)
- Virtual scrolling for long module/lesson lists
- Image optimization pipeline (Supabase Storage transformations)
- Edge runtime for API routes where possible

### 13. Testing
- Unit tests for `lib/actions/`, `lib/course-traversal.ts`, `lib/instructor/`
- Integration tests for API routes
- E2E tests for critical paths (enrollment, lesson completion, course generation)
- Component tests for motion primitives
