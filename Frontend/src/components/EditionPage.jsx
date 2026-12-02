import { useEffect, useMemo, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { initSmoothScroll, getLenis } from '../lib/smoothScroll'
import { goldenConstruction, tornEdgePath, ROMAN, PHI } from '../lib/editionArt'
import { attachHeroCursor } from '../lib/heroCursor'
import jskLogoUrl from '../assets/jsk-logo.svg'
import portraitCutoutUrl from '../assets/portrait-cutout.webp'
import '../edition.css'

gsap.registerPlugin(ScrollTrigger)

// ─── Content ──────────────────────────────────────────────────────────
// Edit this block to change copy. CONTACT_EMAIL is a placeholder: set yours.
const CONTACT_EMAIL = 'hello@example.com'

const R2 = 'https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/aaaf/'

const PROJECTS = [
  {
    id: 'vell',
    title: 'Vell Lookbook',
    client: 'Studio Vell',
    type: 'E-commerce',
    year: '2026',
    video: R2 + 'vell-lookbook.mp4',
    lede: 'runway lookbook where every look steps forward on scroll and the cart follows along.',
    body: 'Each outfit is a scene: the model walks toward you as you scroll, the garment details surface beside her, and the cart quietly keeps pace so buying never breaks the show.',
    stack: ['React', 'GSAP ScrollTrigger', 'Video scrubbing'],
  },
  {
    id: 'vasari',
    title: 'Vasari Shelf',
    client: 'Vasari Archive',
    type: 'Portfolio',
    year: '2026',
    video: R2 + 'vasari-vhs-hero.mp4',
    lede: 'director’s archive told as a shelf of tapes: pull one out and its story plays.',
    body: 'Instead of a grid of thumbnails, the work lives on a shelf of VHS spines. Pulling a tape slides it out, flips it, and starts the reel, so browsing feels like rummaging through a real archive.',
    stack: ['Three.js', 'GSAP', 'Custom shaders'],
  },
  {
    id: 'mina',
    title: 'Mina Portrait',
    client: 'Mina 3D',
    type: 'Personal site',
    year: '2025',
    video: R2 + 'living-portrait-hero.mp4',
    lede: '3D creator’s homepage where the portrait follows your cursor and pulls faces.',
    body: 'The homepage is the artist herself: a living portrait that tracks the cursor, reacts to clicks and idles with small expressions, turning a first visit into a short conversation.',
    stack: ['WebGL', 'Pointer tracking', 'Lenis'],
  },
]

const CHAPTERS = [
  { id: 'studio', label: 'Studio' },
  ...PROJECTS.map((p) => ({ id: p.id, label: p.title.split(' ')[0] })),
  { id: 'contact', label: 'Contact' },
]

// ─── Small pieces ─────────────────────────────────────────────────────
function GeoArt({ className, drawAttr = 'data-draw' }) {
  const geo = useMemo(() => goldenConstruction(9), [])
  const draw = { [drawAttr]: '' }
  return (
    <svg className={className} viewBox="0 0 1618 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect x="0.5" y="0.5" width="1617" height="999" pathLength="1" {...draw} />
      <line x1="0" y1="0" x2="1618" y2="1000" pathLength="1" {...draw} />
      <line x1="1618" y1="0" x2="0" y2="1000" pathLength="1" {...draw} />
      <circle cx="809" cy="500" r="500" pathLength="1" {...draw} />
      <circle cx={geo.eye.x} cy={geo.eye.y} r="160" pathLength="1" {...draw} />
      {geo.lines.map(([x1, y1, x2, y2], i) => (
        <line key={`l${i}`} x1={x1} y1={y1} x2={x2} y2={y2} pathLength="1" {...draw} />
      ))}
      {geo.arcs.map((d, i) => (
        <path key={`a${i}`} d={d} pathLength="1" className="spiral" {...draw} />
      ))}
    </svg>
  )
}

function TornEdge({ seed, flip = false }) {
  const d = useMemo(() => tornEdgePath(seed), [seed])
  return (
    <svg
      className={`ed-torn${flip ? ' flip' : ''}`}
      viewBox="0 0 1440 48"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  )
}

// Each letter in its own span so titles can rise letter by letter.
function SplitTitle({ text, className }) {
  return (
    <h2 className={className} aria-label={text}>
      {[...text].map((ch, i) => (
        <span key={i} className="ch" aria-hidden="true">
          {ch === ' ' ? ' ' : ch}
        </span>
      ))}
    </h2>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────
export default function EditionPage({ introActive = false, revealReady = true }) {
  const rootRef = useRef(null)
  const revealRef = useRef({ ready: revealReady, resolve: null })

  useEffect(() => {
    revealRef.current.ready = revealReady
    if (revealReady) revealRef.current.resolve?.()
  }, [revealReady])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const html = document.documentElement
    html.classList.add('ed-scroll')
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)

    const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (RM) html.classList.add('ed-rm')

    const smooth = RM ? null : initSmoothScroll()
    if (!revealRef.current.ready) smooth?.lenis.stop()

    let onResizeOpen = null
    let openTl = null
    const q = (sel) => root.querySelector(sel)
    const qa = (sel) => [...root.querySelectorAll(sel)]

    const ctx = gsap.context(() => {
      const open = q('.ed-open')
      const art = q('.ed-art')
      const artInner = q('.ed-art-inner')
      const frame = q('.ed-frame')
      const title = q('.ed-title')
      const geo = q('.ed-open .ed-geo')
      const sketch = qa('.ed-sketch [data-sketch]')
      const sketchLabels = qa('.ed-sketch-label')
      const heroMeta = qa('.ed-hero-meta')
      const index = q('.ed-index')
      const hint = q('.ed-hint')

      // Golden frame (portrait 1 : φ), centred — the "page" the edition opens from
      const frameRect = () => {
        const W = window.innerWidth
        const H = window.innerHeight
        const h = Math.min(H * 0.64, (W * 0.78) * PHI)
        const w = h / PHI
        return { l: (W - w) / 2, t: (H - h) / 2 + H * 0.02, w, h, W, H }
      }

      // p = 0 → art clipped to the frame; p = 1 → full bleed
      const state = { p: RM ? 1 : 0 }
      const applyOpen = () => {
        const r = frameRect()
        const p = state.p
        const top = r.t * (1 - p)
        const left = r.l * (1 - p)
        const right = (r.W - r.l - r.w) * (1 - p)
        const bottom = (r.H - r.t - r.h) * (1 - p)
        art.style.clipPath = `inset(${top}px ${right}px ${bottom}px ${left}px)`
        frame.style.left = `${left}px`
        frame.style.top = `${top}px`
        frame.style.width = `${r.W - left - right}px`
        frame.style.height = `${r.H - top - bottom}px`
      }
      applyOpen()

      if (RM) {
        gsap.set([frame, title, geo, hint], { autoAlpha: 0 })
        gsap.set(qa('[data-draw], [data-sketch]'), { strokeDashoffset: 0 })
        gsap.set(index, { autoAlpha: 1 })
        return
      }

      // ── 1. Opening: draw the construction, then reveal the title card ──
      gsap.set(qa('[data-draw], [data-sketch]'), { strokeDasharray: 1, strokeDashoffset: 1 })
      gsap.set(qa('.ed-title .ln > span'), { yPercent: 110 })
      // Intro reveals frame + hint with clip-path; scroll owns their opacity.
      // Separate properties, so an early scroll can't be undone by the intro.
      gsap.set(frame, { clipPath: 'inset(50% 50% 50% 50%)' })
      gsap.set([index, ...heroMeta, ...sketchLabels], { autoAlpha: 0 })
      gsap.set(hint, { clipPath: 'inset(0% 100% 0% 0%)' })
      gsap.set(artInner, { scale: 1.28, autoAlpha: 0.14 })

      const intro = gsap.timeline({ paused: true })
      intro
        .to(qa('.ed-open .ed-geo [data-draw]'), {
          strokeDashoffset: 0,
          duration: 1.8,
          ease: 'power2.inOut',
          stagger: 0.035,
        })
        .to(frame, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'expo.inOut' }, 0.4)
        .to(qa('.ed-title .ln > span'), { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.09 }, 0.75)
        .to(hint, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'power2.inOut' }, 1.4)

      new Promise((res) => {
        revealRef.current.resolve = res
        if (revealRef.current.ready) res()
      }).then(() => {
        getLenis()?.start()
        intro.play()
      })

      // ── 2. Scroll opens the frame into the full hero ──
      openTl = gsap
        .timeline({
          scrollTrigger: {
            trigger: open,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.3,
            invalidateOnRefresh: true,
          },
          defaults: { ease: 'none' },
        })
        .to(state, { p: 1, duration: 0.6, onUpdate: applyOpen }, 0)
        .to(title, { autoAlpha: 0, yPercent: -30, duration: 0.25 }, 0)
        .to(hint, { autoAlpha: 0, duration: 0.1 }, 0)
        .to(geo, { scale: 1.6, autoAlpha: 0, duration: 0.6 }, 0)
        .to(artInner, { scale: 1, autoAlpha: 1, duration: 0.65 }, 0)
        .to(frame, { autoAlpha: 0, duration: 0.15 }, 0.5)
        .to(sketch, { strokeDashoffset: 0, duration: 0.3, stagger: 0.02 }, 0.55)
        .to([...sketchLabels, ...heroMeta], { autoAlpha: 1, duration: 0.15, stagger: 0.03 }, 0.7)
        .to(index, { autoAlpha: 1, duration: 0.1 }, 0.8)

      onResizeOpen = applyOpen
      window.addEventListener('resize', onResizeOpen)

      // ── 3. Chapters: art zooms out as it arrives, title letters rise ──
      qa('.ed-chapter').forEach((ch) => {
        const media = ch.querySelector('.ed-ch-media')
        const letters = ch.querySelectorAll('.ed-ch-title .ch')
        const meta = ch.querySelectorAll('.ed-ch-meta > *')
        if (media) {
          gsap.fromTo(
            media,
            { scale: 1.18 },
            {
              scale: 1,
              ease: 'none',
              scrollTrigger: { trigger: ch, start: 'top bottom', end: 'top top', scrub: 0.3 },
            }
          )
        }
        gsap.from(letters, {
          yPercent: 115,
          duration: 1,
          ease: 'expo.out',
          stagger: 0.035,
          scrollTrigger: { trigger: ch, start: 'top 45%', toggleActions: 'play none none reverse' },
        })
        gsap.from(meta, {
          autoAlpha: 0,
          y: 16,
          duration: 0.7,
          ease: 'power3.out',
          stagger: 0.06,
          scrollTrigger: { trigger: ch, start: 'top 40%', toggleActions: 'play none none reverse' },
        })
      })

      // ── 4. Paper sections: content fades up, cards drift at their own speed ──
      ScrollTrigger.batch(qa('[data-reveal]'), {
        start: 'top 88%',
        onEnter: (els) =>
          gsap.fromTo(
            els,
            { autoAlpha: 0, y: 40 },
            { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, overwrite: true }
          ),
      })
      gsap.set(qa('[data-reveal]'), { autoAlpha: 0 })

      qa('[data-speed]').forEach((el) => {
        const speed = parseFloat(el.dataset.speed) || 0
        gsap.fromTo(
          el,
          { y: speed * 120 },
          {
            y: speed * -120,
            ease: 'none',
            scrollTrigger: { trigger: el.closest('.ed-paper') || el, start: 'top bottom', end: 'bottom top', scrub: 0.3 },
          }
        )
      })

      // Drop caps draw their construction square
      qa('.ed-drop').forEach((el) => {
        gsap.from(el, {
          '--drop': 0,
          duration: 1.2,
          ease: 'power2.inOut',
          scrollTrigger: { trigger: el, start: 'top 85%' },
        })
      })

      // ── 5. Contact: construction redraws as you arrive ──
      gsap.to(qa('.ed-contact [data-draw]'), {
        strokeDashoffset: 0,
        duration: 2,
        ease: 'power2.inOut',
        stagger: 0.03,
        scrollTrigger: { trigger: '.ed-contact', start: 'top 70%' },
      })
    }, root)

    // ── Cursor layer: parallax, blueprint lens, magnetic buttons ──
    // Live only once the cover has fully opened and the hero is still pinned.
    const q1 = (sel) => root.querySelector(sel)
    const detachCursor = attachHeroCursor({
      layers: [
        { el: q1('.ed-wm'), depth: -12 },
        { el: q1('.ed-portrait'), depth: 16 },
        { el: q1('.ed-sketch'), depth: 16 },
        ...[...root.querySelectorAll('.ed-sketch-label')].map((el, i) => ({ el, depth: 22 + i * 4 })),
        { el: q1('.ed-hero-meta'), depth: 30 },
      ],
      lens: q1('.ed-lens'),
      wordmark: q1('.ed-wm'),
      readout: q1('.ed-lens-readout .xy'),
      magnets: [...root.querySelectorAll('.ed-pill, .ed-nav a, .ed-link')],
      isLive: () => {
        const st = openTl?.scrollTrigger
        return !!st && st.isActive && st.progress > 0.8
      },
    })

    // ── Chapter index + videos: plain class toggles, no React state ──
    const links = [...root.querySelectorAll('.ed-index a')]
    const setActive = (id) => {
      links.forEach((a) => a.classList.toggle('on', a.dataset.id === id))
    }
    const triggers = CHAPTERS.map((c) =>
      ScrollTrigger.create({
        trigger: `#${c.id}`,
        start: 'top 55%',
        end: 'bottom 55%',
        onToggle: (self) => self.isActive && setActive(c.id),
      })
    )
    const vids = [...root.querySelectorAll('video')]
    const vidTriggers = vids.map((v) =>
      ScrollTrigger.create({
        trigger: v.closest('section') || v,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => (self.isActive ? v.play().catch(() => {}) : v.pause()),
      })
    )

    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]')
      if (!a || !root.contains(a)) return
      const target = document.querySelector(a.getAttribute('href'))
      if (!target) return
      e.preventDefault()
      const lenis = getLenis()
      if (lenis) lenis.scrollTo(target, { duration: 1.6 })
      else target.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' })
    }
    root.addEventListener('click', onClick)

    // Re-measure whenever the page height changes (fonts, media, late CSS),
    // so chapter triggers and the index never point at stale positions.
    let refreshTimer = null
    let lastHeight = root.offsetHeight
    const ro = new ResizeObserver(() => {
      const h = root.offsetHeight
      if (h === lastHeight) return
      lastHeight = h
      clearTimeout(refreshTimer)
      refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 150)
    })
    ro.observe(root)
    document.fonts?.ready.then(() => ScrollTrigger.refresh())

    return () => {
      root.removeEventListener('click', onClick)
      detachCursor()
      ro.disconnect()
      clearTimeout(refreshTimer)
      if (onResizeOpen) window.removeEventListener('resize', onResizeOpen)
      triggers.forEach((t) => t.kill())
      vidTriggers.forEach((t) => t.kill())
      ctx.revert()
      smooth?.destroy()
      html.classList.remove('ed-scroll', 'ed-rm')
    }
  }, [])

  // ── Markup ──
  return (
    <div ref={rootRef} className="ed">
      {/* Header */}
      <header className="ed-head">
        <a href="#studio" className="ed-brand">
          Justine Rodriguez <span>Portfolio ’26</span>
        </a>
        <nav className="ed-nav">
          <a href="#vell">Work</a>
          <a href="#contact" className="ed-pill">
            Discuss a project
          </a>
        </nav>
      </header>

      <a href="#studio" className="ed-logo" aria-label="JSK — back to top">
        <img
          id="jsk-header-logo"
          src={jskLogoUrl}
          alt="JSK"
          style={{ opacity: introActive ? 0 : 1 }}
        />
      </a>

      {/* Chapter index */}
      <aside className="ed-index" aria-label="Chapters">
        <p className="ed-index-title">
          The JSK
          <br />
          <em>Edition</em>
        </p>
        <ol>
          {CHAPTERS.map((c, i) => (
            <li key={c.id}>
              <a href={`#${c.id}`} data-id={c.id} className={i === 0 ? 'on' : ''}>
                <span>{c.label}</span>
                <span className="num">{ROMAN[i]}</span>
              </a>
            </li>
          ))}
        </ol>
      </aside>

      <main>
        {/* I — Opening + hero */}
        <section id="studio" className="ed-open">
          <div className="ed-open-sticky">
            <GeoArt className="ed-geo" />

            <div className="ed-art">
              <div className="ed-art-inner">
                {/* Blueprint lens: grid + crosshair, revealed in a circle under the cursor */}
                <div className="ed-lens" aria-hidden="true">
                  <div className="ed-lens-grid" />
                  <span className="ed-lens-h" />
                  <span className="ed-lens-v" />
                  <span className="ed-lens-readout">
                    <b className="xy">X 0000 · Y 0000</b>
                    <i>Barlow Condensed · 900</i>
                  </span>
                  <span className="ed-lens-ring" />
                </div>

                <div className="ed-wm" aria-hidden="true">
                  <div className="ed-wordmark">JUSTINE</div>
                  <div className="ed-wordmark outline">JUSTINE</div>
                </div>

                <svg className="ed-sketch" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
                  {/* Proportion study over the portrait */}
                  <line x1="500" y1="40" x2="500" y2="1000" pathLength="1" data-sketch="" />
                  <circle cx="500" cy="420" r="150" pathLength="1" data-sketch="" />
                  <circle cx="500" cy="420" r="243" pathLength="1" data-sketch="" />
                  <rect x="257" y="177" width="486" height="786" pathLength="1" data-sketch="" />
                  <line x1="257" y1="477" x2="743" y2="477" pathLength="1" data-sketch="" />
                  <path d="M 743 963 A 486 486 0 0 1 257 477" pathLength="1" data-sketch="" />
                  <path d="M 257 477 A 300 300 0 0 1 557 177" pathLength="1" data-sketch="" />
                </svg>

                <img className="ed-portrait" src={portraitCutoutUrl} alt="Justine Rodriguez" draggable="false" />

                <span className="ed-sketch-label a">fig. 1 — the developer</span>
                <span className="ed-sketch-label b">φ 1.618</span>
                <span className="ed-sketch-label c">r = 150 · 243</span>
              </div>
              <div className="ed-hero-meta br">
                <span>
                  Creative developer
                  <br />
                  Design × Technology
                  <br />
                  Philippines — 14°35′N 120°58′E
                </span>
              </div>
            </div>

            <div className="ed-frame" aria-hidden="true" />

            <h1 className="ed-title">
              <span className="ln">
                <span>The</span>
              </span>
              <span className="ln">
                <span>
                  Just<em>(i)</em>ne
                </span>
              </span>
              <span className="ln">
                <span>Edition</span>
              </span>
              <span className="ln sub">
                <span>Vol. 01 · Portfolio 2026</span>
              </span>
            </h1>

            <p className="ed-hint">Scroll to open the edition</p>
          </div>
        </section>

        {/* Paper: about */}
        <section className="ed-paper ed-about">
          <TornEdge seed={11} />
          <div className="ed-paper-inner">
            <p className="ed-kicker" data-reveal="">
              Preface
            </p>
            <p className="ed-lede" data-reveal="">
              <span className="ed-drop">I</span> build websites that behave like objects you can hold: scroll-driven
              stories, portraits that look back, and interfaces drawn with the patience of a construction sketch.
            </p>
            <div className="ed-facts">
              <div data-reveal="">
                <span>Discipline</span>Creative development
              </div>
              <div data-reveal="">
                <span>Focus</span>Motion, WebGL, editorial UI
              </div>
              <div data-reveal="">
                <span>Tools</span>React · GSAP · Three.js
              </div>
              <div data-reveal="">
                <span>Based</span>Philippines, working worldwide
              </div>
            </div>
          </div>
        </section>

        {/* II–IV — Project chapters */}
        {PROJECTS.map((p, i) => (
          <section key={p.id} id={p.id} className="ed-chapter">
            <div className="ed-ch-stage">
              <video
                className="ed-ch-media"
                src={p.video}
                crossOrigin="anonymous"
                muted
                loop
                playsInline
                preload={i === 0 ? 'auto' : 'metadata'}
              />
              <div className="ed-ch-shade" />
              <div className="ed-ch-meta">
                <span className="num">{ROMAN[i + 1]}</span>
                <span>{p.client}</span>
                <span>{p.type}</span>
                <span>{p.year}</span>
              </div>
              <SplitTitle text={p.title} className="ed-ch-title" />
            </div>

            <div className="ed-paper">
              <TornEdge seed={23 + i * 17} />
              <div className="ed-paper-inner ed-case">
                <div className="ed-case-text">
                  <p className="ed-kicker" data-reveal="">
                    Chapter {ROMAN[i + 1]} · {p.type}
                  </p>
                  <p className="ed-lede" data-reveal="">
                    <span className="ed-drop">A</span> {p.lede}
                  </p>
                  <p className="ed-body" data-reveal="">
                    {p.body}
                  </p>
                  <ul className="ed-stack" data-reveal="">
                    {p.stack.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div className="ed-case-cards">
                  <figure className="ed-card ed-card-video" data-speed="0.35">
                    <video src={p.video} crossOrigin="anonymous" muted loop playsInline preload="metadata" />
                    <figcaption>
                      {p.title} — live site
                    </figcaption>
                  </figure>
                  <div className="ed-card ed-card-stat" data-speed="-0.25">
                    <span>Client</span>
                    <strong>{p.client}</strong>
                  </div>
                  <div className="ed-card ed-card-stat alt" data-speed="0.6">
                    <span>Year</span>
                    <strong>{p.year}</strong>
                  </div>
                </div>
              </div>
            </div>
          </section>
        ))}

        {/* V — Contact */}
        <section id="contact" className="ed-contact">
          <TornEdge seed={97} flip />
          <GeoArt className="ed-geo" />
          <div className="ed-contact-inner">
            <p className="ed-kicker">Chapter V · Contact</p>
            <h2 className="ed-contact-title">
              <em>Let’s make</em>
              <span>the next edition</span>
            </h2>
            <div className="ed-contact-actions">
              <a className="ed-pill big" href={`mailto:${CONTACT_EMAIL}`}>
                {CONTACT_EMAIL}
              </a>
              <a className="ed-link" href="#studio">
                Back to the cover ↑
              </a>
            </div>
          </div>
          <footer className="ed-foot">
            <span>© 2026 JSK — Justine Rodriguez</span>
            <span>Built with React, GSAP, Lenis &amp; code-drawn geometry</span>
          </footer>
        </section>
      </main>
    </div>
  )
}
