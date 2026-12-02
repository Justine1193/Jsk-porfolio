# Quality, React Standards & Code Hygiene Rules

## 1. React 19 Component & Hook Standards
- **Component Architecture:** Write clean, modular functional components with explicit props and default fallbacks.
- **Hook Rules & Strict Mode Safety:**
  - Adhere strictly to React 19 / `eslint-plugin-react-hooks`.
  - **No Cascading Renders:** Never call `setState` synchronously within the body of an effect (`react-hooks/set-state-in-effect`).
  - **Lazy Initialization:** Initialize browser-dependent state with lazy initializer functions:
    ```javascript
    const [reducedMotion, setReducedMotion] = useState(() => {
      if (typeof window === 'undefined') return false
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches
    })
    ```
  - **Cleanup Contracts:** Every effect that adds an event listener, timer, GSAP tween, or animation loop MUST return a cleanup function.
  - **Idempotency:** Code must mount, unmount, and remount cleanly under React Strict Mode without duplicating DOM elements or listeners.

---

## 2. Tailwind CSS v4 Integration
- **Engine Version:** The project uses Tailwind CSS v4 (`@tailwindcss/vite` + `tailwindcss`).
- **Configuration Boundaries:**
  - Tailwind is loaded via `@import "tailwindcss";` in `Frontend/src/index.css`.
  - **Do NOT** generate legacy `tailwind.config.js` or `postcss.config.js` files.
  - Custom tokens, theme variables, and keyframe colors are maintained as CSS variables in `Frontend/src/index.css` (`:root` block) or Tailwind utility classes.
- **Class Hygiene:** Keep class lists organized (layout → sizing → typography → color → transition). Avoid redundant or conflicting CSS declarations.

---

## 3. Responsive Design & Mobile Usability
- **Mobile First Mindset:** Ensure layouts scale gracefully from 320px mobile viewports up to 4K ultra-wide screens.
- **Touch Ergonomics:**
  - Interactive targets (buttons, links, navigation triggers) must meet minimum touch targets (minimum 44x44px hit areas).
  - Explicit `:hover` and `:focus-visible` styles with antique-gold outlines (`outline: 2px solid var(--accent)`).
- **Viewport Layout:** Prevent accidental horizontal scrollbars (`overflow-x: hidden` on viewport boundaries).

---

## 4. Accessibility & Semantic Structure
- **Semantic Tags:** Use semantic elements (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`, `<article>`) instead of generic `<div>` nests.
- **Visual Contrast:** High contrast between text and background layers. Maintain readable ratios on butter-yellow (`#fef3c7`) text over dark obsidian grounds.
- **ARIA & Icon Attributes:**
  - Decorative icons and SVG graphics must include `aria-hidden="true"` or `role="presentation"`.
  - Interactive buttons without visible text must include `aria-label`.

---

## 5. Linting, Build Verification & Error Separation
- **Configured Linter:** The project uses ESLint flat config in `Frontend/eslint.config.js` (`@eslint/js`, `react-hooks`, `react-refresh`).
- **Mandatory Pre-Completion Verification:**
  Always execute:
  ```bash
  cd Frontend
  npm run lint
  npm run build
  ```
  Both commands must complete with **0 errors and 0 warnings**.
- **Error Separation Protocol:**
  - If a command fails, inspect the failure log before proposing fixes.
  - Clearly distinguish pre-existing codebase warnings from errors introduced by current edits.
  - Never suppress or disable ESLint rules to mask poorly structured code. Fix the underlying root cause.

---

## 6. Performance & Bundle-Size Awareness
- **Asset Optimization:** Media assets must be appropriately compressed (H.264 video with balanced bitrate, SVG vector icons).
- **Tree-Shaking:** Import specific modules (e.g. `import { ScrollTrigger } from 'gsap/ScrollTrigger'`) rather than monolithic namespaces where applicable.
- **Memory Leak Prevention:** Cancel pending timeouts, animation frames, and object observers when components unmount.

