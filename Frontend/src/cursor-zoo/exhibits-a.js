import * as THREE from 'three'
import {
  C, rnd, lerp, clamp, damp, dampAngle, plural,
  Ribbon, DynPoly, multi, poly, ell, blob, inst, setInst, qpts, roundRect,
  shadowMat, mat, unitDiamondGeo,
} from './kit.js'

/* ---------- Snake: follows in an S-curve, eats berries, gulps ---------- */
export function Snake(E) {
  const { m, g } = E
  const SP = 7
  const START = 26
  const MAX = 150
  const seg = Array.from({ length: START }, (_, i) => ({ x: -30 - i * SP, y: E.H * 0.5 }))
  const sh = Array.from({ length: MAX }, () => ({ x: 0, y: 0 }))
  const bugs = []
  let t = 0, strike = 0, eaten = 0, grow = 0, growAcc = 0, nextBug = 20, ang = 0
  const st = { open: 0, hs: 0, gp: -1 }

  const shadow = new Ribbon(MAX, { material: shadowMat, z: 1 })
  const outline = new Ribbon(MAX, { color: C.graphite, z: 10 })
  const body = new Ribbon(MAX, { colored: true, z: 10.1 })
  g.add(shadow.mesh, outline.mesh, body.mesh)
  const diamonds = []

  const head = new THREE.Group()
  head.position.z = 12
  g.add(head)
  const headPoly = new DynPoly(24, C.ink, { w: 2 })
  const mouth = new DynPoly(3, C.red, { w: 0, z: 0.02 })
  head.add(headPoly.group, mouth.group)
  const eyes = [-1, 1].map((s) => {
    const e = ell(3.3, 3.3, C.hl, { w: 0, z: 0.04 })
    e.position.set(5, s * 4.5, 0)
    const p = ell(1.7, 1.7, C.graphite, { w: 0, z: 0.06 })
    p.position.set(5.6, s * 4.5, 0)
    head.add(e, p)
    return p
  })
  const tongue = new Ribbon(12, { color: C.red, z: -0.05 })
  head.add(tongue.mesh)

  const rad = (i) => {
    const N = seg.length
    return i < 3 ? 7.5 + i * 0.8 : Math.max(1.5, 9.5 * (1 - Math.pow((i - 3) / (N - 3), 1.6)))
  }
  const bulge = (i) => {
    if (st.gp < 0) return 0
    const d = i - (1 + st.gp * 16)
    return 6 * Math.exp((-d * d) / 6)
  }

  function makeBerry() {
    const grp = new THREE.Group()
    const stem = new Ribbon(6, { color: C.graphite })
    stem.set(qpts({ x: 0, y: -7 }, { x: 2, y: -12 }, { x: 6, y: -13 }, 5), 1.6)
    const b = ell(7, 7, C.red, { w: 1.8, z: 0.01 })
    const shine = ell(1.5, 1.5, C.paper, { w: 0, z: 0.03 })
    shine.position.set(-2.2, -2.2, 0)
    const s = blob(6, 3, -2)
    s.position.set(3, 8, -2)
    grp.add(s, stem.mesh, b, shine)
    return grp
  }
  function spawn() {
    if (bugs.length >= 3) return
    const pad = 70
    const bottom = E.H - 80
    let x, y, tries = 0
    do {
      x = rnd(pad, E.W - pad)
      y = rnd(110, Math.max(160, bottom))
      tries++
    } while (tries < 20 && Math.hypot(x - seg[0].x, y - seg[0].y) < 120)
    const grp = makeBerry()
    grp.position.set(x, y, 5)
    grp.scale.set(0.001, 0.001, 1)
    g.add(grp)
    E.to(grp.scale, { x: 1, y: 1, duration: 0.75, ease: 'elastic.out(1,0.5)', delay: 0.05 })
    bugs.push({ x, y, ph: rnd(0, 7), grp })
  }
  spawn()
  spawn()

  function eatFx() {
    const tl = E.tl()
    tl.to(st, { open: 0.7, duration: 0.06, ease: 'power2.out' })
      .to(st, { open: 0, duration: 0.45, ease: 'power2.inOut' })
    E.to(st, { hs: 1, duration: 0.07, ease: 'power2.out' })
    E.to(st, { hs: 0, duration: 0.7, ease: 'elastic.out(1,0.35)', delay: 0.07 })
    st.gp = 0
    E.to(st, { gp: 1, duration: 0.85, ease: 'sine.inOut', onComplete: () => (st.gp = -1) })
  }

  const colorAt = (i) => (((i >> 2) & 1) ? C.hl : C.ink)

  return {
    desc: 'Follows the cursor in an S-curve and eats the berries that sprout on the page. Click to strike.',
    click() {
      strike = 14
      const tl = E.tl()
      tl.to(st, { open: 1, duration: 0.07, ease: 'power2.out' }).to(st, { open: 0, duration: 0.4, ease: 'power3.out' }, '+=0.12')
    },
    update(k) {
      t += k
      strike = Math.max(0, strike - k)
      const h = seg[0]
      const dx = m.x - h.x
      const dy = m.y - h.y
      const d = Math.hypot(dx, dy) || 1
      const sp = Math.min(d * (1 - Math.pow(0.88, k)), (strike > 0 ? 22 : 12) * k)
      const wob = d > 24 ? Math.cos(t * 0.2) * 2.2 * k : 0
      h.x += (dx / d) * sp - (dy / d) * wob
      h.y += (dy / d) * sp + (dx / d) * wob
      for (let i = 1; i < seg.length; i++) {
        const a = seg[i - 1], b = seg[i]
        const ddx = a.x - b.x, ddy = a.y - b.y
        const dd = Math.hypot(ddx, ddy) || 1
        b.x = a.x - (ddx / dd) * SP
        b.y = a.y - (ddy / dd) * SP
      }
      ang = dampAngle(ang, Math.atan2(h.y - seg[2].y, h.x - seg[2].x), 0.35, k)
      const mx = h.x + Math.cos(ang) * 14
      const my = h.y + Math.sin(ang) * 14
      for (let i = bugs.length - 1; i >= 0; i--) {
        const b = bugs[i]
        if (Math.hypot(b.x - mx, b.y - my) < (strike > 0 ? 30 : 20)) {
          bugs.splice(i, 1)
          eaten++
          grow += 3
          nextBug = t + 50
          eatFx()
          E.to(b.grp.position, { x: mx, y: my, duration: 0.14, ease: 'power2.in' })
          E.to(b.grp.scale, { x: 0.2, y: 0.2, duration: 0.14, ease: 'power2.in', onComplete: () => E.drop(b.grp) })
          E.say(plural(eaten, 'berry eaten', 'berries eaten'))
        }
      }
      growAcc += k
      while (grow > 0 && seg.length < MAX && growAcc >= 3) {
        growAcc -= 3
        const tail = seg[seg.length - 1]
        seg.push({ x: tail.x, y: tail.y })
        grow--
      }
      if (growAcc > 3) growAcc = 3
      if (bugs.length < 2 && t > nextBug) { spawn(); nextBug = t + 90 }
      for (const b of bugs) b.grp.position.y = b.y + Math.sin(t * 0.08 + b.ph) * 1.2

      // body
      const N = seg.length
      for (let i = 0; i < N; i++) { sh[i].x = seg[i].x + 5; sh[i].y = seg[i].y + 8 }
      const wBody = (i) => rad(i) * 2 + bulge(i)
      shadow.set(sh.length === N ? sh : sh.slice(0, N), (i) => wBody(i) + 3.4)
      outline.set(seg, (i) => wBody(i) + 3.4)
      body.set(seg, wBody, colorAt)
      // diamonds along the back
      let j = 0
      for (let i = 5; i < N - 3; i += 8, j++) {
        let d2 = diamonds[j]
        if (!d2) {
          d2 = new THREE.Mesh(unitDiamondGeo, mat(C.graphite))
          d2.position.z = 10.4
          g.add(d2)
          diamonds[j] = d2
        }
        const p = seg[i], q = seg[i - 1], r = rad(i) * 0.55
        d2.visible = true
        d2.position.x = p.x
        d2.position.y = p.y
        d2.rotation.z = Math.atan2(q.y - p.y, q.x - p.x)
        d2.scale.set(r, r, 1)
      }
      for (; j < diamonds.length; j++) diamonds[j].visible = false

      // head
      head.position.x = h.x
      head.position.y = h.y
      head.rotation.z = ang
      head.scale.set(1 + 0.2 * st.hs, 1 - 0.13 * st.hs, 1)
      const o = st.open * 7
      headPoly.set(
        qpts({ x: -6, y: -8 }, { x: 10, y: -9 - o * 0.3 }, { x: 17, y: -2 - o }, 7).concat(
          qpts({ x: 17, y: 2 + o }, { x: 10, y: 9 + o * 0.3 }, { x: -6, y: 8 }, 7),
        ),
      )
      mouth.group.visible = o > 0.6
      if (o > 0.6) mouth.set([{ x: 16, y: -o }, { x: 7, y: 0 }, { x: 16, y: o }])
      const ex = clamp((m.x - h.x) * 0.01, -1, 1)
      eyes.forEach((p, i) => p.position.set(5.6 + ex * 0.4, (i ? 1 : -1) * 4.5, 0))
      const flick = Math.max(0, Math.sin(t * 0.12) * 14)
      const f = o > 0.6 ? 4 : flick
      const lines = [[{ x: 15, y: 0 }, { x: 17 + f, y: 0 }]]
      if (f > 4) {
        lines.push([{ x: 17 + f, y: 0 }, { x: 21 + f, y: -3 }], [{ x: 17 + f, y: 0 }, { x: 21 + f, y: 3 }])
      }
      tongue.set(multi(lines, 1.6), 1.6)
    },
  }
}

