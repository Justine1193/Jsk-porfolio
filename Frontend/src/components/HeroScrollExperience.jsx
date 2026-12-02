import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import jskLogoUrl from '../assets/jsk-logo.svg'
import portraitCutoutUrl from '../assets/portrait-cutout.webp'
import casePlateUrl from '../assets/case-plate.webp'

const CF = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/'
const HX = (u, w = 2048) =>
  'https://images.higgs.ai/?default=1&output=webp&url=' +
  encodeURIComponent(u) +
  `&w=${w}&q=85`

const ASSETS = {
  casePlate: casePlateUrl,
  badge: HX(CF + 'hf_20261111_001143_65c037e6-0768-4b12-9f17-17be132ce16b.png', 1200),
}

const R2 = 'https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/aaaf/'

// shortcut: static CASES config matching §1 table
const CASES = [
  {
    video: R2 + 'vell-lookbook.mp4',
    title: 'VELL LOOKBOOK',
    rows: ['STUDIO VELL', 'E-COMMERCE', '2026'],
    key: '// vell lookbook',
    text: '— a runway lookbook where every look steps forward on scroll and the cart follows along.',
  },
  {
    video: R2 + 'vasari-vhs-hero.mp4',
    title: 'VASARI SHELF',
    rows: ['VASARI ARCHIVE', 'PORTFOLIO', '2026'],
    key: '// vasari shelf',
    text: '— a director’s archive told as a shelf of tapes: pull one out and its story plays.',
  },
  {
    video: R2 + 'living-portrait-hero.mp4',
    title: 'MINA PORTRAIT',
    rows: ['MINA 3D', 'PERSONAL SITE', '2025'],
    key: '// mina portrait',
    text: '— a 3D creator’s homepage where the portrait follows your cursor and pulls faces.',
  },
]

