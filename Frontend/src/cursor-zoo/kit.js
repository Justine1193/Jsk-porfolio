// Flat paper-and-ink drawing kit on top of three.js.
// World units are CSS pixels, y points down, camera is orthographic.
// Higher z is closer to the viewer; every material is flat (MeshBasicMaterial),
// so the scene reads as cut paper and pencil, never as glossy 3D.
import * as THREE from 'three'

export const C = {
  paper: 0xf4f0e6,
  graphite: 0x2a2a2a,
  pencil: 0x6e6b64,
  ink: 0x2643a6,
  hl: 0xf3df63,
  red: 0xc8443b,
  tape: 0xe8dcc2,
}

export const rnd = (a, b) => a + Math.random() * (b - a)
export const lerp = (a, b, t) => a + (b - a) * t
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
/** frame-rate independent exponential smoothing; `rate` is the per-60Hz-frame blend. */
export const damp = (a, b, rate, k) => a + (b - a) * (1 - Math.pow(1 - rate, k))
export const dampAngle = (a, b, rate, k) => {
  const d = ((((b - a + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI
  return a + d * (1 - Math.pow(1 - rate, k))
}
export const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many)

const DS = THREE.DoubleSide
const matCache = new Map()
export const mat = (c) => {
  let m = matCache.get(c)
  if (!m) {
    m = new THREE.MeshBasicMaterial({ color: c, side: DS })
    matCache.set(c, m)
  }
  return m
}
export const vertexMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: DS })
/** a flat pencil shadow: hard-edged, translucent graphite, never blurred */
export const shadowMat = new THREE.MeshBasicMaterial({
  color: C.graphite,
  transparent: true,
  opacity: 0.1,
  depthWrite: false,
  side: DS,
})

const unitCircle = new THREE.CircleGeometry(1, 48)
unitCircle.userData.keep = true
export const unitDiamondGeo = (() => {
  const s = new THREE.Shape()
  s.moveTo(1, 0).lineTo(0, 0.8).lineTo(-1, 0).lineTo(0, -0.8).closePath()
  const g = new THREE.ShapeGeometry(s)
  g.userData.keep = true
  return g
})()
export const unitPlane = (() => {
  const g = new THREE.PlaneGeometry(1, 1)
  g.userData.keep = true
  return g
})()

const _tmp = new THREE.Color()
const colCache = new Map()
const rgb = (hex) => {
  let c = colCache.get(hex)
  if (!c) {
    _tmp.set(hex)
    c = [_tmp.r, _tmp.g, _tmp.b]
    colCache.set(hex, c)
  }
  return c
}

/**
 * A variable-width polyline drawn as a strip of quads. Used for every stroke:
 * snake body, tentacles, legs, thread, webs, whiskers, outlines of polygons.
 * Points are {x, y, w?}; a point with w set overrides the width function, and
 * w:0 pairs let one ribbon hold several disconnected lines (see multi()).
 */
export class Ribbon {
  constructor(max, o = {}) {
    const { color = C.graphite, z = 0, closed = false, colored = false, material } = o
    this.max = max
    this.closed = closed
    this.segs = closed ? max : max - 1
    const verts = this.segs * 4
    this.pos = new Float32Array(verts * 3)
    const idx = new Uint16Array(this.segs * 6)
    for (let s = 0; s < this.segs; s++) {
      const b = s * 4
      idx.set([b, b + 1, b + 2, b + 1, b + 3, b + 2], s * 6)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage))
    if (colored) {
      this.col = new Float32Array(verts * 3)
      g.setAttribute('color', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage))
    }
    g.setIndex(new THREE.BufferAttribute(idx, 1))
    g.setDrawRange(0, 0)
    this.mesh = new THREE.Mesh(g, material || (colored ? vertexMat : mat(color)))
    this.mesh.position.z = z
    this.mesh.frustumCulled = false
    this.nx = new Float32Array(max)
    this.ny = new Float32Array(max)
    this.ox = new Float32Array(max)
    this.oy = new Float32Array(max)
  }

  set(pts, width = 2, colorAt) {
    const n = Math.min(pts.length, this.max)
    const g = this.mesh.geometry
    if (n < 2) {
      g.setDrawRange(0, 0)
      return
    }
    const closed = this.closed
    const segN = closed ? n : n - 1
    const { nx, ny, ox, oy, pos } = this
    for (let s = 0; s < segN; s++) {
      const a = pts[s]
      const b = pts[(s + 1) % n]
      const dx = b.x - a.x
      const dy = b.y - a.y
      const l = Math.hypot(dx, dy)
      if (l < 1e-5) nx[s] = NaN
      else {
        nx[s] = -dy / l
        ny[s] = dx / l
      }
    }
    for (let i = 0; i < n; i++) {
      let a, b
      if (closed) {
        a = (i - 1 + segN) % segN
        b = i % segN
      } else {
        a = Math.max(i - 1, 0)
        b = Math.min(i, segN - 1)
      }
      let n1x = nx[a], n1y = ny[a], n2x = nx[b], n2y = ny[b]
      if (n1x !== n1x) { n1x = n2x; n1y = n2y }
      if (n2x !== n2x) { n2x = n1x; n2y = n1y }
      if (n1x !== n1x) { n1x = 0; n1y = 1; n2x = 0; n2y = 1 }
      let mx = n1x + n2x
      let my = n1y + n2y
      const ml = Math.hypot(mx, my)
      if (ml < 1e-4) { mx = n1x; my = n1y } else { mx /= ml; my /= ml }
      const sc = 1 / Math.max(mx * n1x + my * n1y, 0.45)
      const p = pts[i]
      const w = (p.w !== undefined ? p.w : typeof width === 'function' ? width(i, n) : width) * 0.5 * sc
      ox[i] = mx * w
      oy[i] = my * w
    }
    for (let s = 0; s < segN; s++) {
      const ia = s
      const ib = (s + 1) % n
      const a = pts[ia]
      const b = pts[ib]
      const o = s * 12
      pos[o] = a.x + ox[ia]; pos[o + 1] = a.y + oy[ia]
      pos[o + 3] = a.x - ox[ia]; pos[o + 4] = a.y - oy[ia]
      pos[o + 6] = b.x + ox[ib]; pos[o + 7] = b.y + oy[ib]
      pos[o + 9] = b.x - ox[ib]; pos[o + 10] = b.y - oy[ib]
      if (colorAt) {
        const c = rgb(colorAt(s))
        for (let v = 0; v < 4; v++) {
          this.col[o + v * 3] = c[0]
          this.col[o + v * 3 + 1] = c[1]
          this.col[o + v * 3 + 2] = c[2]
        }
      }
    }
    g.attributes.position.needsUpdate = true
    if (colorAt) g.attributes.color.needsUpdate = true
    g.setDrawRange(0, segN * 6)
  }
}

