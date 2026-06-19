# InfraLearn — Cleanup Summary

## Phase 2: Dead Code Removal

### Removed Directories
- `src/hooks/` — duplicated `use-auth.ts` (inferior to `src/lib/hooks/use-auth.ts`)
- `src/actions/` — duplicated action wrappers (canonical in `src/lib/actions/`)
- `src/traversal/` — duplicated course-traversal (canonical in `src/lib/course-traversal.ts`)
- `src/auth/` — dead auth wrapper directory

### Removed Files
- `src/hooks/use-auth.ts` — inferior duplicate of `src/lib/hooks/use-auth.ts`
- Various stub files in dead directories

### Removed Duplicate Exports
- Instructor barrel (`src/lib/instructor/index.ts`) was missing re-exports for `createCourse`, `updateCourse`, `publishCourse`, `unpublishCourse`, `deleteCourse` — added from `./course-actions`

### Design Token Migration
- Replaced all hardcoded `zinc-*` Tailwind classes with design tokens:
  - `zinc-50` → `surface`
  - `zinc-100` → `surface-hover`
  - `zinc-200` → `border`
  - `zinc-500` → `muted`
  - `zinc-700` → `foreground`
  - `zinc-800` → `foreground`
  - `zinc-900` → `foreground`
  - `zinc-950` → `foreground`
  - Applied across dashboard layout, sidebar, navbar, and all components

### Type Fixes
- `src/components/ui/card.tsx` — empty `CardProps` interface → `type CardProps = HTMLAttributes<HTMLDivElement>` (ESLint `no-empty-object-type`)
- `src/motion/primitives/motion-primitives.tsx` — `slideVariants` replaced computed `[axis]` key with explicit `x`/`y` branches (TypeScript `Variant` type)
- `src/motion/primitives/motion-primitives.tsx` — `defaultTransition` ease type changed from `as unknown as number[]` → `[0, 0, 0.2, 1] as [number, number, number, number]` (framer-motion tuple requirement)

### API Fixes
- `src/app/api/ai/generate-course/route.ts` — `toDataStreamResponse()` → `toTextStreamResponse()` (Vercel AI SDK API change)

## Phase 4-5: Motion + AI Integration

### CSS → Motion Primitives Migration
- `src/app/(dashboard)/dashboard/page.tsx` — `animate-fade-in` div → `PageFadeIn` + `PageStagger` + `StaggerItem`
- `src/app/(dashboard)/courses/page.tsx` — `animate-fade-in` div → `PageFadeIn` + `PageStagger` + `StaggerItem`
- `src/app/(dashboard)/courses/[courseId]/page.tsx` — `animate-fade-in` div → `PageFadeIn`
- Remaining CSS `animate-fade-in` kept for: loading states, toast, modal, command-palette, empty-state, profile-form (lightweight UI-level animations, appropriate as CSS)

### Card Hover Enhancement
- `src/components/courses/course-card.tsx` — wrapped in `CardHover` from cinematic transitions
- `src/components/courses/course-card-link.tsx` — wrapped in `CardHover` from cinematic transitions

### AI Route Hardening
- Added feature flag check (`appConfig.features.aiCourseGeneration`)
- Added JSON parse error handling
- Added input validation (prompt required, non-empty, max 2000 chars)
- Added agent registry integration (course-generator agent registered on module load)
- Moved inline prompt to structured `systemPrompt` in agent definition
- Added agent availability check (503 if agent not registered)
