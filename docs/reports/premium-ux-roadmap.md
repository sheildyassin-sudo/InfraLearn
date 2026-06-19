# InfraLearn — Premium UX Roadmap

## Current State

Motion primitives and cinematic transitions are integrated into key pages:
- **Dashboard**: PageFadeIn wrapper + StaggerContainer for stats grid and course cards
- **Courses list**: PageFadeIn + StaggerContainer for course card grid
- **Course detail**: PageFadeIn for page entrance
- **Course cards**: CardHover (lift on hover, reset on tap)
- **Dashboard layout**: Lenis smooth scroll provider

## Design System Animation Tokens

Defined in `src/motion/motion.config.ts`:
- **Duration**: instant (0.1s), fast (0.2s), normal (0.3s), slow (0.5s), slower (0.7s), cinematic (1.0s)
- **Easing**: default, entrance, exit, spring, bounce, smooth
- **Stagger**: fast (0.03s), normal (0.05s), slow (0.08s), cinematic (0.12s)
- **Distance**: xs (4px), sm (8px), md (16px), lg (24px), xl (40px)

## Available Motion Components

### Primitives (`src/motion/primitives/`)
| Component | Purpose |
|-----------|---------|
| `FadeIn` | Fade with directional slide (up/down/left/right) |
| `SlideIn` | Slide from edge |
| `ScaleIn` | Scale from smaller size |
| `StaggerContainer` | Stagger children animations |
| `staggerItemVariants` | Variant for stagger children |
| `fadeVariants` | Simple fade in/out/exit |
| `slideVariants` | Directional slide in/out/exit |
| `defaultTransition` | Default duration + ease |

### Cinematic (`src/motion/cinematic/`)
| Component | Purpose |
|-----------|---------|
| `PageTransition` | Page entrance/exit |
| `ModalTransition` | Modal with overlay + content |
| `ToastTransition` | Toast in/out |
| `CardHover` | Lift on hover, reset on tap |
| `RevealOnScroll` | Animate when scrolling into view |

### Visuals (`src/motion/visuals/`)
| Component | Purpose |
|-----------|---------|
| `ProgressGlow` | Glowing progress bar effect |
| `SkeletonPulse` | Skeleton loading animation |
| `CountUp` | Animated number counter |

### Wrappers (`src/motion/wrappers/`)
| Component | Purpose |
|-----------|---------|
| `PageFadeIn` | Server-safe FadeIn wrapper |
| `PageStagger` | Server-safe StaggerContainer wrapper |
| `StaggerItem` | Server-safe stagger item |
| `PageCardHover` | Server-safe CardHover wrapper |

## Next Steps

### Phase 1: Page Polish
- Apply `RevealOnScroll` to course detail sidebar sections
- Apply `ProgressGlow` to dashboard progress bars
- Apply `CountUp` to dashboard stats (enrolled count, lessons completed)
- Add `PageTransition` to lesson experience entrance

### Phase 2: Micro-Interactions
- Button press scale animation (whileTap scale: 0.97)
- Badge entrance animation (ScaleIn with spring easing)
- Progress bar animation on value change
- Sidebar nav item hover highlight slide

### Phase 3: Scroll Animations
- Course detail header parallax (GSAP ScrollTrigger)
- Module list reveal on scroll
- Lesson content fade-in on scroll

### Phase 4: Transitions
- Route transitions with AnimatePresence (framer-motion)
- Shared layout animations for course card → course detail
- Lesson navigation transition (slide left/right)

### Phase 5: Loading States
- Replace skeleton loading.tsx files with `SkeletonPulse`
- Add shimmer effects to course card thumbnails while loading
- Animated progress bar during course generation

## Performance Guardrails

- All motion uses `motionConfig` constants — no magic numbers
- `viewport={{ once: true }}` on scroll animations to prevent re-triggers
- `will-change` applied sparingly via framer-motion internals
- Lenis uses `requestAnimationFrame` for 60fps smooth scroll
- CSS animations remain for lightweight UI elements (toast, modal, loading states)