/* ---------- Moths: light a candle and they leave you for it ---------- */
export function Moths(E) {
  const { m, g } = E
  const COUNT = 40
  const F = Array.from({ length: COUNT }, () => {
    const edge = Math.random() < 0.5
    return {
      x: edge ? (Math.random() < 0.5 ? -30 : E.W + 30) : rnd(0, E.W),
      y: edge ? rnd(0, E.H) : Math.random() < 0.5 ? -30 : E.H + 30,
      vx: 0, vy: 0, ph: rnd(0, 7), s: rnd(0.7, 1.2),
    }
  })
  const lamps = []
  let t = 0, lit = 0
  const wingOut = inst(COUNT * 2, C.graphite)
  const wingIn = inst(COUNT * 2, C.paper)
  const bodyI = inst(COUNT, C.graphite)
  g.add(wingOut, wingIn, bodyI)

  // the cursor is the lamp: a highlighter disc with pencilled rays
  const lamp = new THREE.Group()
  lamp.position.z = 4
  const disc = ell(20, 20, C.hl, { w: 0 })
  lamp.add(disc)
  const rays = []
  for (let i = 0; i < 10; i++) {
    const r = ell(1, 1, C.pencil, { w: 0, z: 0.01 })
    const a = (i / 10) * Math.PI * 2
    r.userData.a = a
    lamp.add(r)
    rays.push(r)
  }
  g.add(lamp)

  function makeCandle() {
    const grp = new THREE.Group()
    const halo = ell(24, 24, C.hl, { w: 0, z: 0 })
    halo.position.set(0, -20, 0)
    const wax = poly(roundRect(-7, -12, 14, 22, 2, 3), C.paper, { w: 2, z: 0.05 })
    const wick = new Ribbon(2, { z: 0.08 })
    wick.set([{ x: 0, y: -12 }, { x: 0, y: -17 }], 1.4)
    const flame = new THREE.Group()
    flame.position.set(0, -16, 0.1)
    flame.add(poly(qpts({ x: 0, y: -14 }, { x: 6, y: -5 }, { x: 0, y: 0 }, 5).concat(qpts({ x: 0, y: 0 }, { x: -6, y: -5 }, { x: 0, y: -14 }, 5).slice(1, -1)), C.red, { w: 0 }))
    const s = blob(11, 4, -4)
    s.position.set(4, 12, -4)
    grp.add(s, halo, wax, wick.mesh, flame)
    grp.userData.flame = flame
    grp.userData.halo = halo
    return grp
  }

  return {
    desc: 'Moths circle the cursor like a lamp. Click to light a candle and they will leave you for it.',
    click(x, y) {
      const grp = makeCandle()
      grp.position.set(x, y, 6)
      grp.scale.set(0.001, 0.001, 1)
      g.add(grp)
      E.to(grp.scale, { x: 1, y: 1, duration: 0.8, ease: 'elastic.out(1,0.45)' })
      lamps.push({ x, y, life: 420, grp, s: 1 })
      if (lamps.length > 3) {
        const old = lamps.shift()
        E.to(old.grp.scale, { x: 0.001, y: 0.001, duration: 0.25, ease: 'back.in(2)', onComplete: () => E.drop(old.grp) })
      }
      lit++
      E.say(plural(lit, 'candle lit', 'candles lit'))
      for (const f of F) { f.vx += rnd(-3, 3); f.vy += rnd(-3, 3) }
    },
    update(k) {
      t += k
      for (let i = lamps.length - 1; i >= 0; i--) {
        const l = lamps[i]
        l.life -= k
        const burn = clamp(l.life / 70, 0, 1)
        l.grp.userData.flame.scale.set(burn * (1 + Math.sin(t * 0.3 + l.x) * 0.07), burn * (1 + Math.sin(t * 0.37 + l.x) * 0.12), 1)
        l.grp.userData.flame.rotation.z = Math.sin(t * 0.21 + l.y) * 0.1
        l.grp.userData.halo.set(burn * (24 + Math.sin(t * 0.3 + l.x) * 1.5))
        if (l.life <= 0) {
          lamps.splice(i, 1)
          E.drop(l.grp)
        }
      }
      const drag = Math.pow(0.95, k)
      for (const f of F) {
        let tx = m.x, ty = m.y, R = 110, bd = Infinity
        for (const l of lamps) {
          const d = Math.hypot(l.x - f.x, l.y - f.y)
          if (d < bd) { bd = d; tx = l.x; ty = l.y - 18; R = 60 }
        }
        const dx = tx - f.x, dy = ty - f.y
        const d = Math.hypot(dx, dy) || 1
        const pull = d > R ? 0.05 : -0.03
        f.vx += (dx / d * pull + (-dy / d) * 0.07 + Math.cos(t * 0.03 + f.ph) * 0.06) * k
        f.vy += (dy / d * pull + (dx / d) * 0.07 + Math.sin(t * 0.04 + f.ph) * 0.06) * k
        f.vx *= drag; f.vy *= drag
        f.x += f.vx * k; f.y += f.vy * k
      }
      lamp.position.x = m.x
      lamp.position.y = m.y
      disc.set(20 + Math.sin(t * 0.07) * 0.8)
      rays.forEach((r, i) => {
        const a = r.userData.a + t * 0.004
        const len = i % 2 ? 7 : 11
        r.position.set(Math.cos(a) * (27 + len / 2), Math.sin(a) * (27 + len / 2), 0.01)
        r.rotation.z = a
        r.set(len / 2, 0.9)
      })
      F.forEach((f, i) => {
        const a = Math.atan2(f.vy, f.vx)
        const sp = Math.hypot(f.vx, f.vy)
        const flap = Math.sin(t * (0.55 + Math.min(sp, 4) * 0.08) + f.ph) * 0.6 + 0.9
        const z = 20 + i * 0.03
        const ca = Math.cos(a), sa = Math.sin(a)
        for (let s = -1; s <= 1; s += 2) {
          const sc = f.s * 1.25
          const lx = -1 * sc, ly = s * (1.5 + 2.6 * flap) * sc
          const wx = f.x + lx * ca - ly * sa
          const wy = f.y + lx * sa + ly * ca
          const rx = 6.5 * sc * (0.55 + 0.45 * flap), ry = 3.1 * sc
          const idx = i * 2 + (s > 0 ? 1 : 0)
          const rot = a + s * (Math.PI / 2 + 0.55)
          setInst(wingOut, idx, wx, wy, z, rot, rx + 0.7, ry + 0.7)
          setInst(wingIn, idx, wx, wy, z + 0.01, rot, Math.max(rx - 0.7, 0.1), Math.max(ry - 0.7, 0.1))
        }
        setInst(bodyI, i, f.x, f.y, z + 0.02, a, 5 * f.s, 1.8 * f.s)
      })
      wingOut.instanceMatrix.needsUpdate = true
      wingIn.instanceMatrix.needsUpdate = true
      bodyI.instanceMatrix.needsUpdate = true
    },
  }
}

