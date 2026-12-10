# Scroll-Driven, Parallax & Spring Animations

60/120fps motion engines across Web (CSS Scroll-Driven, Framer Motion), SwiftUI, React Native (Reanimated), and Android Compose. *(Apple Liquid Glass morphing & semantic haptics live in `apple-hig.md`; Reduce Motion override wiring lives in `mobile-rtl-accessibility.md`.)*

## 1. Engine Selection & Performance Rules
- **Scroll progress bars, viewport reveals, CSS parallax** → **Native CSS Scroll-Driven Animations** (`animation-timeline: scroll() / view()`). Runs off the main thread on the compositor at 60/120fps with zero JS overhead.
- **State transitions, shared-element layout morphs (`layoutId`), gestures, exit animations** → **Framer Motion** (Web), **SwiftUI** springs, **Reanimated** (RN), or **Compose** springs.
- **Never Use `transition: all`**: Always list explicit transitioned properties (e.g., `transition: transform 180ms ease, opacity 180ms ease`) so unexpected layout properties never animate.
- **Compositor-Only & Interruptible**: Animate `transform` and `opacity` (plus `clip-path` sparingly); never animate `top`, `left`, `width`, `height`, or `margin`. Keep UI transitions fast, interruptible, and snappy (**150–250ms** equivalent spring).

## 2. Native CSS Scroll-Driven Animations
```css
/* 1. Top reading progress bar tied to document scroll */
@keyframes scale-progress {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}
.scroll-progress {
  position: fixed; inset: 0 0 auto 0; height: 3px;
  transform-origin: 0 50%;
  background: var(--accent);
  animation: scale-progress auto linear;
  animation-timeline: scroll(root);
}

/* 2. Smooth viewport reveal as cards enter the screen */
@keyframes reveal-up {
  from { opacity: 0; transform: translateY(24px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
.scroll-reveal {
  animation: reveal-up linear both;
  animation-timeline: view();
  animation-range: entry 5% cover 30%;
}
```

## 3. Framer Motion: Spring Physics & Shared Layout
```tsx
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

export function ParallaxHero({ title, imageSrc, reduced }: { title: string; imageSrc: string; reduced: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], reduced ? ["0%", "0%"] : ["0%", "22%"]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  return (
    <section ref={ref} className="relative h-[75vh] overflow-hidden">
      <motion.img src={imageSrc} alt="" style={{ y: imageY }} className="absolute inset-0 h-full w-full object-cover will-change-transform" />
      <motion.h1 style={{ opacity: textOpacity }} className="relative z-10 flex h-full items-center justify-center text-white">{title}</motion.h1>
    </section>
  );
}
```
- **Tactile Micro-Interactions**: `whileHover={{ y: -3 }}` + `whileTap={{ scale: 0.97 }}` with `transition={{ type: "spring", stiffness: 380, damping: 28 }}`.
- **Shared-Element Tabs/Pills**: Use `layoutId="active-tab-pill"` so active indicators glide cleanly between tabs.
- **Staggered Lists**: Cap stagger delay (`staggerChildren: 0.04`, max total stagger ≤ 350ms).

## 4. Native Mobile Motion (SwiftUI, Reanimated & Compose)
- **SwiftUI**: Use interruptible springs (`.animation(.snappy, value: ...)` / `.spring(response: 0.3, dampingFraction: 0.85)`) and `matchedGeometryEffect` for shared elements.
- **React Native**: Drive pan/swipe/sheet gestures exclusively inside Reanimated `useSharedValue` + `useAnimatedStyle` + `withSpring` worklets on the UI thread.
- **Android**: Use Compose `animate*AsState(spring(...))` / `AnimatedContent` or `ViewPropertyAnimator` (`animate().translationY(...)`).