/** Several separate polylines in one ribbon (one draw call). */
export function multi(lines, w = 2) {
  const out = []
  lines.forEach((ln, j) => {
    const n = ln.length
    if (j > 0) {
      const last = out[out.length - 1]
      out.push({ x: last.x, y: last.y, w: 0 }, { x: ln[0].x, y: ln[0].y, w: 0 })
    }
    ln.forEach((p, i) => out.push({ x: p.x, y: p.y, w: typeof w === 'function' ? w(i, n, j) : w }))
  })
  return out
}

/** A filled convex-ish polygon (fan from centroid) with an inked outline. */
export class DynPoly {
  constructor(max, fill, o = {}) {
    const { line = C.graphite, w = 1.8, z = 0, material } = o
    this.w = w
    this.max = max
    this.group = new THREE.Group()
    this.fpos = new Float32Array((max + 1) * 3)
    this.fidx = new Uint16Array(max * 3)
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(this.fpos, 3).setUsage(THREE.DynamicDrawUsage))
    g.setIndex(new THREE.BufferAttribute(this.fidx, 1).setUsage(THREE.DynamicDrawUsage))
    g.setDrawRange(0, 0)
    this.fill = new THREE.Mesh(g, material || mat(fill))
    this.fill.position.z = z
    this.fill.frustumCulled = false
    this.group.add(this.fill)
    if (w > 0) {
      this.outline = new Ribbon(max, { closed: true, color: line, z: z + 0.003 })
      this.group.add(this.outline.mesh)
    }
  }

  set(pts) {
    const n = Math.min(pts.length, this.max)
    let cx = 0
    let cy = 0
    for (let i = 0; i < n; i++) { cx += pts[i].x; cy += pts[i].y }
    cx /= n; cy /= n
    const f = this.fpos
    f[0] = cx; f[1] = cy; f[2] = 0
    for (let i = 0; i < n; i++) {
      f[3 + i * 3] = pts[i].x
      f[4 + i * 3] = pts[i].y
      f[5 + i * 3] = 0
      this.fidx[i * 3] = 0
      this.fidx[i * 3 + 1] = 1 + i
      this.fidx[i * 3 + 2] = 1 + ((i + 1) % n)
    }
    const g = this.fill.geometry
    g.attributes.position.needsUpdate = true
    g.index.needsUpdate = true
    g.setDrawRange(0, n * 3)
    if (this.outline) this.outline.set(pts, this.w)
  }
}

