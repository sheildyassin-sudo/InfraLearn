# InfraLearn — Motion Strategy

## Philosophy

Motion should feel **intentional, responsive, and invisible**. Users should never wait for animation to complete before interacting. Motion should reinforce spatial relationships and state changes, never decorate.

## Layered Architecture

```
motion.config.ts          ← Single source of truth (tokens)
    ↓
primitives/               ← Building blocks (FadeIn, SlideIn, ScaleIn, StaggerContainer)
    ↓
cinematic/                ← Composed experiences (PageTransition, ModalTransition, CardHover, RevealOnScroll)
    ↓
visuals/                  ← Data visualization effects (ProgressGlow, SkeletonPulse, CountUp)
    ↓
wrappers/                 ← Server-safe client wrappers (PageFadeIn, PageStagger, StaggerItem, PageCardHover)
    ↓
smooth-scroll/            ← Lenis integration (SmoothScrollProvider)
```

## Token System

All motion values flow from `motion.config.ts`. No hardcoded durations, easings, or distances anywhere in motion components. This ensures:
- Global adjustments (e.g., "make everything 20% faster") change one file
- Consistent feel across all animated elements
- Easy A/B testing of motion parameters

## Current Integration

| Page/Component | Motion Used |
|----------------|-------------|
| Dashboard | PageFadeIn + PageStagger + StaggerItem |
| Courses list | PageFadeIn + PageStagger + StaggerItem |
| Course detail | PageFadeIn |
| Course cards | CardHover (lift 2px on hover) |
| Dashboard layout | SmoothScrollProvider (Lenis) |
| Toast | CSS animate-toast-in/out (intentionally CSS — lightweight) |
| Modal | CSS animate-fade-in (intentionally CSS — lightweight) |

## Integration Rules

1. **Server components** use `wrappers/` (PageFadeIn, PageStagger, StaggerItem, PageCardHover)
2. **Client components** import directly from `primitives/` or `cinematic/`
3. **CSS animations** are appropriate for: loading states, toasts, modals, command palette, empty states
4. **framer-motion** is appropriate for: page transitions, stagger grids, scroll reveals, hover interactions, data animations
5. **GSAP** is reserved for: complex scroll-triggered sequences, parallax, SVG path animation

## Performance Budget

- Page entrance animation: ≤ 300ms (normal duration)
- Hover feedback: ≤ 200ms (fast duration)
- Stagger delay: 30-50ms (normal stagger)
- Scroll reveal: ≤ 500ms (slow duration, once only)
- No animation should block interaction or LCP

## Accessibility

- All motion respects `prefers-reduced-motion` via framer-motion's built-in support
- Lenis respects reduced motion by disabling smooth scroll
- Critical content is always visible without animation (animations are progressive enhancement)
