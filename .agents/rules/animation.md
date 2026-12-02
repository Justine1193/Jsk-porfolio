# Animation & Motion Engineering Rules

## 1. Unified Render Architecture & Master Ticker
To prevent frame drops, jitter, and layout thrashing, all animation systems must synchronize through a single master `requestAnimationFrame` loop driven by GSAP's ticker:

- **Single Master Loop:** Never spawn uncoordinated `requestAnimationFrame` or `setInterval` render loops.
- **Lenis Synchronization:** Lenis must be driven directly by the GSAP ticker with lag smoothing disabled:
  ```javascript
  import Lenis from 'lenis'
  import gsap from 'gsap'
  import { ScrollTrigger } from 'gsap/ScrollTrigger'

  gsap.registerPlugin(ScrollTrigger)

  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  })

  // Synchronize ScrollTrigger
  lenis.on('scroll', ScrollTrigger.update)

  // Drive Lenis from GSAP ticker
  const onTick = (time) => lenis.raf(time * 1000)
  gsap.ticker.add(onTick)
  gsap.ticker.lagSmoothing(0)
  ```
- **Cleanup Requirement:** When tearing down or hot-reloading, remove ticker listeners (`gsap.ticker.remove(onTick)`) and call `lenis.destroy()`. Reuse `Frontend/src/lib/smoothScroll.js`.

---

## 2. GSAP & ScrollTrigger Standards
- **React Strict Mode & Lifecycle Hygiene:** Always wrap GSAP animations and ScrollTriggers inside `gsap.context()`:
  ```javascript
  useEffect(() => {
    const ctx = gsap.context(() => {
      // Create animations and triggers here
    }, containerRef)

    return () => ctx.revert() // Guaranteed teardown of pins, markers, and tweens
  }, [])
  ```
- **Scrub & Pin Configuration:**
  - Pinned triggers must specify `pin: true`, `anticipatePin: 1`, and `invalidateOnRefresh: true`.
  - Use `scrub: 0.1` to `0.3` for smoothed scroll-tracking, or `scrub: true` for direct locking.
  - Set `ease: "none"` on scroll-scrubbed timelines so progress maps linearly to scroll position.
- **Property Ownership:** Never allow two animation systems (e.g. GSAP and CSS transitions, or Three.js and GSAP) to mutate the same DOM style or 3D transform property simultaneously.

---

## 3. Scroll-Controlled Video Mechanics (`hero-scroll.mp4`)
- **Asset Location:** The canonical video asset is located at:
  `Frontend/src/assets/hero-scroll.mp4`
  Always import directly: `import heroVideo from '../assets/hero-scroll.mp4'`. Never duplicate into `public/`.
- **Playback Protocol:**
  - Video must be `muted`, `playsInline`, and have `preload="auto"`.
  - **Never autoplay** the scroll video; its playback is driven exclusively by scroll progress.
  - **Metadata Gate:** Initialize ScrollTrigger ONLY after video metadata has loaded (`readyState >= 1` or `onLoadedMetadata`).
  - **First Frame Paint:** Force initial frame render on mount (`video.currentTime = 0.01`).
  - **Time Mapping & Clamping:** Calculate target time as `self.progress * duration`. Clamp slightly before end (`duration - 0.04`) to prevent browser end-of-stream freezing.
  - **Reverse Seeking:** Ensure scrubbing backward reverses playback frame-by-frame smoothly.
- **Zero React State in Scrub Loop:**
  - Never call `setState` inside `onUpdate` or scroll handlers.
  - Direct updates to DOM elements (e.g., timecode, progress badges) must use direct `ref.current.textContent` mutations.

---

## 4. Three.js & WebGL Guidelines (When Active)
- **Canvas Lifecycle:** Mount canvas inside a dedicated container ref.
- **Ticker Integration:** Hook the Three.js render call (`renderer.render(scene, camera)`) into the GSAP master ticker or unified render loop rather than spawning an isolated `requestAnimationFrame`.
- **Resize Handling:** Clamp pixel ratio to `Math.min(window.devicePixelRatio, 2)` to protect mobile GPU performance.
- **Resource Disposal:** On component unmount, recursively traverse the scene and dispose:
  - Geometries: `geometry.dispose()`
  - Materials: `material.dispose()`
  - Textures: `texture.dispose()`
  - WebGLRenderer: `renderer.dispose()` and `renderer.forceContextLoss()`

---

## 5. Theatre.js Timeline Guidelines (When Active)
- **Development-Only Studio:** `@theatre/studio` MUST NEVER be bundled into production. Gate initialization:
  ```javascript
  if (import.meta.env.DEV) {
    studio.initialize()
  }
  ```
- **State Export:** In production, load project states from exported JSON state files (`projectState.json`).
- **Scrubbing Theatre Sequences:** Sequence positions (`sequence.position`) may be scrubbed by GSAP ScrollTrigger progress.

---

## 6. Accessibility & Performance Safeguards
- **Reduced Motion:** Always respect `(prefers-reduced-motion: reduce)`:
  ```javascript
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ```
  If reduced motion is active:
  - Disable pinning and long scroll-scrub distances.
  - Show a polished static keyframe of the video or scene.
- **Fallbacks:** Provide an elegant fallback card with antique-gold styling if WebGL is unsupported or video decoding fails.
- **Mobile Tuning:** Shorten pin scrub distances on touch devices if seeking latency exceeds acceptable thresholds.

