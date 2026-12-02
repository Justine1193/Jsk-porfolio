import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { getLenis } from '../lib/smoothScroll'

// Exact subpaths extracted directly from Frontend/src/assets/jsk-logo.svg (viewBox: 0 0 576.62 158.42)
const J_SWOOSH_PATH =
  'M298.3,100.19c-55.09,2.56-110.39,10.37-165.46,15.53-9.63.47-20.56,1.61-29.75,2.99-3.82.43-3.36-.97-1.74-2.77,5.44-6.07,18.01-14.88.39-14.97-8.15-.1-16.38-.1-24.55-.12-7.08,0-14.35.23-20.94,3.06-7.74,3.2-13.99,9.67-20.36,15.5-6.76,6.3-13.53,12.6-20.29,18.89-4.33,4.15-9.89,8.84-13.64,13.12-5.93,6.84,2.9,6.97,9.12,7,33.62-.31,67.32.47,100.93-.55,32-1.67,61.1-18.98,90.82-30.25,30.5-12.03,63.49-21.26,95.45-27.43h.02Z'

const J_STEM_PATH =
  'M242.44,1c-5.86-1.16-99.93,0-108.16-.4-1.26-.18.96,1.31,1.15,1.52,10.46,7.89,25.52,21.41,35.52,30.27,1.49,1.33.69,2.13-.3,4.12-2.91,5.46-6.47,12.01-9.89,17.24-2.39,4.33-4.37,9.13-7.1,13.21-1.71,2.56-3.58,6.74-5.16,9.29-2.37,3.5-4.45,8.08-6.59,11.61-3.44,5.09-6.75,12.34-9.58,17.55-1.17,2.44-1.11,2.79,1.38,2.49,4.25-.43,10.4-.69,14.72-1.53,10.22-1.26,20.28-2.08,30.46-3.43,6.5-.84,10.09-.24,12.87-7.2,3.59-6.88,7.25-15.32,11.62-21.89,2.22-3.27,3.71-7.04,5.61-10.61,2.94-4.81,5.23-10.27,8.29-14.9,3.02-5.58,6.61-13.28,9.32-18.27,1.8-2.81,3.4-5.77,4.92-8.79,3.83-6.3,7.76-13.77,10.93-20.25v-.05.02Z'

const S_BRIDGE_PATH =
  'M159.61,157.46c.52,1.16,3.19.81,5.25.78,15.21-.9,37.19-.13,52.35-.19,25.57-.45,59.97-.03,86.37-.17,2.98-.04,4.71.1,7.28-.46,24.32-3.89,47.89-18.11,58.46-41.04,5.08-11.38,10.26-23.57,8.45-36.24-2.2-15.84-16-23.82-30.88-24.25h-57.95c-3.48-.13-8.26.32-11.14-.31-5.39-1.74-5.88-8.59-2.43-12.55,2.97-4.01,7.95-6.52,12.66-7.82,2.79-.81,4.09-.87,6.54-.97,13.34.03,66.43-.03,85.49,0,2.97-.05,3.33,1.36,2.42,4.52-1.33,4.65-4,9.87-5.43,14.37-1.19,3.44,2.14,3.32,4.54,3.43,3.62.09,7.61.26,10.84.52,16.48,1.43,33.53,2.29,49.77,4.21,7.7,1.28,16.39,1.76,23.97,3,5.38.68,11.62,2.4,17.12,1.2,3.83-1.02,6.72-3.8,10.05-6.04,4.46-3.08,9.17-6.03,13.56-9.21,8.04-5.51,16.03-10.82,23.76-16.63,9.83-6.69,19.84-13.53,29.34-20.38,4.21-2.85,10.6-7.13,14.06-9.47,1.86-1.27,2.71-1.91,2.54-2.15-.04-.07-.15-.11-.32-.14-20.84.11-62.31-.54-75.25.24-6.38,3.29-13.67,9.07-19.92,13.42-9.57,6.61-19.66,13.62-28.88,20.07-5.52,3.65-14.82,9.8-20.34,13.45-2.36,1.6-4.15,2.61-4.93,2.53-1.93-.42,1.7-8.23,2.09-9.94,4.79-13.93,11.01-25.97,14.91-39.99.15-.82.05-1.23-.69-1.23-40.29.02-149.31-.1-166.29.06-15.39,2.32-28.74,9.69-37.58,22.93-5.58,8.19-9.91,17.6-14.09,26.65-6.2,14.82-5.82,33.06,12.26,38.03,1.71.55,3.21,1.03,4.91,1.03,3.05.02,10.38,0,19.48,0h52.41c2.82.07,4.94-.22,7.52.39,5.18,1.21,9.27,6.59,7.47,12.45-2.96,11.16-15.89,15.79-26.15,15.1h-46.08c-8.3-.24-10.54,1.13-17.95,3.43-11.89,4-22.65,7.77-34.16,13.1-5.31,2.27-9.98,3.71-15.26,6.5-7.73,3.79-14.97,7.42-22.14,11.86-2.3,1.4-4.94,2.89-6.99,4.45-.73.58-1.09,1.04-1.01,1.4v.05h0Z'