/* ---------- Cat: bats a ball of yarn and unspools it ---------- */
export function Cat(E) {
  const { m, g } = E
  const c = { x: -70, y: E.H * 0.55, vx: 0, vy: 0, face: 1, fs: 1, pounce: 0, sit: 0, bat: 0, sx: 1, sy: 1, hr: 0 }
  const yarn = { x: E.W * 0.62, y: E.H * 0.55, vx: 0, vy: 0, hit: 0, spin: 0 }
  const thread = []
  let t = 0, bats = 0, cool = 0
  const top = 110
  const bot = () => E.H - 70

  // thread and yarn ball
  const threadR = new Ribbon(200, { color: C.ink, z: 2 })
  g.add(threadR.mesh)
  const yg = new THREE.Group()
  yg.position.z = 8
  const yarnSquash = new THREE.Group()
  const ball = ell(12, 12, C.red, { w: 1.8 })
  const spin = new THREE.Group()
  const arcLines = []
  for (let i = 0; i < 4; i++) {
    const a0 = i * 1.6
    const ln = []
    for (let s = 0; s <= 6; s++) {
      const a = a0 + (s / 6) * 1.5
      ln.push({ x: Math.cos(a) * (3 + i * 1.8), y: Math.sin(a) * (3 + i * 1.8) })
    }
    arcLines.push(ln)
  }
  const arcR = new Ribbon(40, { color: C.paper, z: 0.02 })
  arcR.set(multi(arcLines, 1.1), 1.1)
  spin.add(arcR.mesh)
  yarnSquash.add(ball, spin)
  yg.add(yarnSquash)
  const yShadow = blob(11, 5, 1)
  g.add(yg, yShadow)

  // the cat, built facing right; feet are the origin so squash grounds on the floor
  const cat = new THREE.Group()
  const rig = new THREE.Group()
  rig.position.y = -24
  cat.add(rig)
  cat.position.z = 12
  g.add(cat)
  const tail = new Ribbon(10, { color: C.graphite, z: 0 })
  rig.add(tail.mesh)
  const legs = [[-14, 0], [-6, 2], [12, 1], [20, 3]].map(([lx, ph]) => {
    const r = new Ribbon(2, { color: C.graphite, z: 0.05 })
    const cap = ell(3, 3, C.graphite, { w: 0, z: 0.06 })
    rig.add(r.mesh, cap)
    return { lx, ph, r, cap }
  })
  const bodyE = ell(28, 16, C.paper, { w: 2, z: 0.2 })
  bodyE.position.set(0, 2, 0)
  rig.add(bodyE)
  for (const x of [-14, -2, 10]) {
    const s = poly([{ x: x, y: -13 }, { x: x + 4, y: -13 }, { x: x + 4, y: -4 }, { x: x, y: -4 }], C.graphite, { w: 0, z: 0.3 })
    rig.add(s)
  }
  const head = new THREE.Group()
  head.position.set(22, -4, 0.5)
  rig.add(head)
  const H = (x, y) => ({ x: x - 22, y: y + 4 })
  head.add(
    poly([H(16, -15), H(18, -30), H(26, -19)], C.paper, { w: 2 }),
    poly([H(36, -15), H(34, -30), H(27, -19)], C.paper, { w: 2 }),
  )
  const headE = ell(14, 14, C.paper, { w: 2, z: 0.05 })
  headE.position.set(4, -2, 0)
  head.add(headE)
  const eyes = [21, 32].map((x) => {
    const grp = new THREE.Group()
    grp.position.set(x - 22, -4, 0.1)
    const w = ell(4.2, 4.2, C.paper, { w: 1.2 })
    const p = ell(2.4, 2.4, C.graphite, { w: 0, z: 0.02 })
    grp.add(w, p)
    head.add(grp)
    return { grp, p }
  })
  const nose = ell(2, 2, C.red, { w: 0, z: 0.2 })
  nose.position.set(15, 2, 0)
  head.add(nose)
  const wh = new Ribbon(24, { z: 0.15 })
  const whLines = []
  for (const s of [-1, 1]) {
    whLines.push([H(35, -1 + s), H(46, -1 + s * 5)], [H(18, -1 + s), H(8, -1 + s * 5)])
  }
  wh.set(multi(whLines, 1.1), 1.1)
  head.add(wh.mesh)
  const cShadow = blob(30, 6, 1)
  g.add(cShadow)
  const laser = ell(5, 5, C.red, { w: 0 })
  laser.position.z = 30
  g.add(laser)

  const tailPts = []
  return {
    desc: 'The cursor is a laser dot and the cat cannot ignore it. Click to toss the yarn there.',
    click(x, y) {
      c.pounce = 18
      yarn.x = x; yarn.y = y
      yarn.vx = rnd(-2, 2); yarn.vy = rnd(-2, 2)
      const tl = E.tl()
      tl.to(c, { sx: 1.16, sy: 0.8, duration: 0.09, ease: 'power2.out' })
        .to(c, { sx: 0.9, sy: 1.18, duration: 0.1, ease: 'power2.out' })
        .to(c, { sx: 1, sy: 1, duration: 0.55, ease: 'elastic.out(1,0.4)' })
    },
    update(k) {
      t += k
      if (cool > 0) cool -= k
      const dx = m.x - c.x, dy = m.y - c.y
      const d = Math.hypot(dx, dy)
      const a12 = 1 - Math.pow(0.88, k)
      if (d > 60 && c.pounce <= 0) {
        c.vx = lerp(c.vx, (dx / d) * Math.min(d * 0.05, 9), a12)
        c.vy = lerp(c.vy, (dy / d) * Math.min(d * 0.05, 9), a12)
        c.sit = 0
      } else {
        const f = Math.pow(0.85, k)
        c.vx *= f; c.vy *= f
        c.sit += k
      }
      if (c.pounce > 0) {
        c.pounce -= k
        c.vx += (dx / (d || 1)) * 1.5 * k
        c.vy += (dy / (d || 1)) * 1.5 * k
      }
      c.x += c.vx * k; c.y += c.vy * k
      if (Math.abs(c.vx) > 0.4) c.face = Math.sign(c.vx)
      c.fs = damp(c.fs, c.face, 0.3, k)
      const run = Math.hypot(c.vx, c.vy)

      // paws bat the yarn
      const px = c.x + c.face * 30, py = c.y + 14
      const yd = Math.hypot(yarn.x - px, yarn.y - py)
      if (yd < 26 && cool <= 0 && (run > 1.5 || c.pounce > 0)) {
        const a = Math.atan2(yarn.y - py, yarn.x - px)
        const sp = 7 + run * 0.8
        yarn.vx = Math.cos(a) * sp; yarn.vy = Math.sin(a) * sp
        bats++; cool = 12
        E.say(plural(bats, 'bat at the yarn', 'bats at the yarn'))
        const tl = E.tl()
        tl.to(c, { bat: 1, duration: 0.07, ease: 'power2.out' }).to(c, { bat: 0, duration: 0.3, ease: 'power3.out' })
        yarn.hit = 0.4
        E.to(yarn, { hit: 0, duration: 0.6, ease: 'elastic.out(1,0.35)' })
      }
      yarn.x += yarn.vx * k; yarn.y += yarn.vy * k
      const fr = Math.pow(0.97, k)
      yarn.vx *= fr; yarn.vy *= fr
      yarn.spin += (yarn.vx / 12) * k
      if (yarn.x < 16 || yarn.x > E.W - 16) { yarn.vx *= -0.7; yarn.x = clamp(yarn.x, 16, E.W - 16) }
      if (yarn.y < top || yarn.y > bot()) { yarn.vy *= -0.7; yarn.y = clamp(yarn.y, top, bot()) }
      const last = thread[thread.length - 1]
      if (!last || Math.hypot(last.x - yarn.x, last.y - yarn.y) > 5) {
        thread.push({ x: yarn.x, y: yarn.y })
        if (thread.length > 190) thread.shift()
      }

      // draw: thread then ball
      threadR.set(thread, (i, n) => 0.5 + (1.1 * i) / n)
      yg.position.x = yarn.x
      yg.position.y = yarn.y
      yarnSquash.rotation.z = Math.atan2(yarn.vy, yarn.vx)
      const sq = yarn.hit
      yarnSquash.scale.set(1 + sq, 1 - sq * 0.7, 1)
      spin.rotation.z = yarn.spin - yarnSquash.rotation.z
      yShadow.position.set(yarn.x + 3, yarn.y + 11, 1)

      // cat
      cat.position.x = c.x
      cat.position.y = c.y + 24
      cat.scale.set(c.fs * c.sx, c.sy, 1)
      const sitting = c.sit > 20
      rig.position.y = -24 + Math.sin(t * 0.4) * run * 0.25 + (sitting ? Math.sin(t * 0.07) * 0.4 : 0)
      const tw = Math.sin(t * 0.1)
      const wag = sitting ? 1.6 : 1
      const tp = qpts({ x: -24, y: 6 }, { x: -42, y: -4 + tw * 10 * wag }, { x: -38, y: -26 + Math.sin(t * 0.1 + 1) * 6 * wag }, 9)
      tailPts.length = 0
      tp.forEach((p) => tailPts.push(p))
      tail.set(tailPts, (i, n) => 6 - (1.6 * i) / n)
      legs.forEach((l, i) => {
        const s = sitting ? 0 : Math.sin(t * 0.45 + l.ph) * run * 1.2
        const lift = sitting ? 0 : Math.max(0, Math.cos(t * 0.45 + l.ph)) * run * 0.35
        let ex = l.lx + s, ey = 24 - lift
        if (i === 3 && c.bat > 0.001) {
          const ty = clamp(yarn.y - c.y + 24, -4, 30)
          const tx = clamp((yarn.x - c.x) * c.face, 14, 56)
          ex = lerp(ex, tx - 4, c.bat)
          ey = lerp(ey, ty - 4 + 6, c.bat)
        }
        l.r.set([{ x: l.lx, y: 10 }, { x: ex, y: ey }], 6)
        l.cap.position.set(ex, ey, 0.06)
      })
      const ex = (m.x - c.x) * c.face, ey = m.y - c.y
      const el = Math.hypot(ex, ey) || 1
      c.hr = damp(c.hr, clamp(Math.atan2(ey, Math.abs(ex) + 40) * 0.5, -0.3, 0.3), 0.15, k)
      head.rotation.z = c.hr
      const blink = t % 190 < 7
      const wide = c.pounce > 0
      eyes.forEach((e) => {
        e.grp.scale.y = blink ? 0.12 : 1
        e.p.position.set((ex / el) * 2.4, (ey / el) * 2.4, 0.02)
        e.p.set(wide ? 3.4 : 2.4)
      })
      cShadow.position.set(c.x + 3, c.y + 29, 1)
      cShadow.scale.set(30 * Math.abs(c.fs) * (1 + (c.sx - 1) * 0.5), 6, 1)
      laser.position.x = m.x
      laser.position.y = m.y
      laser.set(5 + Math.sin(t * 0.2) * 0.6)
    },
  }
}
