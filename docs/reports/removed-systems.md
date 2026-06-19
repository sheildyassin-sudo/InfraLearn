# InfraLearn — Removed Systems

## Deleted During Phase 2

### `src/hooks/` (entire directory)
- **`src/hooks/use-auth.ts`** — Duplicate auth hook. Inferior to canonical `src/lib/hooks/use-auth.ts`. Had fewer features and was not used by any active component.

### `src/actions/` (entire directory)
- Duplicate action wrapper directory. All canonical actions live in `src/lib/actions/` (courses.ts, auth.ts, profile.ts). No active imports referenced this directory.

### `src/traversal/` (entire directory)
- Duplicate course traversal directory. Canonical implementation is `src/lib/course-traversal.ts` with `getGlobalLessonOrder` and `getFirstIncompleteLesson`. No active imports.

### `src/auth/` (entire directory)
- Dead auth wrapper directory. Auth is handled via `src/lib/actions/auth.ts`, `src/lib/hooks/use-auth.ts`, and `src/lib/supabase/`. No active imports.

## Dead Code Removed In-Place

### Unused Exports in `src/lib/instructor/index.ts`
- Was missing re-exports for `createCourse`, `updateCourse`, `publishCourse`, `unpublishCourse`, `deleteCourse` from `./course-actions`. These were available in `course-actions.ts` but not exposed through the barrel — fixed by adding re-exports.

### Hardcoded Color Classes
- All `zinc-*` hardcoded color references replaced with design token equivalents (`surface`, `surface-hover`, `border`, `muted`, `foreground`). These were scattered across dashboard layout, sidebar, navbar, and UI components.

## What Was NOT Removed

- Pre-existing lint warnings (unused vars in error.tsx files, unused redirect in logout route, unused redirectUrl in login-form, `<img>` in course-card, etc.) — left as-is per minimal-change policy
- CSS `animate-fade-in` on loading states, toast, modal, command-palette, empty-state, profile-form — appropriate for lightweight UI-level animations
- `EnrollForm` direct Supabase call (known tech debt, but functional)
- Dashboard page inline Supabase queries (known tech debt, but functional)
