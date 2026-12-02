import gsap from 'gsap'

/**
 * Cursor layer for the edition hero:
 *  - depth parallax (layers drift by `depth` px toward / against the cursor)
 *  - blueprint lens (CSS-masked circle that follows the cursor)
 *  - magnetic buttons
 *
 * Writes only the CSS `translate` property and CSS custom properties, so it
 * composes with GSAP's transform tweens instead of fighting them. Runs on the
 * shared gsap.ticker; nothing here touches React state.
 *
 * @param {object} o
 * @param {{el: Element, depth: number}[]} o.layers
 * @param {HTMLElement} o.lens        element carrying --lx/--ly/--lr (viewport px)
 * @param {HTMLElement} o.wordmark    wrapper carrying --wx/--wy/--lr (its own box)
 * @param {HTMLElement} o.readout     text node host for the X/Y readout
 * @param {Element[]} o.magnets
 * @param {() => boolean} o.isLive    true while the hero is fully open & on screen
 * @returns {() => void} cleanup
 */
export function attachHeroCursor({ layers, lens, wordmark, readout, magnets, isLive }) {
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  if (RM || !canHover) return () => {}

  const LENS_R = 150
  const MAG_RADIUS = 70
  const pointer = { x: 0, y: 0, nx: 0, ny: 0, inside: false }
  const lensState = { x: 0, y: 0, r: 0, key: '', label: '' }

  const L = layers.filter((l) => l.el).map((l) => ({ ...l, cx: 0, cy: 0 }))
  const M = magnets.filter(Boolean).map((el) => ({ el, cx: 0, cy: 0, tx: 0, ty: 0 }))
  const wmLayer = L.find((l) => l.el === wordmark)

  const updateMagnets = () => {
    M.forEach((m) => {
      if (!pointer.inside) {
        m.tx = 0
        m.ty = 0
        return
      }
      const r = m.el.getBoundingClientRect()
      const bx = r.left + r.width / 2 - m.cx
      const by = r.top + r.height / 2 - m.cy
      const dx = pointer.x - bx
      const dy = pointer.y - by
      const reachX = r.width / 2 + MAG_RADIUS
      const reachY = r.height / 2 + MAG_RADIUS
      if (Math.abs(dx) < reachX && Math.abs(dy) < reachY) {
        const falloff = 1 - Math.max(Math.abs(dx) / reachX, Math.abs(dy) / reachY)
        const s = 0.3 * (0.55 + 0.45 * falloff)
        m.tx = dx * s
        m.ty = dy * s
      } else {
        m.tx = 0
        m.ty = 0
      }
    })
  }

  // Cached once per move (a read), so the ticker only writes
  let wmBase = { left: 0, top: 0 }
  const onMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
    pointer.inside = true
    pointer.x = e.clientX
    pointer.y = e.clientY
    pointer.nx = (e.clientX / window.innerWidth) * 2 - 1
    pointer.ny = (e.clientY / window.innerHeight) * 2 - 1
    if (wordmark) {
      const r = wordmark.getBoundingClientRect()
      wmBase = { left: r.left - (wmLayer?.cx || 0), top: r.top - (wmLayer?.cy || 0) }
    }
    updateMagnets()
  }
  const onLeave = () => {
    pointer.inside = false
    updateMagnets()
  }

  const lerp = (a, b, k) => {
    const v = a + (b - a) * k
    return Math.abs(b - v) < 0.01 ? b : v
  }

  const onTick = (_t, deltaMs) => {
    const dt = Math.min(deltaMs, 64) / 16.667
    const kLayer = 1 - Math.pow(1 - 0.06, dt)
    const kMag = 1 - Math.pow(1 - 0.18, dt)
    const kLens = 1 - Math.pow(1 - 0.16, dt)
    const kR = 1 - Math.pow(1 - 0.1, dt)
    const live = pointer.inside && isLive()

    L.forEach((l) => {
      const x = lerp(l.cx, live ? pointer.nx * l.depth : 0, kLayer)
      const y = lerp(l.cy, live ? pointer.ny * l.depth * 0.6 : 0, kLayer)
      if (x !== l.cx || y !== l.cy) {
        l.cx = x
        l.cy = y
        l.el.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`
      }
    })

    if (lens) {
      if (lensState.r < 0.5 && live) {
        lensState.x = pointer.x
        lensState.y = pointer.y
      }
      lensState.x = lerp(lensState.x, pointer.x, kLens)
      lensState.y = lerp(lensState.y, pointer.y, kLens)
      lensState.r = lerp(lensState.r, live ? LENS_R : 0, kR)
      const r = lensState.r < 0.5 ? 0 : lensState.r
      const key = `${lensState.x.toFixed(1)}|${lensState.y.toFixed(1)}|${r.toFixed(1)}|${(wmLayer?.cx || 0).toFixed(1)}|${(wmLayer?.cy || 0).toFixed(1)}`
      if (key !== lensState.key) {
        lensState.key = key
        lens.style.setProperty('--lx', `${lensState.x.toFixed(1)}px`)
        lens.style.setProperty('--ly', `${lensState.y.toFixed(1)}px`)
        lens.style.setProperty('--lr', `${r.toFixed(1)}px`)
        if (wordmark) {
          // Lens centre in the wordmark's own (parallax-shifted) box
          const wx = lensState.x - wmBase.left - (wmLayer?.cx || 0)
          const wy = lensState.y - wmBase.top - (wmLayer?.cy || 0)
          wordmark.style.setProperty('--wx', `${wx.toFixed(1)}px`)
          wordmark.style.setProperty('--wy', `${wy.toFixed(1)}px`)
          wordmark.style.setProperty('--lr', `${r.toFixed(1)}px`)
        }
      }
      if (readout && r > 0) {
        const pad = (n) => String(Math.max(0, Math.round(n))).padStart(4, '0')
        const label = `X ${pad(lensState.x)} · Y ${pad(lensState.y)}`
        if (label !== lensState.label) {
          lensState.label = label
          readout.textContent = label
        }
      }
    }

    M.forEach((m) => {
      const x = lerp(m.cx, m.tx, kMag)
      const y = lerp(m.cy, m.ty, kMag)
      if (x !== m.cx || y !== m.cy) {
        m.cx = x
        m.cy = y
        m.el.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`
      }
    })
  }

  window.addEventListener('pointermove', onMove, { passive: true })
  document.documentElement.addEventListener('pointerleave', onLeave)
  window.addEventListener('blur', onLeave)
  gsap.ticker.add(onTick)

  return () => {
    gsap.ticker.remove(onTick)
    window.removeEventListener('pointermove', onMove)
    document.documentElement.removeEventListener('pointerleave', onLeave)
    window.removeEventListener('blur', onLeave)
    ;[...L, ...M].forEach(({ el }) => {
      el.style.translate = ''
    })
    lens?.style.setProperty('--lr', '0px')
    wordmark?.style.setProperty('--lr', '0px')
  }
}
