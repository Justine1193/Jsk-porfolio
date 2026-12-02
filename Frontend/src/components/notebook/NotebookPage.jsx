import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { initSmoothScroll, getLenis } from '../../lib/smoothScroll'
import { attachHeroCursor } from '../../lib/heroCursor'
import { attachPenTrail } from '../../lib/penTrail'
import { OWNER, PROJECTS, TOC, WORK_LABEL } from '../../content/notebook'
import { Cover, HelloSpread, ProjectSpread, ProcessSpread, ContactPage } from './sections'
import jskLogoUrl from '../../assets/jsk-logo.svg'
import '../../notebook.css'

gsap.registerPlugin(ScrollTrigger)

const TAB_COLORS = { hello: 'var(--nb-tab-1)', work: 'var(--nb-tab-2)', process: 'var(--nb-tab-3)', contact: 'var(--nb-tab-4)' }
const TABS = [
  { tab: 'hello', label: 'Hello', href: '#hello' },
  { tab: 'work', label: WORK_LABEL, href: `#${TOC[1].id}` },
  { tab: 'process', label: 'Process', href: '#process' },
  { tab: 'contact', label: 'Contact', href: '#contact' },
]

export default function NotebookPage({ introActive = false, revealReady = true }) {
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
    html.classList.add('nb-scroll')
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)

    const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (RM) html.classList.add('nb-rm')

    const smooth = RM ? null : initSmoothScroll()
    if (!revealRef.current.ready) smooth?.lenis.stop()

    const q = (sel) => root.querySelector(sel)
    const qa = (sel) => [...root.querySelectorAll(sel)]
    const isMobile = () => window.innerWidth < 900
    const main = q('main')
    const sheets = qa('.nb-sheet')

    // Sticky sheets stack like paper. Natural (unstuck) positions are needed for
    // triggers and jumps, because a stuck sheet's rect no longer says where it lives.
    const naturalTop = (el) => {
      let top = main.offsetTop
      for (const child of main.children) {
        if (child === el) break
        // Sheets carry a bottom margin: the "hold" while the next page waits
        top += child.offsetHeight + (parseFloat(getComputedStyle(child).marginBottom) || 0)
      }
      return top
    }
    // A sheet taller than the screen scrolls through fully, then holds at its bottom
    const setStickyTops = () => {
      sheets.forEach((s) => {
        s.style.top = `${Math.min(0, window.innerHeight - s.offsetHeight)}px`
      })
    }
    setStickyTops()

    let coverTl = null
    const ctx = gsap.context(() => {
      const book = q('.nb-book')
      const cover = q('.nb-cover')
      const band = q('.nb-band')
      const hint = q('.nb-hint')
      const coverWrites = qa('.nb-cover-wrap [data-write]')
      const closedX = -25 // book shifted so the closed notebook sits centred

      if (RM) {
        gsap.set(cover, { rotateY: -178 })
        gsap.set(book, { xPercent: isMobile() ? closedX : 0 })
        gsap.set([band, hint], { autoAlpha: 0 })
        return
      }

      // ── Cover: lands on the desk once the intro hands over ──
      gsap.set(book, { xPercent: closedX, y: 70, rotation: -4, autoAlpha: 0 })
      gsap.set(hint, { clipPath: 'inset(0% 100% 0% 0%)' })
      // Insets leave room for handwriting that leans past its box
      gsap.set(coverWrites, { clipPath: 'inset(-25% 100% -25% -6%)' })

      const intro = gsap.timeline({ paused: true })
      intro
        .to(book, { y: 0, rotation: 0, autoAlpha: 1, duration: 1.1, ease: 'expo.out' })
        .to(hint, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, ease: 'power2.inOut' }, 0.8)

      new Promise((res) => {
        revealRef.current.resolve = res
        if (revealRef.current.ready) res()
      }).then(() => {
        getLenis()?.start()
        intro.play()
      })

      // ── Scroll: band slips off, cover swings open on its spine ──
      coverTl = gsap
        .timeline({
          scrollTrigger: {
            trigger: '#cover',
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.4,
            invalidateOnRefresh: true,
          },
          defaults: { ease: 'none' },
        })
        .to(hint, { autoAlpha: 0, duration: 0.08 }, 0)
        .to(band, { xPercent: 260, autoAlpha: 0, duration: 0.14 }, 0)
        .to(cover, { rotateY: -178, duration: 0.62 }, 0.12)
        .to(book, { xPercent: () => (isMobile() ? closedX : 0), duration: 0.62 }, 0.12)
        .to(coverWrites, { clipPath: 'inset(-25% -12% -25% -6%)', duration: 0.18, stagger: 0.06 }, 0.68)

      // ── Sheets slide in like a new page landing on the desk ──
      sheets.forEach((s, i) => {
        const spread = s.querySelector('.nb-spread')
        gsap.fromTo(
          spread,
          { rotation: i % 2 ? -1.4 : 1.4, y: 40 },
          {
            rotation: 0,
            y: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: s,
              start: () => naturalTop(s) - window.innerHeight,
              end: () => naturalTop(s) - window.innerHeight * 0.15,
              scrub: 0.3,
              invalidateOnRefresh: true,
            },
          }
        )
      })

      // One-shot reveals for everything on the sheets
      const onEnter = (el, fn) =>
        ScrollTrigger.create({ trigger: el, start: 'top 86%', once: true, onEnter: fn })

      // Handwriting writes itself on, pace set by its length
      qa('.nb-sheet [data-write]').forEach((el) => {
        gsap.set(el, { clipPath: 'inset(-25% 100% -25% -6%)' })
        onEnter(el, () =>
          gsap.to(el, {
            clipPath: 'inset(-25% -12% -25% -6%)',
            duration: Math.min(1.8, 0.35 + el.textContent.length * 0.045),
            ease: 'power1.inOut',
            clearProps: 'clipPath',
          })
        )
      })

      // Ink strokes (scribbles, doodles, ticks) draw on, per drawing
      qa('.nb-sheet svg').forEach((svg) => {
        const paths = svg.querySelectorAll('[data-ink]')
        if (!paths.length) return
        gsap.set(paths, { strokeDasharray: 1, strokeDashoffset: 1 })
        onEnter(svg, () =>
          gsap.to(paths, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut', stagger: 0.14, delay: 0.25 })
        )
      })

      // Photos drop onto the page, tape sticks, photo develops
      qa('[data-polaroid]').forEach((fig) => {
        const tapes = fig.querySelectorAll('[data-tape]')
        const img = fig.querySelector('[data-develop]')
        gsap.set(fig, { autoAlpha: 0, y: -36, scale: 1.05 })
        gsap.set(tapes, { autoAlpha: 0, scaleX: 0.4 })
        if (img) gsap.set(img, { filter: 'brightness(1.7) saturate(0) contrast(0.7) blur(3px)' })
        onEnter(fig, () => {
          const tl = gsap.timeline()
          tl.to(fig, { autoAlpha: 1, y: 0, scale: 1, duration: 0.8, ease: 'power3.out' })
            .to(tapes, { autoAlpha: 1, scaleX: 1, duration: 0.3, ease: 'power3.out', stagger: 0.1 }, 0.45)
          if (img) tl.to(img, { filter: 'brightness(1) saturate(1) contrast(1) blur(0px)', duration: 1.8, ease: 'power2.out' }, 0.3)
        })
      })

      // Highlighter swipes across the stack words
      qa('.nb-stackline').forEach((line) => {
        const marks = line.querySelectorAll('[data-hl]')
        gsap.set(marks, { backgroundSize: '0% 60%' })
        onEnter(line, () =>
          gsap.to(marks, { backgroundSize: '100% 60%', duration: 0.5, ease: 'power2.out', stagger: 0.18, delay: 0.3 })
        )
      })

      // Sticky note and index cards settle in
      qa('.nb-card, .nb-sticky-note, .nb-stamp, .nb-honest').forEach((el) => {
        gsap.set(el, { autoAlpha: 0, y: 24 })
        onEnter(el, () => gsap.to(el, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', delay: 0.2 }))
      })
    }, root)

    // ── Tabs: active section, by natural position (no React state) ──
    const tabs = [...root.querySelectorAll('.nb-tabs a')]
    const setActive = (tab) => tabs.forEach((a) => a.classList.toggle('on', a.dataset.tab === tab))
    const tabTriggers = [q('#cover'), ...sheets].map((sec) =>
      ScrollTrigger.create({
        trigger: sec,
        start: () => naturalTop(sec) - window.innerHeight * 0.5,
        end: () => naturalTop(sec) + sec.offsetHeight - window.innerHeight * 0.5,
        invalidateOnRefresh: true,
        onToggle: (self) => self.isActive && setActive(sec.dataset.tab || null),
      })
    )

    // Project videos play only while their sheet is on screen
    const vidTriggers = [...root.querySelectorAll('video')].map((v) => {
      const sec = v.closest('.nb-sheet')
      return ScrollTrigger.create({
        trigger: sec,
        start: () => naturalTop(sec) - window.innerHeight,
        end: () => naturalTop(sec) + sec.offsetHeight,
        invalidateOnRefresh: true,
        onToggle: (self) => (self.isActive ? v.play().catch(() => {}) : v.pause()),
      })
    })

    // Pen trail on the cover; magnetic tabs and buttons everywhere
    const detachPen = attachPenTrail(q('.nb-trail'), () => {
      const st = coverTl?.scrollTrigger
      return !st || st.progress < 0.98
    })
    const detachMagnets = attachHeroCursor({
      layers: [],
      lens: null,
      wordmark: null,
      readout: null,
      magnets: [...root.querySelectorAll('[data-magnet], .nb-tabs a')],
      isLive: () => true,
    })

    // Anchor jumps go to a section's natural position (works for stuck sheets)
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]')
      if (!a || !root.contains(a)) return
      const target = document.querySelector(a.getAttribute('href'))
      if (!target) return
      e.preventDefault()
      const y = target.id === 'cover' ? 0 : naturalTop(target)
      const lenis = getLenis()
      if (lenis) lenis.scrollTo(y, { duration: 1.4 })
      else window.scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' })
    }
    root.addEventListener('click', onClick)

    // Re-measure when the page height changes (fonts, photos, video metadata)
    let refreshTimer = null
    let lastHeight = root.offsetHeight
    const ro = new ResizeObserver(() => {
      const h = root.offsetHeight
      if (h === lastHeight) return
      lastHeight = h
      clearTimeout(refreshTimer)
      refreshTimer = setTimeout(() => {
        setStickyTops()
        ScrollTrigger.refresh()
      }, 150)
    })
    ro.observe(root)
    const onResize = () => setStickyTops()
    window.addEventListener('resize', onResize)
    document.fonts?.ready.then(() => {
      setStickyTops()
      ScrollTrigger.refresh()
    })

    return () => {
      root.removeEventListener('click', onClick)
      window.removeEventListener('resize', onResize)
      ro.disconnect()
      clearTimeout(refreshTimer)
      detachPen()
      detachMagnets()
      tabTriggers.forEach((t) => t.kill())
      vidTriggers.forEach((t) => t.kill())
      ctx.revert()
      smooth?.destroy()
      html.classList.remove('nb-scroll', 'nb-rm')
    }
  }, [])

  return (
    <div ref={rootRef} className="nb">
      <header
        className="nb-top"
        style={{ opacity: introActive ? 0 : 1, transition: 'opacity 0.5s ease', visibility: introActive ? 'hidden' : 'visible' }}
      >
        <a href="#cover" className="nb-top-name nb-mono">
          {OWNER.name}
        </a>
        <a href="#cover" className="nb-top-logo" aria-label="JSK — back to the cover">
          <span
            id="jsk-header-logo"
            className="nb-logo"
            role="img"
            aria-label="JSK"
            style={{ opacity: introActive ? 0 : 1, WebkitMaskImage: `url("${jskLogoUrl}")`, maskImage: `url("${jskLogoUrl}")` }}
          />
        </a>
        <a href="#contact" className="nb-top-cta" data-magnet="">
          write to me
        </a>
      </header>

      <nav className="nb-tabs" aria-label="Sections">
        {TABS.map((t) => (
          <a key={t.tab} href={t.href} data-tab={t.tab} style={{ '--tab': TAB_COLORS[t.tab] }}>
            {t.label}
          </a>
        ))}
      </nav>

      <main>
        <Cover />
        <HelloSpread />
        {PROJECTS.map((p, i) => (
          <ProjectSpread key={p.id} p={p} i={i} />
        ))}
        <ProcessSpread />
        <ContactPage />
      </main>
    </div>
  )
}
