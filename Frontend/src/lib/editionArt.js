// Code-drawn "construction" art for the edition layout.
// Everything here is plain geometry, generated once and rendered as SVG.

export const PHI = 1.6180339887

/**
 * Golden-rectangle subdivision + quarter-arc spiral, like a Renaissance
 * construction drawing. Returns { lines: [[x1,y1,x2,y2]], arcs: [d] } in a
 * 1618 × 1000 box.
 */
export function goldenConstruction(steps = 9) {
  let x = 0
  let y = 0
  let w = 1618
  let h = 1000
  const lines = []
  const arcs = []
  for (let i = 0; i < steps; i++) {
    const dir = i % 4
    if (dir === 0) {
      const s = h
      lines.push([x + s, y, x + s, y + h])
      arcs.push(`M ${x} ${y + s} A ${s} ${s} 0 0 1 ${x + s} ${y}`)
      x += s
      w -= s
    } else if (dir === 1) {
      const s = w
      lines.push([x, y + s, x + w, y + s])
      arcs.push(`M ${x} ${y} A ${s} ${s} 0 0 1 ${x + s} ${y + s}`)
      y += s
      h -= s
    } else if (dir === 2) {
      const s = h
      lines.push([x + w - s, y, x + w - s, y + h])
      arcs.push(`M ${x + w} ${y} A ${s} ${s} 0 0 1 ${x + w - s} ${y + s}`)
      w -= s
    } else {
      const s = w
      lines.push([x, y + h - s, x + w, y + h - s])
      arcs.push(`M ${x + w} ${y + h} A ${s} ${s} 0 0 1 ${x} ${y + h - s}`)
      h -= s
    }
  }
  return { lines, arcs, eye: { x: x + w / 2, y: y + h / 2 } }
}

// Small deterministic PRNG so the torn edges look the same on every load.
export function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * A torn-paper top edge as a closed SVG path in a 1440 × 48 box.
 * The paper fills everything below the ragged line.
 */
export function tornEdgePath(seed = 7) {
  const rnd = mulberry32(seed)
  const W = 1440
  const H = 48
  const pts = []
  let x = 0
  while (x < W) {
    // Mostly small fibres, occasionally a bigger bite out of the edge
    const bite = rnd() < 0.12 ? 10 + rnd() * 14 : rnd() * 9
    pts.push([x, 18 + bite])
    x += 6 + rnd() * 16
  }
  pts.push([W, 22])
  const d = pts.map(([px, py], i) => `${i ? 'L' : 'M'} ${px.toFixed(1)} ${py.toFixed(1)}`).join(' ')
  return `${d} L ${W} ${H} L 0 ${H} Z`
}

export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI']
