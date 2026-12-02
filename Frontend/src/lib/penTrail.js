import gsap from 'gsap'

/**
 * Ballpoint ink trail that follows the cursor and fades out, drawn on a canvas.
 * Runs on the shared gsap.ticker (no extra rAF loop). Off for reduced motion and
 * touch-only devices.
 *
 * @param {HTMLCanvasElement} canvas
 * @param {() => boolean} isLive  only records ink while this returns true
 * @returns {() => void} cleanup
 */
export function attachPenTrail(canvas, isLive) {
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  if (!canvas || RM || !fine) return () => {}

  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}

  const LIFE = 950 // ms a stroke stays visible
  const GAP = 90 // ms without movement = pen lifted
  const INK = '38, 67, 166' // ballpoint blue
  let points = []
  let drawn = false

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  resize()

  const onMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
    if (!isLive()) return
    const r = canvas.getBoundingClientRect()
    points.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() })
    if (points.length > 160) points.shift()
  }

  const onTick = () => {
    const now = performance.now()
    points = points.filter((p) => now - p.t < LIFE)
    if (!points.length) {
      if (drawn) {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        drawn = false
      }
      return
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1]
      const b = points[i]
      if (b.t - a.t > GAP) continue
      const life = 1 - (now - b.t) / LIFE
      ctx.strokeStyle = `rgba(${INK}, ${(0.85 * life).toFixed(3)})`
      ctx.lineWidth = 0.8 + 1.8 * life
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(b.x, b.y)
      ctx.stroke()
    }
    drawn = true
  }

  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('resize', resize)
  gsap.ticker.add(onTick)

  return () => {
    gsap.ticker.remove(onTick)
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('resize', resize)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
  }
}