export function poly(pts, fill, o) {
  const p = new DynPoly(pts.length, fill, o)
  p.set(pts)
  return p.group
}

/** An ellipse with an inked rim. g.set(rx, ry) resizes it. */
export function ell(rx, ry, fill, o = {}) {
  const { line = C.graphite, w = 1.8, z = 0 } = o
  const g = new THREE.Group()
  const inner = new THREE.Mesh(unitCircle, mat(fill))
  let outer = null
  if (w > 0) {
    outer = new THREE.Mesh(unitCircle, mat(line))
    outer.position.z = z
    g.add(outer)
    inner.position.z = z + 0.003
  } else inner.position.z = z
  g.add(inner)
  g.set = (x, y = x) => {
    if (outer) outer.scale.set(x + w / 2, y + w / 2, 1)
    inner.scale.set(Math.max(x - w / 2, 0.1), Math.max(y - w / 2, 0.1), 1)
  }
  g.set(rx, ry)
  return g
}

export function blob(rx, ry, z = 1) {
  const m = new THREE.Mesh(unitCircle, shadowMat)
  m.scale.set(rx, ry, 1)
  m.position.z = z
  return m
}

export function inst(count, fill) {
  const im = new THREE.InstancedMesh(unitCircle, mat(fill), count)
  im.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  im.frustumCulled = false
  return im
}
const _m = new THREE.Matrix4()
const _q = new THREE.Quaternion()
const _p = new THREE.Vector3()
const _s = new THREE.Vector3()
const _zAxis = new THREE.Vector3(0, 0, 1)
export function setInst(im, i, x, y, z, rot, sx, sy) {
  _p.set(x, y, z)
  _q.setFromAxisAngle(_zAxis, rot)
  _s.set(sx, sy, 1)
  _m.compose(_p, _q, _s)
  im.setMatrixAt(i, _m)
}

/** Sample a quadratic bezier, endpoints included. */
export function qpts(p0, c, p1, n = 8) {
  const out = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const u = 1 - t
    out.push({ x: u * u * p0.x + 2 * u * t * c.x + t * t * p1.x, y: u * u * p0.y + 2 * u * t * c.y + t * t * p1.y })
  }
  return out
}

export function roundRect(x, y, w, h, r, seg = 4) {
  const pts = []
  const corner = (cx, cy, a0) => {
    for (let i = 0; i <= seg; i++) {
      const a = a0 + (i / seg) * (Math.PI / 2)
      pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r })
    }
  }
  corner(x + w - r, y + r, -Math.PI / 2)
  corner(x + w - r, y + h - r, 0)
  corner(x + r, y + h - r, Math.PI / 2)
  corner(x + r, y + r, Math.PI)
  return pts
}

export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3)