export default function HeroScrollExperience({ introActive = false, revealReady = true }) {
  // Entrance waits for the intro overlay to start leaving (see App.jsx)
  const revealRef = useRef({ ready: revealReady, resolve: null })
  useEffect(() => {
    revealRef.current.ready = revealReady
    if (revealReady) revealRef.current.resolve?.()
  }, [revealReady])

  const stageRef = useRef(null)
  const frameRef = useRef(null)
  const spotlightRef = useRef(null)
  const wmRef = useRef(null)
  const lensRef = useRef(null)
  const lensBoxRef = useRef(null)
  const lensCrossRef = useRef(null)
  const lensReadoutRef = useRef(null)
  const curvesRef = useRef(null)
  const curve1Ref = useRef(null)
  const curve2Ref = useRef(null)
  const cutRef = useRef(null)
  const label1Ref = useRef(null)
  const label2Ref = useRef(null)
  const label3Ref = useRef(null)
  const badgeRef = useRef(null)
  const hitRef = useRef(null)
  const scriptRef = useRef(null)
  const casePlateRef = useRef(null)
  const screenRef = useRef(null)
  const flashRef = useRef(null)
  const screenHitRef = useRef(null)
  const videoRefs = useRef([])

  // Viewport UI refs
  const tag1Ref = useRef(null)
  const tag2Ref = useRef(null)
  const tag3Ref = useRef(null)
  const tag4Ref = useRef(null)
  const hintRef = useRef(null)
  const marqueeRef = useRef(null)
  const ticketRef = useRef(null)
  const ticketTitleRef = useRef(null)
  const ticketRowsRef = useRef(null)
  const descRef = useRef(null)
  const descKeyRef = useRef(null)
  const descTextRef = useRef(null)
  const descNumRef = useRef(null)
  const prevBtnRef = useRef(null)
  const nextBtnRef = useRef(null)

  // Mobile Hero UI refs
  const mWmRef = useRef(null)
  const mScriptRef = useRef(null)
  const mLabelsRef = useRef(null)
  const mBadgeWrapRef = useRef(null)
  const mBadgeInnerRef = useRef(null)

  // Actions ref so JSX handlers can call into the closure
  const actionsRef = useRef({
    toCase: () => {},
    toHero: () => {},
    nextCase: () => {},
    prevCase: () => {},
  })

  useEffect(() => {
    document.documentElement.classList.add('js')

    const stage = stageRef.current
    const frame = frameRef.current
    const spotlight = spotlightRef.current
    const wm = wmRef.current
    const lens = lensRef.current
    const lensBox = lensBoxRef.current
    const lensReadout = lensReadoutRef.current
    const curves = curvesRef.current
    const curve1 = curve1Ref.current
    const curve2 = curve2Ref.current
    const cut = cutRef.current
    const label1 = label1Ref.current
    const label2 = label2Ref.current
    const label3 = label3Ref.current
    const badge = badgeRef.current
    const hit = hitRef.current
    const script = scriptRef.current
    const casePlate = casePlateRef.current
    const screen = screenRef.current
    const flash = flashRef.current
    const ticket = ticketRef.current
    const ticketTitle = ticketTitleRef.current
    const ticketRows = ticketRowsRef.current
    const desc = descRef.current
    const descKey = descKeyRef.current
    const descText = descTextRef.current
    const descNum = descNumRef.current
    const prevBtn = prevBtnRef.current
    const hint = hintRef.current
    const marquee = marqueeRef.current
    const mWm = mWmRef.current
    const mScript = mScriptRef.current
    const mLabels = mLabelsRef.current
    const mBadgeWrap = mBadgeWrapRef.current
    const mBadgeInner = mBadgeInnerRef.current
    const tags = [tag1Ref.current, tag2Ref.current, tag3Ref.current, tag4Ref.current]
    const vids = videoRefs.current

    if (!stage || !frame || !casePlate || !screen) return

    const RM =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const D = (ms) => (RM ? 0 : ms)
    const EASE_DEFAULT = 'cubic-bezier(0.2, 0.8, 0.2, 1)'

    let mode = 'hero'
    let busy = false
    let caseIdx = 0
    let swayAnim = null
    let mSwayAnim = null
    let wheelLockUntil = 0
    let unmounted = false

    const setBusy = (val) => {
      busy = val
      document.body.classList.toggle('busy', val)
    }

    const wait = (ms) =>
      new Promise((resolve) => {
        setTimeout(resolve, D(ms))
      })

    const isMobile = () => window.innerWidth <= 820

    // §7 Frame fitting: pose(mode) & fitHero(p) & place(m)
    const fitHero = (p) => {
      const W = window.innerWidth
      const H = window.innerHeight
      const vl = Math.max(0, -p.x / p.s)
      const vr = Math.min(1440, (W - p.x) / p.s)
      const vb = Math.min(810, (H - p.y) / p.s)
      const pad = 18 / p.s

      const cx = (vl + vr) / 2
      if (wm) {
        wm.style.left = `${vl + 0.6 * pad}px`
        wm.style.top = '36px'
        wm.style.width = `${vr - vl - 1.2 * pad}px`
      }
      if (spotlight) {
        spotlight.style.left = `${cx - 460}px`
        spotlight.style.top = `${vb - 690}px`
      }
      if (cut) {
        cut.style.left = `${cx - 350}px`
        cut.style.top = `${vb - 630}px`
        if (lensBox) {
          lensBox.style.left = cut.style.left
          lensBox.style.top = cut.style.top
        }
      }
      if (label1) {
        label1.style.left = `${Math.max(vl + pad + 24, cx - 510)}px`
        label1.style.top = `${vb - 430}px`
      }
      if (label2) {
        label2.style.left = `${Math.min(vr - pad - 220, cx + 310)}px`
        label2.style.top = `${vb - 385}px`
      }
      if (label3) {
        label3.style.left = `${Math.max(vl + pad + 24, cx - 510)}px`
        label3.style.top = `${vb - 150}px`
      }
      if (badge) {
        badge.style.left = `${Math.min(986, vr - pad - 417)}px`
        badge.style.top = `${Math.min(-165, vb - 56 / p.s - 935)}px`
      }
      if (script) {
        script.style.left = `${vl + pad + 70}px`
        script.style.top = '178px'
      }
    }

    const pose = (m) => {
      const W = window.innerWidth
      const H = window.innerHeight

      if (W > 820) {
        const cover = Math.max(W / 1440, H / 810)
        const u = Math.min(W / 1440, H / 900)
        if (m === 'hero') {
          const s = cover
          const x = (W - 1440 * s) / 2
          const y = 0
          return { x, y, s }
        } else {
          const topClearance = Math.max(28, 36 * u)
          const targetH = H - topClearance - 8 * u
          const sByH = targetH / (762 - 79)
          const sByW = (W - 44 * u) / 1180
          const s = Math.min(sByH, Math.max(0.65, sByW)) * 0.8
          const x = (W - 1440 * s) / 2
          const y = (H - 810 * s) / 2 + 24 * u
          return { x, y, s }
        }
      } else {
        if (m === 'hero') {
          const s = Math.min(W / 650, (0.62 * H) / 810)
          const x = W / 2 - 720 * s
          const y = H - 810 * s
          return { x, y, s }
        } else {
          const topLaptop = Math.max(54, Math.round(0.065 * H))
          const maxH = (H * 0.32) / 689
          const s = Math.min((W - 36) / 1150, maxH, 0.34)
          const x = W / 2 - 720 * s
          const y = topLaptop - 77 * s
          const laptopBot = topLaptop + 689 * s
          document.documentElement.style.setProperty('--laptop-bot', `${laptopBot}px`)
          return { x, y, s }
        }
      }
    }

    const place = (m) => {
      const W = window.innerWidth
      const H = window.innerHeight
      const mob = W <= 820
      const nVal = mob ? W / 430 : Math.min(W / 1440, H / 900)
      document.documentElement.style.setProperty('--n', `${nVal}px`)

      frame.classList.toggle('d-fade', !mob)
      frame.classList.toggle('m-fade', mob)
      frame.classList.toggle('m-case', m === 'case')
      stage.classList.toggle('m-case', m === 'case')

      if (mob) {
        const topLaptop = Math.max(54, Math.round(0.065 * H))
        const maxH = (H * 0.32) / 689
        const sCase = Math.min((W - 36) / 1150, maxH, 0.34)
        const laptopBot = topLaptop + 689 * sCase
        document.documentElement.style.setProperty('--laptop-bot', `${laptopBot}px`)

        const mbW = mBadgeWrap ? mBadgeWrap.offsetWidth || W * 0.27 : W * 0.27
        const th = ticket ? ticket.offsetHeight || 160 : 160
        const dh = desc ? desc.offsetHeight || 58 : 58
        document.documentElement.style.setProperty('--mbs', `${mbW / 582}`)
        document.documentElement.style.setProperty('--th', `${th}px`)
        document.documentElement.style.setProperty('--dh', `${dh}px`)
        if (cut) {
          cut.style.left = '370px'
          cut.style.top = '110px'
        }
      }

      const p = pose(m)
      if (!mob && m === 'hero') {
        fitHero(p)
      }
      frame.style.transform = `translate(${p.x}px, ${p.y}px) scale(${p.s})`
    }

    // §10 fillCase(i)
    const fillCase = (i) => {
      const c = CASES[i]
      if (!c) return
      if (ticketTitle) ticketTitle.textContent = c.title
      if (ticketRows) {
        const rowDivs = ticketRows.querySelectorAll('div')
        c.rows.forEach((r, idx) => {
          if (rowDivs[idx]) rowDivs[idx].textContent = r
        })
      }
      if (descKey) descKey.textContent = c.key
      if (descText) descText.textContent = c.text
      if (descNum) descNum.textContent = `0${i + 1} / 03`
      if (prevBtn) prevBtn.classList.toggle('dim', i === 0)

      if (isMobile()) {
        if (ticket) {
          const th = ticket.offsetHeight || 160
          document.documentElement.style.setProperty('--th', `${th}px`)
        }
        if (desc) {
          const dh = desc.offsetHeight || 58
          document.documentElement.style.setProperty('--dh', `${dh}px`)
        }
      }
    }

    fillCase(0)
    place('hero')

    // Badge idle sway helper (§8)
    const startSway = () => {
      if (RM) return
      swayAnim?.cancel()
      mSwayAnim?.cancel()
      if (badge) {
        swayAnim = badge.animate(
          [{ transform: 'rotate(-1.1deg)' }, { transform: 'rotate(1.1deg)' }],
          {
            duration: 3200,
            iterations: Infinity,
            direction: 'alternate',
            easing: 'ease-in-out',
          }
        )
      }
      if (mBadgeInner) {
        mSwayAnim = mBadgeInner.animate(
          [{ transform: 'rotate(-1.1deg)' }, { transform: 'rotate(1.1deg)' }],
          {
            duration: 3200,
            iterations: Infinity,
            direction: 'alternate',
            easing: 'ease-in-out',
          }
        )
      }
    }

    // Hover swing on .hit (§8)
    const onHitEnter = () => {
      if (RM || mode !== 'hero' || !badge) return
      badge.animate(
        [
          { transform: 'rotate(0deg)' },
          { transform: 'rotate(-6deg)' },
          { transform: 'rotate(4deg)' },
          { transform: 'rotate(-2deg)' },
          { transform: 'rotate(0deg)' },
        ],
        {
          duration: 1400,
          easing: 'ease-out',
          composite: 'add',
        }
      )
    }
    hit?.addEventListener('pointerenter', onHitEnter)

    const onTagEnter = (e) => {
      if (busy) return
      scramble(e.currentTarget, { duration: 0.45, lockWidth: true })
    }
    tags.forEach((t) => t?.addEventListener('pointerenter', onTagEnter))

    // Helper to draw SVG curves using stroke-dashoffset
    const drawCurves = (delayMs = 420, durationMs = 1150) => {
      if (!curves) return
      curves.style.opacity = '1'
      ;[curve1, curve2].forEach((path, idx) => {
        if (!path) return
        const len = path.getTotalLength ? path.getTotalLength() : 900
        path.style.strokeDasharray = `${len}`
        if (RM) {
          path.style.strokeDashoffset = '0'
          return
        }
        path.style.strokeDashoffset = `${len}`
        path.animate(
          [{ strokeDashoffset: `${len}` }, { strokeDashoffset: '0' }],
          {
            duration: durationMs,
            delay: delayMs + idx * 140,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            fill: 'forwards',
          }
        )
      })
    }

    // ── Kinetic typography ──────────────────────────────────────────
    // Wordmark letters: the single stretched <text> is measured once fonts are
    // ready, then rebuilt as one <text> per glyph at the exact same position and
    // width, so each letter can rise, stagger and react to the cursor on its own.
    const WM_BASELINE = 214
    let wmLetters = []
    let wmLensCircles = []

    const renderLetter = (l) => {
      const y = l.enterY + l.hoverY
      const s = l.hoverS
      const next = `translate(${l.cx.toFixed(1)} ${(WM_BASELINE + y).toFixed(2)}) scale(1 ${s.toFixed(4)}) translate(${(-l.cx).toFixed(1)} ${-WM_BASELINE})`
      if (next !== l.last) {
        l.last = next
        l.g.setAttribute('transform', next)
        l.g2?.setAttribute('transform', next)
      }
    }

    const splitWordmark = () => {
      if (wmLetters.length || !wm || isMobile()) return wmLetters
      const src = wm.querySelector('text')
      if (!src || typeof src.getExtentOfChar !== 'function') return wmLetters
      const word = src.textContent.trim()
      const NS = 'http://www.w3.org/2000/svg'

      let boxes
      try {
        boxes = [...word].map((_, i) => src.getExtentOfChar(i))
      } catch {
        return wmLetters
      }
      if (!boxes.every((b) => b && b.width > 0)) return wmLetters

      // Clip at a line just under the baseline so letters can rise out of it
      const clipId = 'wm-letter-clip'
      const defs = wm.querySelector('defs')
      if (defs && !wm.querySelector(`#${clipId}`)) {
        const cp = document.createElementNS(NS, 'clipPath')
        cp.setAttribute('id', clipId)
        const r = document.createElementNS(NS, 'rect')
        r.setAttribute('x', '-200')
        r.setAttribute('y', '-400')
        r.setAttribute('width', '1840')
        r.setAttribute('height', String(400 + WM_BASELINE + 40))
        cp.appendChild(r)
        defs.appendChild(cp)
      }
      const wrap = document.createElementNS(NS, 'g')
      wrap.setAttribute('clip-path', `url(#${clipId})`)

      // Blueprint lens masks: solid letters everywhere EXCEPT inside the lens
      // circle, outline letters + type guides ONLY inside it.
      const mk = (tag, attrs) => {
        const el = document.createElementNS(NS, tag)
        Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)))
        return el
      }
      const maskBox = { x: -400, y: -600, width: 2240, height: 1400 }
      const mFill = mk('mask', { id: 'wm-mask-fill', maskUnits: 'userSpaceOnUse', ...maskBox })
      mFill.appendChild(mk('rect', { ...maskBox, fill: '#fff' }))
      const cFill = mk('circle', { cx: -999, cy: -999, r: 0, fill: '#000' })
      mFill.appendChild(cFill)
      const mLine = mk('mask', { id: 'wm-mask-line', maskUnits: 'userSpaceOnUse', ...maskBox })
      mLine.appendChild(mk('rect', { ...maskBox, fill: '#000' }))
      const cLine = mk('circle', { cx: -999, cy: -999, r: 0, fill: '#fff' })
      mLine.appendChild(cLine)
      defs?.append(mFill, mLine)
      wmLensCircles = [cFill, cLine]

      const fillG = mk('g', { mask: 'url(#wm-mask-fill)' })
      const lineG = mk('g', { mask: 'url(#wm-mask-line)', class: 'wm-blueprint' })

      // Type guides (cap height ≈ 0.7em of the 268px Barlow Condensed)
      const CAP = WM_BASELINE - 188
      const guide = (y, label) => {
        lineG.appendChild(mk('line', { x1: -40, x2: 1480, y1: y, y2: y, class: 'g' }))
        const t = mk('text', { x: 1424, y: y - 6, 'text-anchor': 'end', class: 'gl' })
        t.textContent = label
        lineG.appendChild(t)
      }
      guide(CAP, 'CAP HEIGHT · 188')
      guide(WM_BASELINE, 'BASELINE · 214')
      const spec = mk('text', { x: 16, y: CAP - 8, class: 'gl' })
      spec.textContent = 'BARLOW CONDENSED · 900 · 268PX · TRACK −1'
      lineG.appendChild(spec)

      wmLetters = [...word].map((ch, i) => {
        const b = boxes[i]
        const makeText = (outline) => {
          const t = mk('text', {
            x: b.x,
            y: WM_BASELINE,
            textLength: b.width,
            lengthAdjust: 'spacingAndGlyphs',
          })
          if (outline) t.setAttribute('class', 'o')
          else t.setAttribute('fill', src.getAttribute('fill') || '')
          t.textContent = ch
          return t
        }
        const g = mk('g', {})
        g.appendChild(makeText(false))
        fillG.appendChild(g)

        const g2 = mk('g', {})
        g2.appendChild(makeText(true))
        // Advance-width tick + label under each glyph
        g2.appendChild(mk('line', { x1: b.x, x2: b.x, y1: WM_BASELINE + 4, y2: WM_BASELINE + 16, class: 'g' }))
        const w = mk('text', { x: b.x + b.width / 2, y: WM_BASELINE + 28, 'text-anchor': 'middle', class: 'gl' })
        w.textContent = `${ch} ${Math.round(b.width)}`
        g2.appendChild(w)
        lineG.appendChild(g2)

        return { g, g2, cx: b.x + b.width / 2, enterY: 0, hoverY: 0, hoverS: 1, last: '' }
      })
      wrap.append(fillG, lineG)
      src.style.display = 'none'
      wm.appendChild(wrap)
      wmLetters.forEach(renderLetter)
      return wmLetters
    }

    // Letters rise from below the baseline, staggered left → right
    const playLetters = (delayS = 0) => {
      if (RM || !wmLetters.length) return false
      gsap.killTweensOf(wmLetters)
      wmLetters.forEach((l) => {
        l.enterY = 300
        renderLetter(l)
      })
      gsap.to(wmLetters, {
        enterY: 0,
        duration: 1.05,
        delay: delayS,
        ease: 'expo.out',
        stagger: { each: 0.065, from: 'start' },
        onUpdate() {
          wmLetters.forEach(renderLetter)
        },
      })
      return true
    }

    // Decode/scramble: characters resolve left → right from random glyphs
    const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#×·_'
    const scrambleTweens = new Map()
    const scramble = (el, { duration = 0.7, delay = 0, lockWidth = false } = {}) => {
      if (!el || RM) return
      // Write into the existing text node so React keeps ownership of it
      const node = el.childNodes.length === 1 && el.firstChild.nodeType === 3 ? el.firstChild : null
      if (!node) return
      const finalText = el.dataset.text ?? node.nodeValue
      el.dataset.text = finalText
      scrambleTweens.get(el)?.kill()
      if (lockWidth) el.style.width = `${el.getBoundingClientRect().width}px`
      const state = { p: 0 }
      const chars = [...finalText]
      const tween = gsap.to(state, {
        p: 1,
        duration,
        delay,
        ease: 'power2.out',
        onUpdate() {
          const solved = Math.floor(state.p * chars.length)
          node.nodeValue = chars
            .map((c, i) => {
              if (i < solved || c === ' ') return c
              return GLYPHS[(Math.random() * GLYPHS.length) | 0]
            })
            .join('')
        },
        onComplete() {
          node.nodeValue = finalText
          if (lockWidth) el.style.width = ''
          scrambleTweens.delete(el)
        },
      })
      scrambleTweens.set(el, tween)
    }

    const labelTextEls = () =>
      [label1, label2, label3, mLabels]
        .filter(Boolean)
        .flatMap((el) => [...el.querySelectorAll('span')].filter((s) => !s.classList.contains('dot') && !s.classList.contains('sep') && s.textContent.trim()))

    // §8 Entrance animation (once, guarded by data-in + 4s failsafe)
    const runEntrance = () => {
      if (unmounted || document.documentElement.hasAttribute('data-in')) return
      document.documentElement.setAttribute('data-in', '1')

      const preEls = document.querySelectorAll('.pre')
      if (RM) {
        preEls.forEach((el) => {
          el.style.opacity = '1'
        })
        drawCurves(0, 0)
        if (hint) hint.style.opacity = '0.85'
        return
      }

      // 4 nav tags
      tags.forEach((t, i) => {
        if (!t) return
        t.animate(
          [
            { opacity: 0, transform: 'translateY(-40px) rotate(-4deg)' },
            { opacity: 1, transform: 'none' },
          ],
          {
            duration: 700,
            delay: 120 + i * 80,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            fill: 'both',
          }
        )
        scramble(t, { duration: 0.6, delay: 0.2 + i * 0.08, lockWidth: true })
      })

      // Warm Radial Spotlight behind portrait
      if (spotlight) {
        spotlight.animate(
          [
            { opacity: 0, transform: 'scale(0.88)' },
            { opacity: 1, transform: 'scale(1)' },
          ],
          {
            duration: 1100,
            delay: 140,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            fill: 'both',
          }
        )
      }

      // Portrait Cutout upward with subtle scale transition
      if (cut) {
        cut.animate(
          [
            { opacity: 0, transform: 'translateY(40px) scale(0.96)' },
            { opacity: 1, transform: 'translateY(0px) scale(1)' },
          ],
          {
            duration: 950,
            delay: 180,
            easing: EASE_DEFAULT,
            fill: 'both',
          }
        )
      }

      // Wordmark: per-letter kinetic rise on desktop, clip-path reveal otherwise
      splitWordmark()
      ;[wm, mWm].forEach((el) => {
        if (!el) return
        if (el === wm && wmLetters.length) {
          el.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 300,
            delay: 260,
            easing: 'linear',
            fill: 'both',
          })
          playLetters(0.26)
          return
        }
        el.animate(
          [
            {
              opacity: 0,
              transform: 'translateY(60px)',
              clipPath: 'inset(100% 0 0 0)',
            },
            {
              opacity: 1,
              transform: 'translateY(0px)',
              clipPath: 'inset(0% 0 0 0)',
            },
          ],
          {
            duration: 1100,
            delay: 260,
            easing: EASE_DEFAULT,
            fill: 'both',
          }
        )
      })

      // Thin Hand-Drawn SVG Curves (stroke-dashoffset draw)
      drawCurves(420, 1150)

      // Floating Editorial Labels (staggered GSAP reveal)
      const labelEls = [label1, label2, label3, mLabels].filter(Boolean)
      if (labelEls.length) {
        gsap.fromTo(
          labelEls,
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.68,
            stagger: 0.08,
            delay: 0.56,
            ease: 'power3.out',
          }
        )
        labelTextEls().forEach((el, i) => {
          scramble(el, { duration: 0.9, delay: 0.6 + i * 0.06 })
        })
      }

      // Script (desktop + mobile)
      if (script) {
        script.style.clipPath = 'none'
        script.animate(
          [
            {
              opacity: 0,
              transform: 'rotate(-10deg) translateY(18px) scale(0.96)',
            },
            {
              opacity: 1,
              transform: 'rotate(-8deg) translateY(0px) scale(1)',
            },
          ],
          {
            duration: 850,
            delay: 1050,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            fill: 'both',
          }
        )
      }
      if (mScript) {
        mScript.style.clipPath = 'none'
        mScript.animate(
          [
            {
              opacity: 0,
              transform: 'rotate(-8deg) translateY(14px) scale(0.96)',
            },
            {
              opacity: 1,
              transform: 'rotate(-6deg) translateY(0px) scale(1)',
            },
          ],
          {
            duration: 850,
            delay: 1050,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            fill: 'both',
          }
        )
      }

      // Bottom Horizontal Marquee
      if (marquee) {
        marquee.animate(
          [
            { opacity: 0, transform: 'translateY(100%)' },
            { opacity: 1, transform: 'translateY(0%)' },
          ],
          {
            duration: 750,
            delay: 1150,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            fill: 'both',
          }
        )
      }

      // Hint
      if (hint) {
        hint.animate([{ opacity: 0 }, { opacity: 0.85 }], {
          duration: 600,
          delay: 1450,
          easing: EASE_DEFAULT,
          fill: 'both',
        })
      }
    }

    // Trigger entrance when fonts + portrait resolve (capped at 2.5s race + 4s failsafe)
    const cutPromise = new Promise((res) => {
      if (!cut || cut.complete) res()
      else {
        cut.addEventListener('load', res, { once: true })
        cut.addEventListener('error', res, { once: true })
      }
    })
    const fontsPromise = document.fonts ? document.fonts.ready : Promise.resolve()
    const revealPromise = new Promise((res) => {
      revealRef.current.resolve = res
      if (revealRef.current.ready) res()
    })
    Promise.all([
      Promise.race([Promise.all([fontsPromise, cutPromise]), wait(2500)]),
      revealPromise,
    ]).then(() => {
      requestAnimationFrame(() => runEntrance())
    })
    const failsafeTimer = setTimeout(() => runEntrance(), 6000)

    // §10 Only one screen video ever plays
    const playOnly = (idx) => {
      vids.forEach((v, i) => {
        if (!v) return
        if (i === idx) {
          v.currentTime = 0
          v.play().catch(() => {})
        } else {
          v.pause()
        }
      })
    }

    const preloadCaseVideo = (idx) => {
      const v = vids[idx % CASES.length]
      if (v && v.preload !== 'auto') {
        v.preload = 'auto'
        v.load()
      }
    }

    // §10 caseIn(i, first)
    const caseIn = (i, first) => {
      fillCase(i)
      const mob = isMobile()
      const baseTransform = mob ? 'translateX(-50%) ' : ''

      const enterY = mob ? -24 : -60
      const overY = mob ? 3 : 6

      if (ticket) {
        if (RM) {
          ticket.style.opacity = '1'
        } else {
          ticket.animate(
            [
              {
                opacity: 0,
                transform: `${baseTransform}translateY(${enterY}px) rotate(-6deg)`,
                offset: 0,
              },
              {
                opacity: 1,
                transform: `${baseTransform}translateY(${overY}px) rotate(1.2deg)`,
                offset: 0.7,
              },
              {
                opacity: 1,
                transform: `${baseTransform}translateY(0px) rotate(0deg)`,
                offset: 1,
              },
            ],
            {
              duration: D(800),
              delay: first ? D(150) : 0,
              easing: EASE_DEFAULT,
              fill: 'both',
            }
          )
        }
      }

      const descKids = [descKey, descText, descNum]
      descKids.forEach((child, k) => {
        if (!child) return
        if (RM) {
          child.style.opacity = '1'
        } else {
          child.animate(
            [
              { opacity: 0, transform: 'translateY(14px)' },
              { opacity: 1, transform: 'none' },
            ],
            {
              duration: D(600),
              delay: first ? D(250 + k * 70) : D(80 + k * 70),
              easing: EASE_DEFAULT,
              fill: 'both',
            }
          )
        }
      })
    }

    // §11 caseOut()
    const caseOut = () => {
      const mob = isMobile()
      const baseTransform = mob ? 'translateX(-50%) ' : ''

      const exitY = mob ? -20 : -40

      if (ticket) {
        if (RM) {
          ticket.style.opacity = '0'
        } else {
          ticket.animate(
            [
              {
                opacity: 1,
                transform: `${baseTransform}translateY(0px) rotate(0deg)`,
              },
              {
                opacity: 0,
                transform: `${baseTransform}translateY(${exitY}px) rotate(4deg)`,
              },
            ],
            {
              duration: D(380),
              easing: 'cubic-bezier(0.5, 0, 0.75, 0)',
              fill: 'forwards',
            }
          )
        }
      }

      const descKids = [descKey, descText, descNum]
      descKids.forEach((child, k) => {
        if (!child) return
        if (RM) {
          child.style.opacity = '0'
        } else {
          child.animate(
            [
              { opacity: 1, transform: 'translateY(0px)' },
              { opacity: 0, transform: 'translateY(-10px)' },
            ],
            {
              duration: D(300),
              delay: D(k * 40),
              easing: 'cubic-bezier(0.5, 0, 0.75, 0)',
              fill: 'forwards',
            }
          )
        }
      })
    }

    // §10 Arrive in case mode
    const arriveCase = async () => {
      mode = 'case'
      caseIdx = 0
      document.body.classList.add('is-case')

      if (cut) {
        cut.getAnimations().forEach((a) => a.cancel())
        cut.style.opacity = '0'
      }

      screen.getAnimations().forEach((a) => a.cancel())
      screen.style.opacity = '1'

      if (flash && !RM) {
        flash.animate([{ opacity: 0 }, { opacity: 0.55 }, { opacity: 0 }], {
          duration: 600,
          easing: 'ease-out',
        })
      }

      const v0 = vids[0]
      if (v0) {
        if (RM) {
          v0.style.opacity = '1'
        } else {
          v0.animate(
            [
              { opacity: 0, transform: 'scale(1.06)' },
              { opacity: 1, transform: 'scale(1)' },
            ],
            {
              duration: 700,
              easing: EASE_DEFAULT,
              fill: 'both',
            }
          )
        }
      }

      playOnly(0)
      caseIn(0, true)
      preloadCaseVideo(1)

      await wait(700)
      if (unmounted) return
      frame.classList.remove('glide')
      setBusy(false)
    }

    // §9 Hero -> laptop dive (toCase)
    const toCase = async () => {
      if (busy || mode !== 'hero') return
      setBusy(true)

      // 1. heroOut (380 ms, cubic-bezier(.5,0,.75,0), fill forwards)
      swayAnim?.cancel()
      mSwayAnim?.cancel()

      if (!RM) {
        ;[wm, mWm].forEach((el) => {
          el?.animate(
            [
              { opacity: 1, transform: 'translateY(0px)' },
              { opacity: 0, transform: 'translateY(-40px)' },
            ],
            {
              duration: 380,
              easing: 'cubic-bezier(0.5, 0, 0.75, 0)',
              fill: 'forwards',
            }
          )
        })
        if (spotlight) {
          spotlight.animate(
            [
              { opacity: 1, transform: 'scale(1) translateY(0px)' },
              { opacity: 0, transform: 'scale(1.12) translateY(-18px)' },
            ],
            {
              duration: 380,
              easing: 'cubic-bezier(0.5, 0, 0.75, 0)',
              fill: 'forwards',
            }
          )
        }
        if (curves) {
          curves.animate(
            [
              { opacity: 1, transform: 'scale(1) translateY(0px)' },
              { opacity: 0, transform: 'scale(1.05) translateY(-28px)' },
            ],
            {
              duration: 380,
              easing: 'cubic-bezier(0.5, 0, 0.75, 0)',
              fill: 'forwards',
            }
          )
        }
        const labelEls = [label1, label2, label3, mLabels].filter(Boolean)
        if (labelEls.length) {
          gsap.to(labelEls, {
            opacity: 0,
            y: (idx) => -26 - idx * 10,
            duration: 0.36,
            stagger: 0.04,
            ease: 'power2.in',
          })
        }
        if (marquee) {
          marquee.animate(
            [
              { opacity: 1, transform: 'translateY(0%)' },
              { opacity: 0, transform: 'translateY(100%)' },
            ],
            {
              duration: 340,
              easing: 'cubic-bezier(0.5, 0, 0.75, 0)',
              fill: 'forwards',
            }
          )
        }
        ;[script, mScript].forEach((el) => {
          el?.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: 380,
            easing: 'cubic-bezier(0.5, 0, 0.75, 0)',
            fill: 'forwards',
          })
        })
        ;[badge, mBadgeInner].forEach((el) => {
          el?.animate(
            [
              { opacity: 1, transform: 'translateY(0%) rotate(0deg)' },
              { opacity: 0, transform: 'translateY(-110%) rotate(-6deg)' },
            ],
            {
              duration: 380,
              easing: 'cubic-bezier(0.5, 0, 0.75, 0)',
              fill: 'forwards',
            }
          )
        })
        if (cut) {
          cut.animate(
            [
              { opacity: 1, transform: 'scale(1) translateY(0px)', filter: 'blur(0px)' },
              { opacity: 0, transform: 'scale(1.08) translateY(24px)', filter: 'blur(8px)' },
            ],
            {
              duration: 420,
              easing: 'cubic-bezier(0.5, 0, 0.75, 0)',
              fill: 'forwards',
            }
          )
        }
      } else {
        ;[
          wm,
          mWm,
          spotlight,
          curves,
          label1,
          label2,
          label3,
          mLabels,
          marquee,
          script,
          mScript,
          badge,
          mBadgeInner,
          cut,
        ].forEach((el) => {
          if (el) el.style.opacity = '0'
        })
      }

      await wait(330)
      if (unmounted) return

      // 2. Glide frame to case pose & smoothly bring in the silver laptop (casePlate)
      document.documentElement.style.setProperty('--glide', '1.1s')
      frame.classList.add('glide')
      place('case')

      casePlate.getAnimations().forEach((a) => a.cancel())
      if (RM) {
        casePlate.style.opacity = '1'
      } else {
        await casePlate.animate(
          [
            { opacity: 0, transform: 'scale(0.86) translateY(48px)', filter: 'blur(10px)' },
            { opacity: 1, transform: 'scale(1) translateY(0px)', filter: 'blur(0px)' },
          ],
          {
            duration: 850,
            easing: EASE_DEFAULT,
            fill: 'forwards',
          }
        ).finished
      }

      if (unmounted) return
      await arriveCase()
    }

    // §11 Switching cases: swapTo(n)
    const swapTo = async (n) => {
      if (busy || mode !== 'case' || n === caseIdx) return
      setBusy(true)

      const oldIdx = caseIdx
      const oldVid = vids[oldIdx]
      const newVid = vids[n]
      caseIdx = n

      // 1. In parallel: caseOut + old video fade over 350 ms
      caseOut()
      if (oldVid) {
        if (RM) {
          oldVid.style.opacity = '0'
        } else {
          await oldVid.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: 350,
            easing: EASE_DEFAULT,
            fill: 'forwards',
          }).finished
        }
      } else {
        await wait(350)
      }

      if (unmounted) return

      // 2. Pause old video
      if (oldVid) oldVid.pause()

      // 3. Flash 0 -> .35 -> 0 over 420 ms
      if (flash && !RM) {
        flash.animate([{ opacity: 0 }, { opacity: 0.35 }, { opacity: 0 }], {
          duration: 420,
          easing: 'ease-out',
        })
      }

      // 4. New video goes opacity 0, scale(1.04) -> 1, scale(1) over 500 ms
      if (newVid) {
        if (RM) {
          newVid.style.opacity = '1'
        } else {
          newVid.animate(
            [
              { opacity: 0, transform: 'scale(1.04)' },
              { opacity: 1, transform: 'scale(1)' },
            ],
            {
              duration: 500,
              easing: EASE_DEFAULT,
              fill: 'both',
            }
          )
        }
      }

      // 5. playOnly(n), caseIn(n, false), and preload the next video
      playOnly(n)
      caseIn(n, false)
      preloadCaseVideo((n + 1) % CASES.length)

      // 6. Release busy after 520 ms
      await wait(520)
      if (!unmounted) setBusy(false)
    }

    // §12 Back to the hero (toHero)
    const toHero = async () => {
      if (busy || mode !== 'case') return
      setBusy(true)
      mode = 'hero'

      // 1. Run caseOut, pause all videos, and fade .screen out over 300 ms
      caseOut()
      vids.forEach((v) => v?.pause())
      if (RM) {
        screen.style.opacity = '0'
      } else {
        screen.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 300,
          easing: EASE_DEFAULT,
          fill: 'forwards',
        })
      }

      // 2. Remove is-case. Set --glide:.9s and .glide, then place('hero')
      document.body.classList.remove('is-case')
      document.documentElement.style.setProperty('--glide', '0.9s')
      frame.classList.add('glide')
      place('hero')

      // 3. Fade cutout 0 -> 1 over 700 ms, delay 150
      if (cut) {
        if (RM) {
          cut.getAnimations().forEach((a) => a.cancel())
          cut.style.opacity = '1'
        } else {
          cut.animate(
            [
              { opacity: 0, transform: 'scale(1.06) translateY(20px)', filter: 'blur(6px)' },
              { opacity: 1, transform: 'scale(1) translateY(0px)', filter: 'blur(0px)' },
            ],
            {
              duration: 700,
              delay: 150,
              easing: EASE_DEFAULT,
              fill: 'both',
            }
          )
        }
      }

      // 4. Caseplate blur zoom-out
      if (RM) {
        casePlate.getAnimations().forEach((a) => a.cancel())
        casePlate.style.opacity = '0'
      } else {
        casePlate.animate(
          [
            { opacity: 1, transform: 'scale(1)', filter: 'blur(0px)' },
            { opacity: 0, transform: 'scale(0.88)', filter: 'blur(12px)' },
          ],
          {
            duration: 800,
            easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
            fill: 'forwards',
          }
        )
      }

      // 5. After 250 ms, run heroIn (700 ms, fill forwards)
      setTimeout(() => {
        if (unmounted) return
        if (RM) {
          ;[
            wm,
            mWm,
            spotlight,
            curves,
            label1,
            label2,
            label3,
            mLabels,
            marquee,
            script,
            mScript,
            badge,
            mBadgeInner,
          ].forEach((el) => {
            if (el) el.style.opacity = '1'
          })
          return
        }

        if (spotlight) {
          spotlight.animate(
            [
              { opacity: 0, transform: 'scale(0.92) translateY(14px)' },
              { opacity: 1, transform: 'scale(1) translateY(0px)' },
            ],
            {
              duration: 700,
              easing: EASE_DEFAULT,
              fill: 'forwards',
            }
          )
        }

        if (curves) {
          curves.animate(
            [
              { opacity: 0, transform: 'scale(1.04) translateY(-16px)' },
              { opacity: 1, transform: 'scale(1) translateY(0px)' },
            ],
            {
              duration: 700,
              easing: EASE_DEFAULT,
              fill: 'forwards',
            }
          )
          drawCurves(120, 950)
        }

        const labelEls = [label1, label2, label3, mLabels].filter(Boolean)
        if (labelEls.length) {
          gsap.fromTo(
            labelEls,
            { opacity: 0, y: 14 },
            {
              opacity: 1,
              y: 0,
              duration: 0.62,
              stagger: 0.07,
              delay: 0.18,
              ease: 'power3.out',
            }
          )
        }

        if (marquee) {
          marquee.animate(
            [
              { opacity: 0, transform: 'translateY(100%)' },
              { opacity: 1, transform: 'translateY(0%)' },
            ],
            {
              duration: 650,
              delay: 180,
              easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
              fill: 'forwards',
            }
          )
        }

        ;[wm, mWm].forEach((el) => {
          el?.animate(
            [
              {
                opacity: 0,
                transform: 'translateY(40px)',
                clipPath: 'inset(0% 0 0 0)',
              },
              {
                opacity: 1,
                transform: 'translateY(0px)',
                clipPath: 'inset(0% 0 0 0)',
              },
            ],
            {
              duration: 700,
              easing: EASE_DEFAULT,
              fill: 'forwards',
            }
          )
        })
        playLetters(0.08)

        if (script) {
          script.style.clipPath = 'none'
          script.animate(
            [
              {
                opacity: 0,
                transform: 'rotate(-10deg) translateY(16px) scale(0.97)',
              },
              {
                opacity: 1,
                transform: 'rotate(-8deg) translateY(0px) scale(1)',
              },
            ],
            {
              duration: 700,
              delay: 250,
              easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
              fill: 'forwards',
            }
          )
        }
        if (mScript) {
          mScript.style.clipPath = 'none'
          mScript.animate(
            [
              {
                opacity: 0,
                transform: 'rotate(-8deg) translateY(14px) scale(0.97)',
              },
              {
                opacity: 1,
                transform: 'rotate(-6deg) translateY(0px) scale(1)',
              },
            ],
            {
              duration: 700,
              delay: 250,
              easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
              fill: 'forwards',
            }
          )
        }

        ;[badge, mBadgeInner].forEach((el, idx) => {
          if (!el) return
          const anim = el.animate(
            [
              { opacity: 0, transform: 'translateY(-110%) rotate(6deg)', offset: 0 },
              { opacity: 1, transform: 'translateY(0%) rotate(-2deg)', offset: 0.7 },
              { opacity: 1, transform: 'translateY(0%) rotate(0deg)', offset: 1 },
            ],
            {
              duration: 1100,
              easing: EASE_DEFAULT,
              fill: 'forwards',
            }
          )
          if (idx === 0) {
            anim.onfinish = () => {
              if (!unmounted && mode === 'hero') startSway()
            }
          }
        })
      }, D(250))

      // 6. Release busy after 1000 ms
      await wait(1000)
      if (!unmounted) {
        frame.classList.remove('glide')
        setBusy(false)
      }
    }

    const nextCase = () => {
      if (busy) return
      if (mode === 'hero') {
        toCase()
      } else {
        swapTo((caseIdx + 1) % CASES.length)
      }
    }

    const prevCase = () => {
      if (busy || mode !== 'case') return
      if (caseIdx === 0) {
        toHero()
      } else {
        swapTo(caseIdx - 1)
      }
    }

    actionsRef.current = {
      toCase,
      toHero,
      nextCase,
      prevCase,
    }

    // Event listeners: Resize, Wheel, Touch, Keydown (§7, §9, §11)
    const onResize = () => {
      frame.classList.remove('glide')
      place(mode)
    }

    const onWheel = (e) => {
      e.preventDefault()
      const now = performance.now()
      if (busy || now < wheelLockUntil) return
      if (Math.abs(e.deltaY) < 18) return
      wheelLockUntil = now + 900

      if (e.deltaY > 0) {
        if (mode === 'hero') toCase()
        else nextCase()
      } else if (e.deltaY < 0 && mode === 'case') {
        prevCase()
      }
    }

    let touchStartX = 0
    let touchStartY = 0
    const onTouchStart = (e) => {
      if (!e.touches || !e.touches[0]) return
      touchStartX = e.touches[0].clientX
      touchStartY = e.touches[0].clientY
    }
    const onTouchEnd = (e) => {
      if (busy || !e.changedTouches || !e.changedTouches[0]) return
      const dx = e.changedTouches[0].clientX - touchStartX
      const dy = e.changedTouches[0].clientY - touchStartY
      if (Math.abs(dx) < 40 && Math.abs(dy) < 40) return

      if (mode === 'hero') {
        if (dy <= -40) toCase()
      } else {
        if (dy <= -40 || dx <= -40) nextCase()
        else if (dy >= 40 || dx >= 40) prevCase()
      }
    }

    const onKeyDown = (e) => {
      if (busy) return
      if (mode === 'hero') {
        if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
          e.preventDefault()
          toCase()
        }
      } else if (mode === 'case') {
        if (
          e.key === 'ArrowDown' ||
          e.key === 'PageDown' ||
          e.key === ' ' ||
          e.key === 'ArrowRight'
        ) {
          e.preventDefault()
          nextCase()
        } else if (
          e.key === 'ArrowUp' ||
          e.key === 'PageUp' ||
          e.key === 'ArrowLeft'
        ) {
          e.preventDefault()
          prevCase()
        }
      }
    }

    const checkHash = () => {
      if (window.location.hash === '#portfolio' || window.location.search.includes('case')) {
        toCase()
      } else if (window.location.hash === '#studio') {
        toHero()
      }
    }
    window.addEventListener('hashchange', checkHash)
    if (window.location.hash === '#portfolio' || window.location.search.includes('case')) {
      setTimeout(() => toCase(), 100)
    }

    // ── Interactive hero: cursor depth parallax + magnetic controls ──
    // Drives the CSS `translate` property (not `transform`), so it composes with
    // the WAAPI/GSAP transform animations above instead of fighting them.
    // One gsap.ticker callback, no extra RAF loop. Off for reduced motion & touch.
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    let removeInteractive = () => {}
    if (!RM && canHover) {
      const pointer = { nx: 0, ny: 0, x: -9999, y: -9999, wx: -9999, wy: -9999, sx: 0, sy: 0, inside: false }
      const lensState = { x: 720, y: 300, r: 0, label: '' }
      const wmLayer = () => layers.find((l) => l.el === wm)

      // Depth layers inside the 1440×810 scene (frame px). Negative = moves against the cursor.
      const layers = [
        { el: wm, depth: -10 },
        { el: spotlight, depth: 8 },
        { el: curves, depth: 12 },
        { el: cut, depth: 18 },
        { el: lensBox, depth: 18 },
        { el: script, depth: 22 },
        { el: badge, depth: 26 },
        { el: label1, depth: 30 },
        { el: label2, depth: 34 },
        { el: label3, depth: 28 },
      ]
        .filter((l) => l.el)
        .map((l) => ({ ...l, cx: 0, cy: 0 }))

      // Magnetic controls (viewport px): pulled toward the pointer when it is near.
      const magnets = [...tags, prevBtn, nextBtnRef.current]
        .filter(Boolean)
        .map((el) => ({ el, cx: 0, cy: 0, tx: 0, ty: 0, strength: el.classList.contains('nav-case') ? 0.35 : 0.28 }))

      const MAG_RADIUS = 70
      const updateMagnetTargets = () => {
        magnets.forEach((m) => {
          if (!pointer.inside || busy) {
            m.tx = 0
            m.ty = 0
            return
          }
          const r = m.el.getBoundingClientRect()
          // Subtract our own offset so the pull is measured from the resting position
          const bx = r.left + r.width / 2 - m.cx
          const by = r.top + r.height / 2 - m.cy
          const dx = pointer.x - bx
          const dy = pointer.y - by
          const reachX = r.width / 2 + MAG_RADIUS
          const reachY = r.height / 2 + MAG_RADIUS
          if (Math.abs(dx) < reachX && Math.abs(dy) < reachY) {
            const falloff = 1 - Math.max(Math.abs(dx) / reachX, Math.abs(dy) / reachY)
            const s = m.strength * (0.55 + 0.45 * falloff)
            m.tx = dx * s
            m.ty = dy * s
          } else {
            m.tx = 0
            m.ty = 0
          }
        })
      }

      const onPointerMove = (e) => {
        if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
        pointer.inside = true
        pointer.x = e.clientX
        pointer.y = e.clientY
        pointer.nx = (e.clientX / window.innerWidth) * 2 - 1
        pointer.ny = (e.clientY / window.innerHeight) * 2 - 1
        const fr = frame.getBoundingClientRect()
        const fs = fr.width / 1440 || 1
        pointer.sx = (e.clientX - fr.left) / fs
        pointer.sy = (e.clientY - fr.top) / fs
        const ctm = wmLetters.length && wm ? wm.getScreenCTM() : null
        if (ctm) {
          const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse())
          pointer.wx = pt.x
          pointer.wy = pt.y
        }
        updateMagnetTargets()
      }
      const onPointerLeave = () => {
        pointer.inside = false
        pointer.nx = 0
        pointer.ny = 0
        updateMagnetTargets()
      }

      const lerp = (a, b, k) => {
        const v = a + (b - a) * k
        return Math.abs(b - v) < 0.01 ? b : v
      }

      const onTick = (_time, deltaMs) => {
        const dt = Math.min(deltaMs, 64) / 16.667
        const kLayer = 1 - Math.pow(1 - 0.06, dt) // soft, weighty drift
        const kMag = 1 - Math.pow(1 - 0.18, dt) // snappier magnet

        const active = mode === 'hero' && !busy && pointer.inside && !isMobile()
        const nx = active ? pointer.nx : 0
        const ny = active ? pointer.ny : 0

        layers.forEach((l) => {
          const tx = nx * l.depth
          const ty = ny * l.depth * 0.6
          const x = lerp(l.cx, tx, kLayer)
          const y = lerp(l.cy, ty, kLayer)
          if (x !== l.cx || y !== l.cy) {
            l.cx = x
            l.cy = y
            l.el.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`
          }
        })

        // Blueprint lens follows the cursor in scene px, grows in / shrinks out
        if (lens) {
          const kLens = 1 - Math.pow(1 - 0.16, dt)
          const kR = 1 - Math.pow(1 - 0.1, dt)
          const LENS_R = 150
          if (lensState.r < 0.5 && active) {
            // Re-open from the cursor instead of sliding in from the last spot
            lensState.x = pointer.sx
            lensState.y = pointer.sy
          }
          lensState.x = lerp(lensState.x, pointer.sx, kLens)
          lensState.y = lerp(lensState.y, pointer.sy, kLens)
          lensState.r = lerp(lensState.r, active ? LENS_R : 0, kR)
          const r = lensState.r < 0.5 ? 0 : lensState.r
          const lensKey = `${lensState.x.toFixed(1)}|${lensState.y.toFixed(1)}|${r.toFixed(1)}`
          const lensMoved = lensKey !== lensState.key
          if (lensMoved) {
            lensState.key = lensKey
            lens.style.setProperty('--lx', `${lensState.x.toFixed(1)}px`)
            lens.style.setProperty('--ly', `${lensState.y.toFixed(1)}px`)
            lens.style.setProperty('--lr', `${r.toFixed(1)}px`)
          }

          if (lensReadout && r > 0) {
            const pad = (n) => String(Math.max(0, Math.round(n))).padStart(4, '0')
            const label = `X ${pad(lensState.x)} · Y ${pad(lensState.y)}`
            if (label !== lensState.label) {
              lensState.label = label
              lensReadout.textContent = label
            }
          }

          // Same circle, mapped into the wordmark's SVG space (left/width set by fitHero)
          if (wmLensCircles.length && wm && (lensMoved || r > 0)) {
            const wl = wmLayer()
            const wmLeft = parseFloat(wm.style.left) || 0
            const wmTop = parseFloat(wm.style.top) || 36
            const wmW = parseFloat(wm.style.width) || 1440
            const cx = ((lensState.x - wmLeft - (wl?.cx || 0)) * 1440) / wmW
            const cy = lensState.y - wmTop - (wl?.cy || 0)
            wmLensCircles.forEach((c) => {
              c.setAttribute('cx', cx.toFixed(1))
              c.setAttribute('cy', cy.toFixed(1))
              c.setAttribute('r', r.toFixed(1))
            })
          }
        }

        // Wordmark letters swell up toward the cursor (gaussian falloff by distance)
        if (wmLetters.length) {
          const kLetter = 1 - Math.pow(1 - 0.12, dt)
          const near = active && pointer.wy > -120 && pointer.wy < 520
          const band = near ? 1 - Math.min(1, Math.max(0, (pointer.wy - 260) / 260)) : 0
          wmLetters.forEach((l) => {
            const d = (pointer.wx - l.cx) / 170
            const f = near ? Math.exp(-d * d) * band : 0
            l.hoverY = lerp(l.hoverY, -22 * f, kLetter)
            l.hoverS = lerp(l.hoverS, 1 + 0.07 * f, kLetter)
            renderLetter(l)
          })
        }

        magnets.forEach((m) => {
          const x = lerp(m.cx, m.tx, kMag)
          const y = lerp(m.cy, m.ty, kMag)
          if (x !== m.cx || y !== m.cy) {
            m.cx = x
            m.cy = y
            m.el.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`
          }
        })
      }

      window.addEventListener('pointermove', onPointerMove, { passive: true })
      document.documentElement.addEventListener('pointerleave', onPointerLeave)
      window.addEventListener('blur', onPointerLeave)
      gsap.ticker.add(onTick)

      removeInteractive = () => {
        gsap.ticker.remove(onTick)
        window.removeEventListener('pointermove', onPointerMove)
        document.documentElement.removeEventListener('pointerleave', onPointerLeave)
        window.removeEventListener('blur', onPointerLeave)
        ;[...layers, ...magnets].forEach(({ el }) => {
          el.style.translate = ''
        })
        lens?.style.setProperty('--lr', '0px')
        wmLensCircles.forEach((c) => c.setAttribute('r', '0'))
      }
    }

    window.addEventListener('resize', onResize)
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('keydown', onKeyDown)

    return () => {
      unmounted = true
      clearTimeout(failsafeTimer)
      swayAnim?.cancel()
      mSwayAnim?.cancel()
      hit?.removeEventListener('pointerenter', onHitEnter)
      tags.forEach((t) => t?.removeEventListener('pointerenter', onTagEnter))
      scrambleTweens.forEach((tw, el) => {
        tw.kill()
        const node = el.firstChild
        if (node && el.dataset.text) node.nodeValue = el.dataset.text
        el.style.width = ''
      })
      gsap.killTweensOf(wmLetters)
      removeInteractive()
      window.removeEventListener('hashchange', checkHash)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  return (
    <>
      {/* ============================================================
          STAGE & 1440x810 SCENE FRAME (§4, §5)
          ============================================================ */}
      <div ref={stageRef} className="stage">
        {/* Subtle Static Film Grain Texture Overlay */}
        <svg className="grain-overlay" aria-hidden="true">
          <filter id="jsk-film-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.8"
              numOctaves="3"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#jsk-film-grain)" />
        </svg>

        <div ref={frameRef} className="frame d-fade">
          {/* z: 2 — Warm Radial Spotlight behind the portrait */}
          <div ref={spotlightRef} className="hero-spotlight pre" aria-hidden="true" />

          {/* z: 3 — Blueprint lens: grid, crosshair & portrait spec revealed under the cursor */}
          <div ref={lensRef} className="hero-lens" aria-hidden="true">
            <div className="lens-grid" />
            <div ref={lensBoxRef} className="lens-box">
              <span className="lens-tag tl">PORTRAIT · 700 × 700</span>
              <span className="lens-tag br">OBJECT-FIT: CONTAIN</span>
            </div>
            <div ref={lensCrossRef} className="lens-cross">
              <span className="h" />
              <span className="v" />
              <span ref={lensReadoutRef} className="lens-readout">X 0000 · Y 0000</span>
            </div>
            <div className="lens-ring" />
          </div>

          {/* z: 3 — Wordmark "JUSTINE" (§5.1) */}
          <svg
            ref={wmRef}
            className="wm pre"
            viewBox="0 0 1440 260"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="wm-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#DFD0B8" stopOpacity="1" />
                <stop offset="0.5" stopColor="#DFD0B8" stopOpacity="0.88" />
                <stop offset="1" stopColor="#948979" stopOpacity="0.28" />
              </linearGradient>
            </defs>
            <text
              x="14"
              y="214"
              textLength="1412"
              lengthAdjust="spacingAndGlyphs"
              fill="url(#wm-grad)"
            >
              JUSTINE
            </text>
          </svg>

          {/* z: 3 — Thin Hand-Drawn SVG Curves subtly framing the portrait */}
          <svg
            ref={curvesRef}
            className="hero-curves pre"
            viewBox="0 0 1440 810"
            aria-hidden="true"
          >
            <path
              ref={curve1Ref}
              className="hero-curve-path"
              d="M 275 560 C 310 290, 480 148, 720 142 C 950 136, 1115 280, 1160 545"
            />
            <path
              ref={curve2Ref}
              className="hero-curve-path"
              d="M 335 645 C 430 430, 560 325, 735 318 C 915 310, 1040 420, 1110 620"
            />
          </svg>

          {/* z: 4 — Justine Rodriguez Portrait Cutout (sits in front of wordmark) */}
          <img
            ref={cutRef}
            className="cut pre"
            src={portraitCutoutUrl}
            alt="Justine Rodriguez"
            draggable="false"
          />

          {/* z: 6 — Floating Editorial Labels & Coordinate / Section Indicators */}
          <div ref={label1Ref} className="hero-label l1 pre">
            <span className="dot" aria-hidden="true" />
            <span>// creative developer</span>
          </div>

          <div ref={label2Ref} className="hero-label l2 pre">
            <span className="dot" aria-hidden="true" />
            <span>design × technology</span>
          </div>

          <div ref={label3Ref} className="hero-label l3 pre">
            <span>Philippines</span>
            <span className="sep">·</span>
            <span>14°35&apos;N 120°58&apos;E</span>
            <span className="sep">·</span>
            <span>01 / 03</span>
          </div>

          {/* z: 7 — Case Plate (Centered Silver Laptop on Green Studio Gradient) */}
          <img
            ref={casePlateRef}
            className="caseplate"
            src={ASSETS.casePlate}
            alt=""
            draggable="false"
          />

          {/* z: 8 — Laptop Screen (§4) */}
          <div ref={screenRef} className="screen">
            {CASES.map((c, idx) => (
              <video
                key={c.title}
                ref={(el) => {
                  videoRefs.current[idx] = el
                }}
                src={c.video}
                crossOrigin="anonymous"
                muted
                loop
                playsInline
                preload={idx === 0 ? 'auto' : 'metadata'}
              />
            ))}
            <div ref={flashRef} className="flash" />
          </div>

          {/* z: 9 — Screen Hit Area (click = next case) */}
          <button
            ref={screenHitRef}
            type="button"
            className="screen-hit"
            onClick={() => actionsRef.current.nextCase()}
            aria-label="Next case"
            title="Next case"
          />
        </div>
      </div>

      {/* ============================================================
          VIEWPORT-PINNED UI LAYER (§6, §13)
          ============================================================ */}
      <div className="ui">
        {/* Nav Tags */}
        <button
          ref={tag1Ref}
          type="button"
          className="tag t1 pre"
          onClick={() => actionsRef.current.toHero()}
        >
          my studio
        </button>

        <button
          ref={tag2Ref}
          type="button"
          className="tag t2 pre"
          onClick={() => actionsRef.current.toCase()}
        >
          portfolio
        </button>

        <a
          ref={tag3Ref}
          href="#contacts"
          className="tag t3 pre"
          onClick={(e) => {
            e.preventDefault()
            const el = document.getElementById('contacts')
            if (el) el.scrollIntoView({ behavior: 'smooth' })
          }}
          aria-label="Contacts"
        >
          contacts
        </a>

        <a
          ref={tag4Ref}
          href="#discuss"
          className="tag t4 pre"
          onClick={(e) => {
            e.preventDefault()
            const el = document.getElementById('discuss')
            if (el) el.scrollIntoView({ behavior: 'smooth' })
          }}
          aria-label="Discuss a project"
        >
          discuss a project
        </a>

        {/* Centre JSK Logo (Preserved unchanged for JskIntro landing target + returns to hero) */}
        <button
          type="button"
          className="center-logo-btn"
          onClick={() => actionsRef.current.toHero()}
          aria-label="JSK Studio"
        >
          <img
            id="jsk-header-logo"
            src={jskLogoUrl}
            alt="JSK"
            style={{ opacity: introActive ? 0 : 1 }}
            className="h-4 md:h-5 w-auto object-contain select-none"
          />
        </button>

        {/* Mobile Hero Copies (§13 .m-only) */}
        <svg
          ref={mWmRef}
          className="m-wm m-only pre"
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="m-wm-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#DFD0B8" stopOpacity="1" />
              <stop offset="0.5" stopColor="#DFD0B8" stopOpacity="0.88" />
              <stop offset="1" stopColor="#948979" stopOpacity="0.3" />
            </linearGradient>
          </defs>
          <text
            x="10"
            y="210"
            textLength="1420"
            lengthAdjust="spacingAndGlyphs"
            fill="url(#m-wm-grad)"
          >
            JUSTINE
          </text>
        </svg>

        <div ref={mLabelsRef} className="m-labels m-only pre">
          <span>// creative developer</span>
          <span>design × technology</span>
          <span>PH · 01/03</span>
        </div>

        {/* Case Ticket (Top-Right on Desktop, Top-Centre on Mobile) */}
        <div ref={ticketRef} className="ticket">
          <span className="hole tl" aria-hidden="true" />
          <span className="hole tr" aria-hidden="true" />
          <span className="hole bl" aria-hidden="true" />
          <span className="hole br" aria-hidden="true" />
          <h2 ref={ticketTitleRef}>VELL LOOKBOOK</h2>
          <div ref={ticketRowsRef} className="rows">
            <div>STUDIO VELL</div>
            <div>E-COMMERCE</div>
            <div>2026</div>
          </div>
        </div>

        {/* Case Description (Left on Desktop, Under Ticket on Mobile) */}
        <div ref={descRef} className="desc">
          <div ref={descKeyRef} className="k">
            // vell lookbook
          </div>
          <p ref={descTextRef}>
            — a runway lookbook where every look steps forward on scroll and the cart
            follows along.
          </p>
          <div ref={descNumRef} className="num">
            01 / 03
          </div>
        </div>

        {/* Prev / Next Case Buttons */}
        <button
          ref={prevBtnRef}
          type="button"
          className="nav-case prev dim"
          onClick={() => actionsRef.current.prevCase()}
        >
          <span className="c">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </svg>
          </span>
          <span className="lbl">
            previous <br />
            case
          </span>
        </button>

        <button
          ref={nextBtnRef}
          type="button"
          className="nav-case next"
          onClick={() => actionsRef.current.nextCase()}
        >
          <span className="c">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
          <span className="lbl">
            next <br />
            case
          </span>
        </button>

        {/* Scroll Hint */}
        <div ref={hintRef} className="hint pre">
          <span className="line" aria-hidden="true">
            <span className="bead" />
          </span>
          <span>scroll into the work</span>
        </div>

        {/* Bottom Horizontal Marquee */}
        <div ref={marqueeRef} className="hero-marquee pre" aria-hidden="true">
          <div className="hero-marquee-track">
            {[0, 1].map((copyIdx) => (
              <div key={copyIdx} className="hero-marquee-group">
                <span>CREATIVE DEVELOPMENT</span>
                <span className="m-dot">·</span>
                <span>DESIGN × TECHNOLOGY</span>
                <span className="m-dot">·</span>
                <span>INTERACTIVE ARCHITECTURE</span>
                <span className="m-dot">·</span>
                <span>MOTION DIRECTION</span>
                <span className="m-dot">·</span>
                <span>PHILIPPINES — 14°35&apos;N 120°58&apos;E</span>
                <span className="m-dot">·</span>
                <span>SECTION 01 / 03</span>
                <span className="m-dot">·</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
