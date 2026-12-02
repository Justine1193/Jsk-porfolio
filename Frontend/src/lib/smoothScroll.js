import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

let lenisInstance = null
let tickerCallback = null

/**
 * Initializes or reuses a single Lenis smooth-scroll instance synchronized with GSAP ScrollTrigger.
 * Uses GSAP's master ticker to drive Lenis.raf() — avoiding duplicate requestAnimationFrame loops.
 */
export function initSmoothScroll(options = {}) {
  if (typeof window === 'undefined') return null

  // Singleton guard: if an instance is already active, return it
  if (lenisInstance) {
    return {
      lenis: lenisInstance,
      destroy: destroySmoothScroll,
    }
  }

  // Create Lenis instance with luxury smooth inertia
  lenisInstance = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: true,
    touchMultiplier: 1.5,
    infinite: false,
    ...options,
  })

  // Synchronize Lenis scroll events with GSAP ScrollTrigger updates
  lenisInstance.on('scroll', ScrollTrigger.update)

  // Drive Lenis through GSAP's internal ticker to maintain a unified RAF loop
  tickerCallback = (time) => {
    if (lenisInstance) {
      lenisInstance.raf(time * 1000)
    }
  }

  gsap.ticker.add(tickerCallback)
  gsap.ticker.lagSmoothing(0)

  return {
    lenis: lenisInstance,
    destroy: destroySmoothScroll,
  }
}

/**
 * Cleanly tears down Lenis, ticker listener, and resets the singleton.
 */
export function destroySmoothScroll() {
  if (tickerCallback) {
    gsap.ticker.remove(tickerCallback)
    tickerCallback = null
  }

  if (lenisInstance) {
    lenisInstance.destroy()
    lenisInstance = null
  }
}

/**
 * Helper to retrieve active Lenis instance if needed by child components.
 */
export function getLenis() {
  return lenisInstance
}