const K_LEG_PATH =
  'M346.29,155.22c-.11.22-.14.43-.01.62.38.62,2.7.61,6.02.61h28.84c3.35.02,5.68-.09,7.45-1.23,2.23-1.33,3.47-4.02,4.57-6.54,1.36-3.16,2.74-6.52,3.97-9.62,2.76-6.69,5.58-13.12,8.3-19.77,1.85-4.57,3.77-9.11,5.7-13.63,1.49-2.76,2.77-9,6.56-8.67,4.51,1.31,8.34,7.68,11.45,10.93,9.16,11.17,27.18,34.33,37.69,46.96,1.45,1.58,3.1,1.53,5.14,1.56,11.05,0,46.37.02,63.45,0,3.84-.03,5.69.12,5.27-.88-2.42-3.49-9.26-9.85-13.39-14.46-7.5-7.9-15.34-16.11-22.78-23.97-4.04-4.48-5.76-6.75-9.91-10.9-9.58-9.75-20.94-21.38-30.28-30.81-4.98-4.95-12.15-4.28-18.64-5.38-7.18-.88-14.73-1.51-21.95-2.22-6.83-.6-13.46-1.13-20.27-1.45-3.36-.2-6.75-.45-10.3-.55-3.58-.18-8.34.14-8.21,4.69.65,5.07,2.03,10.42,1.56,15.7-.57,11.44-4.77,22.25-9.77,32.53-3.58,7.4-8.05,14.7-13.62,20.84-3.51,3.93-6.93,7.23-10.97,10.55-1.79,1.54-5.02,3.72-5.85,5.04l-.03.06h.01Z'

/**
 * JskIntro
 * Minimalist, high-contrast cinematic brand reveal for the JSK portfolio.
 * Plays on every page reload, reveals J -> S -> K with left-to-right clip masks,
 * settles from 95% -> 100%, and glides into the top-left header logo with a zero-blink handoff.
 */
export default function JskIntro({
  targetLogoId = 'jsk-header-logo',
  onSlideStart,
  onComplete,
  landColor, // optional: logo colour it should land in (matches the header logo)
  // optional backdrop colour + glow; defaults keep the original slate look
  backdropColor = '#222831',
  backdropGlow = 'radial-gradient(ellipse 80% 50% at 50% 100%, rgba(223, 208, 184, 0.12) 0%, rgba(57, 62, 70, 0.4) 60%, transparent 100%)',
}) {
  const [shouldRender, setShouldRender] = useState(true)

  const overlayRef = useRef(null)
  const backdropRef = useRef(null)
  const logoWrapRef = useRef(null)
  const jClipRef = useRef(null)
  const sClipRef = useRef(null)
  const kClipRef = useRef(null)
  const jGroupRef = useRef(null)
  const sGroupRef = useRef(null)
  const kGroupRef = useRef(null)

  useEffect(() => {
    if (!shouldRender) return

    const overlay = overlayRef.current
    const backdrop = backdropRef.current
    const logoWrap = logoWrapRef.current
    if (!overlay || !backdrop || !logoWrap) return

    const targetEl = document.getElementById(targetLogoId)
    if (targetEl) {
      targetEl.style.opacity = '0'
    }

    // Lock scrolling while intro is active
    const prevHtmlOverflow = document.documentElement.style.overflow
    const prevBodyOverflow = document.body.style.overflow
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    getLenis()?.stop()

    const unlockScroll = () => {
      document.documentElement.style.overflow = prevHtmlOverflow
      document.body.style.overflow = prevBodyOverflow
      getLenis()?.start()
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let slideTween = null
    let rafId1 = null
    let rafId2 = null

    const ctx = gsap.context(() => {
      // Zero-blink handoff: reveal the underlying header logo synchronously,
      // wait two paint frames while both overlap identically, then unmount overlay.
      const finishIntro = () => {
        const currentTarget = document.getElementById(targetLogoId)
        if (currentTarget) {
          currentTarget.style.opacity = '1'
        }
        unlockScroll()
        onComplete?.()
        rafId1 = requestAnimationFrame(() => {
          rafId2 = requestAnimationFrame(() => {
            setShouldRender(false)
          })
        })
      }

      if (prefersReducedMotion) {
        gsap.set([jClipRef.current, sClipRef.current, kClipRef.current], {
          attr: { width: 580 },
        })
        gsap.set([jGroupRef.current, sGroupRef.current, kGroupRef.current], {
          opacity: 1,
          x: 0,
          filter: 'none',
        })
        gsap.set(logoWrap, { scale: 1, opacity: 1 })

        const reducedTl = gsap.timeline({ onComplete: finishIntro })
        reducedTl
          .fromTo(logoWrap, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power2.out' }, 0.1)
          .call(() => {
            ctx.ignore(() => onSlideStart?.())
          }, null, 0.65)
          .to(overlay, { opacity: 0, duration: 0.3, ease: 'power2.inOut' }, 0.75)
        return
      }

      // Phase 1 (0.0s - 0.2s): Initial #0A0A0B screen, logo hidden, pre-scaled at 95%
      gsap.set(logoWrap, { x: 0, y: 0, scale: 0.95, transformOrigin: '50% 50%' })
      gsap.set(jClipRef.current, { attr: { width: 0 } })
      gsap.set(sClipRef.current, { attr: { width: 0 } })
      gsap.set(kClipRef.current, { attr: { width: 0 } })
      gsap.set([jGroupRef.current, sGroupRef.current, kGroupRef.current], {
        opacity: 0,
        x: -10,
        filter: 'blur(6px)',
        willChange: 'transform, opacity, filter',
      })

      const tl = gsap.timeline()

      // Phase 2 (0.2s - 1.4s): Left-to-right staggered reveal J -> S -> K
      // 2A. Reveal Letter J (0.20s -> 0.75s)
      tl.to(
        jClipRef.current,
        {
          attr: { width: 310 },
          duration: 0.55,
          ease: 'power3.out',
        },
        0.2
      ).to(
        jGroupRef.current,
        {
          opacity: 1,
          x: 0,
          filter: 'blur(0px)',
          duration: 0.55,
          ease: 'power3.out',
        },
        0.2
      )

      // 2B. Reveal Letter S as it connects with J (0.48s -> 1.15s)
      tl.to(
        sClipRef.current,
        {
          attr: { width: 430 },
          duration: 0.67,
          ease: 'power3.out',
        },
        0.48
      ).to(
        sGroupRef.current,
        {
          opacity: 1,
          x: 0,
          filter: 'blur(0px)',
          duration: 0.67,
          ease: 'power3.out',
        },
        0.48
      )

      // 2C. Reveal Letter K lower leg (0.85s -> 1.40s)
      tl.to(
        kClipRef.current,
        {
          attr: { width: 250 },
          duration: 0.55,
          ease: 'power3.out',
        },
        0.85
      ).to(
        kGroupRef.current,
        {
          opacity: 1,
          x: 0,
          filter: 'blur(0px)',
          duration: 0.55,
          ease: 'power3.out',
        },
        0.85
      )

      // Phase 3 (1.4s - 1.8s): Logo Impact (scale 95% -> 100% with controlled settle)
      tl.to(
        logoWrap,
        {
          scale: 1,
          duration: 0.4,
          ease: 'power2.out',
          onStart: () => {
            gsap.set([jGroupRef.current, sGroupRef.current, kGroupRef.current], {
              filter: 'none',
              willChange: 'auto',
            })
          },
        },
        1.4
      )

      // Phase 4 (1.8s - 2.15s): Signature Hold centered on #0A0A0B

      // Phase 5 (2.15s - 2.90s): Slide & Scale JSK Logo into the Top-Left Header Logo
      tl.call(
        () => {
          ctx.ignore(() => {
            onSlideStart?.()
          })

          const currentTarget = document.getElementById(targetLogoId)
          if (!currentTarget) {
            slideTween = gsap.to(overlay, {
              opacity: 0,
              duration: 0.35,
              ease: 'power2.inOut',
              onComplete: finishIntro,
            })
            return
          }

          // Unlock scroll before measuring so final layout position is 100% locked
          unlockScroll()

          const startRect = logoWrap.getBoundingClientRect()
          const endRect = currentTarget.getBoundingClientRect()

          const dx =
            endRect.left + endRect.width / 2 - (startRect.left + startRect.width / 2)
          const dy =
            endRect.top + endRect.height / 2 - (startRect.top + startRect.height / 2)
          const targetScale = endRect.width / startRect.width

          slideTween = gsap.timeline({ onComplete: finishIntro })

          // Glide the centered JSK mark into the navbar logo position
          slideTween.to(
            logoWrap,
            {
              x: dx,
              y: dy,
              scale: targetScale,
              duration: 0.75,
              ease: 'power3.inOut',
            },
            0
          )

          // Tint the mark to the header logo's colour while it glides, so the hand-off is seamless
          if (landColor) {
            slideTween.to(
              overlay.querySelectorAll('#jsk-intro-grad stop'),
              { stopColor: landColor, duration: 0.75, ease: 'power3.inOut' },
              0
            )
          }

          // Simultaneously fade out the #0A0A0B backdrop to reveal the portfolio hero
          slideTween.to(
            backdrop,
            {
              opacity: 0,
              duration: 0.65,
              ease: 'power2.inOut',
            },
            0.08
          )
        },
        null,
        2.15
      )
    }, overlay)

    return () => {
      if (rafId1) cancelAnimationFrame(rafId1)
      if (rafId2) cancelAnimationFrame(rafId2)
      slideTween?.kill()
      ctx.revert()
      unlockScroll()
    }
  }, [shouldRender, targetLogoId, onSlideStart, onComplete, landColor])

  if (!shouldRender) return null

  return (
    <div
      ref={overlayRef}
      role="status"
      aria-label="JSK Brand Intro"
      className="fixed inset-0 z-50 flex items-center justify-center select-none pointer-events-none"
    >
      {/* Full-screen backdrop layer with subtle ambient glow */}
      <div
        ref={backdropRef}
        className="absolute inset-0"
        style={{ backgroundColor: backdropColor, backgroundImage: backdropGlow }}
      />

      {/* Centered JSK Logo (resized 20% smaller) */}
      <div
        ref={logoWrapRef}
        className="relative z-10 w-[37vw] sm:w-[26vw] md:w-[19vw] lg:w-[16vw] max-w-[288px] min-w-[104px] flex items-center justify-center filter drop-shadow-[0_12px_24px_rgba(34,40,49,0.8)]"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 576.62 158.42"
          className="w-full h-auto object-contain overflow-visible block"
          shapeRendering="geometricPrecision"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="jsk-intro-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#DFD0B8" />
              <stop offset="60%" stopColor="#DFD0B8" />
              <stop offset="100%" stopColor="#948979" />
            </linearGradient>
            <clipPath id="jsk-clip-j">
              <rect ref={jClipRef} x="0" y="-10" width="0" height="180" />
            </clipPath>
            <clipPath id="jsk-clip-s">
              <rect ref={sClipRef} x="155" y="-10" width="0" height="180" />
            </clipPath>
            <clipPath id="jsk-clip-k">
              <rect ref={kClipRef} x="340" y="-10" width="0" height="180" />
            </clipPath>
          </defs>

          {/* Letter J (Stem + Lower Swoosh) */}
          <g clipPath="url(#jsk-clip-j)">
            <g ref={jGroupRef}>
              <path fill="url(#jsk-intro-grad)" fillRule="evenodd" d={J_STEM_PATH} />
              <path fill="url(#jsk-intro-grad)" fillRule="evenodd" d={J_SWOOSH_PATH} />
            </g>
          </g>

          {/* Letter S + Upper K Connection */}
          <g clipPath="url(#jsk-clip-s)">
            <g ref={sGroupRef}>
              <path fill="url(#jsk-intro-grad)" fillRule="evenodd" d={S_BRIDGE_PATH} />
            </g>
          </g>

          {/* Letter K Lower Leg */}
          <g clipPath="url(#jsk-clip-k)">
            <g ref={kGroupRef}>
              <path fill="url(#jsk-intro-grad)" fillRule="evenodd" d={K_LEG_PATH} />
            </g>
          </g>
        </svg>
      </div>
    </div>
  )
}
