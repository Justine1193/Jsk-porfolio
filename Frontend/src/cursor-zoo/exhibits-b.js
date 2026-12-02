import * as THREE from 'three'
import {
  C, rnd, lerp, clamp, damp, plural,
  Ribbon, DynPoly, multi, poly, ell, blob, inst, setInst, qpts,
} from './kit.js'

/* ---------- Jellyfish: sip plankton, release bubbles ---------- */
export function Jelly(E) {
  const { m, g } = E
  const N = 6
  const TENT = 6
  const TL = 13
  let t = 0, eaten = 0
  const J = Array.from({ length: N }, () => {
    const s = rnd(0.7, 1.3)
    const j = {
      x: rnd(0, E.W), y: E.H + rnd(60, 220), vx: 0, vy: -1, s, ph: rnd(0, 7), dots: 0, sip: 0,
      tent: Array.from({ length: TENT }, () => Array.from({ length: TL }, () => ({ x: 0, y: 0 }))),
    }
    j.tent.forEach((tn) => tn.forEach((p) => { p.x = j.x; p.y = j.y }))
    j.bell = new DynPoly(40, C.paper, { line: C.ink, w: 2, z: 4 })
    j.tents = new Ribbon(TENT * (TL + 2), { color: C.ink, z: 2 })
    j.hatch = new Ribbon(5 * 8, { color: C.ink, z: 4.5 })
    j.dotMeshes = Array.from({ length: 6 }, () => {
      const d = ell(2.6, 2.6, C.red, { w: 0, z: 5 })
      d.visible = false
      return d
    })
    j.shadow = blob(1, 1, 1)
    g.add(j.tents.mesh, j.bell.group, j.hatch.mesh, j.shadow, ...j.dotMeshes)
    return j
  })
  const P = Array.from({ length: 34 }, () => ({ x: rnd(0, E.W), y: rnd(100, E.H - 60), vx: rnd(-0.2, 0.2), vy: rnd(-0.15, 0.15), r: rnd(1.2, 2.3) }))
  const plankton = inst(P.length, C.graphite)
  plankton.position.z = 3
  g.add(plankton)
  const bubbles = []
  const respawn = (p) => { p.x = rnd(0, E.W); p.y = rnd(100, E.H - 60) }

  function makeBubble(r) {
    const grp = new THREE.Group()
    const b = ell(r, r, C.paper, { w: 1.4, line: C.ink })
    const sh = ell(r * 0.18, r * 0.18, C.ink, { w: 0, z: 0.02 })
    sh.position.set(-r * 0.3, -r * 0.3, 0)
    grp.add(b, sh)
    return grp
  }

  return {
    desc: 'Pulses toward the cursor, sipping plankton on the way. Click to send a shockwave.',
    click(x, y) {
      for (const j of J) {
        const a = Math.atan2(j.y - y, j.x - x)
        j.vx += Math.cos(a) * 10; j.vy += Math.sin(a) * 10
        j.sip = 1
        E.to(j, { sip: 0, duration: 0.9, ease: 'elastic.out(1,0.4)' })
      }
    },
    update(k) {
      t += k
      const drift = Math.pow(0.97, k)
      P.forEach((p, i) => {
        p.x += (p.vx + Math.sin(t * 0.02 + p.y) * 0.2) * k
        p.y += (p.vy + Math.cos(t * 0.02 + p.x) * 0.15) * k
        if (p.x < -10 || p.x > E.W + 10 || p.y < 90 || p.y > E.H - 50) respawn(p)
        setInst(plankton, i, p.x, p.y, 0, 0, p.r, p.r)
      })
      plankton.instanceMatrix.needsUpdate = true
      for (const j of J) {
        const prevPulse = Math.sin((t - k) * 0.06 + j.ph)
        const pulse = Math.sin(t * 0.06 + j.ph)
        const dx = m.x - j.x, dy = m.y - j.y
        const d = Math.hypot(dx, dy) || 1
        if (pulse > 0.9 && prevPulse <= 0.9) {
          const kk = d > 100 ? 14 : -7
          j.vx += (dx / d) * kk * 0.1
          j.vy += (dy / d) * kk * 0.1
        }
        if (pulse > 0.9) {
          const kk = d > 100 ? 1.4 : -0.7
          j.vx += (dx / d) * kk * k * 0.5
          j.vy += (dy / d) * kk * k * 0.5
        }
        j.vx *= drift; j.vy *= drift
        j.vy += 0.01 * k
        j.x += j.vx * k; j.y += j.vy * k
        for (const p of P) {
          if (Math.hypot(p.x - j.x, (p.y - j.y) * 1.3) < 34 * j.s) {
            j.dots++
            eaten++
            respawn(p)
            j.sip = 1
            E.to(j, { sip: 0, duration: 0.7, ease: 'elastic.out(1,0.4)' })
            E.say(plural(eaten, 'plankton sipped', 'plankton sipped'))
          }
        }
        if (j.dots >= 6) {
          j.dots = 0
          const r = 5 * j.s
          const grp = makeBubble(r)
          grp.position.set(j.x, j.y - 20, 6)
          grp.scale.set(0.001, 0.001, 1)
          g.add(grp)
          E.to(grp.scale, { x: 1, y: 1, duration: 0.6, ease: 'elastic.out(1,0.5)' })
          bubbles.push({ grp, x: j.x, y: j.y - 20, r, ph: rnd(0, 7), pop: false })
        }

        const w = (46 + pulse * 6) * j.s
        const h = (34 - pulse * 6) * j.s * (1 - 0.14 * j.sip)
        const skirt = 8 * j.s
        const pts = []
        for (let i = 0; i <= 14; i++) {
          const a = Math.PI + (i / 14) * Math.PI
          pts.push({ x: j.x + Math.cos(a) * w, y: j.y + Math.sin(a) * h })
        }
        for (let i = 1; i < 12; i++) {
          const u = 1 - i / 12
          pts.push({ x: j.x + (u * 2 - 1) * w, y: j.y + Math.sin(u * Math.PI) * skirt + Math.sin(u * 14 + t * 0.12 + j.ph) * 1.5 * j.s })
        }
        j.bell.set(pts)
        j.shadow.position.set(j.x + 22, j.y + 40, 1)
        j.shadow.scale.set(w * 0.95, h * 0.5 + 4, 1)
        // meridians inside the bell, like pencil hatching
        const lines = []
        for (let n = 0; n < 5; n++) {
          const f = ((n + 0.5) / 5) * 2 - 1
          const ln = []
          for (let v = 0; v <= 6; v++) {
            const q = v / 6
            const ex = f * (1 - q * 0.85)
            ln.push({ x: j.x + ex * w * 0.92, y: j.y + 4 * j.s - (h * 0.96 * Math.sqrt(Math.max(0, 1 - ex * ex)) + 4 * j.s) * q })
          }
          lines.push(ln)
        }
        j.hatch.set(multi(lines, (i, n) => 0.8 + 0.2 * Math.sin((i / n) * Math.PI)), 1)
        j.dotMeshes.forEach((dm, i) => {
          dm.visible = i < j.dots
          if (dm.visible) dm.position.set(j.x + ((i % 3) - 1) * w * 0.4, j.y - h * (0.25 + 0.18 * (i % 2) + 0.14 * Math.floor(i / 3)), 5)
        })
        // tentacles trail behind the bell
        const tl = []
        j.tent.forEach((tn, kk) => {
          tn.forEach((p, i) => {
            if (i === 0) { p.x = j.x + (kk - 2.5) * 9 * j.s; p.y = j.y + 8 * j.s; return }
            const q = tn[i - 1]
            const f = 1 - Math.pow(0.65, k)
            p.x += (q.x - p.x) * f
            p.y += (q.y - p.y) * f + 3 * j.s * k
            const dd = Math.hypot(p.x - q.x, p.y - q.y) || 1
            p.x = q.x + ((p.x - q.x) / dd) * 7 * j.s
            p.y = q.y + ((p.y - q.y) / dd) * 7 * j.s
          })
          tl.push(tn)
        })
        j.tents.set(multi(tl, (i, n) => 2 - (1.3 * i) / n), 1.5)
      }
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i]
        b.y -= 1.1 * k
        b.x += Math.sin(t * 0.05 + b.ph) * 0.5 * k
        b.grp.position.x = b.x
        b.grp.position.y = b.y
        if (b.y < 90 && !b.pop) {
          b.pop = true
          E.to(b.grp.scale, { x: 1.5, y: 1.5, duration: 0.12, ease: 'power2.out' })
          E.to(b.grp.scale, { x: 0.001, y: 0.001, duration: 0.1, ease: 'power2.in', delay: 0.12, onComplete: () => E.drop(b.grp) })
        }
        if (b.pop && b.y < 60) bubbles.splice(i, 1)
        else if (b.pop) b.y += 1.1 * k
      }
    },
  }
}

/* ---------- Ducklings: scatter bread crumbs, they break the line to peck ---------- */
export function Ducks(E) {
  const { m, g } = E
  const trail = [{ x: m.x, y: m.y }]
  const crumbs = []
  let t = 0, eaten = 0
  const D = Array.from({ length: 7 }, (_, i) => {
    const grp = new THREE.Group()
    const rig = new THREE.Group()
    grp.add(rig)
    const body = ell(15, 11, C.hl, { w: 2 })
    const head = ell(9, 9, C.hl, { w: 2, z: 0.1 })
    head.position.set(11, -10, 0)
    const beakU = new DynPoly(3, C.red, { w: 0, z: 0.2 })
    const beakL = new DynPoly(3, C.red, { w: 0, z: 0.2 })
    const eye = ell(1.8, 1.8, C.graphite, { w: 0, z: 0.3 })
    eye.position.set(13, -12, 0)
    const wing = new Ribbon(8, { color: C.graphite, z: 0.15 })
    const tail = new Ribbon(2, { color: C.graphite, z: 0.15 })
    tail.set([{ x: -14, y: -4 }, { x: -19, y: -8 }], 1.4)
    const feet = [-4, 4].map((x) => {
      const f = ell(3.4, 1.6, C.red, { w: 0, z: -0.1 })
      f.position.set(x, 11, 0)
      rig.add(f)
      return f
    })
    rig.add(body, head, beakU.group, beakL.group, eye, wing.mesh, tail.mesh)
    const sh = blob(14, 5, 1)
    const d = { x: m.x - 80 - i * 40, y: m.y + rnd(-6, 6), a: 1, fs: 1, i, peck: 0, rot: 0, grp, rig, beakU, beakL, wing, feet, sh, scale: i ? 0.75 : 1.15, moving: 0 }
    grp.position.z = 10 + (6 - i) * 0.5
    g.add(grp, sh)
    return d
  })
  let quackT = 0

  return {
    desc: 'A line of ducklings follows the cursor’s path. Click to scatter bread crumbs.',
    click(x, y) {
      for (let n = 0; n < 6; n++) {
        const grp = ell(3.4, 3.4, C.tape, { w: 1.2 })
        const cx = x + rnd(-34, 34), cy = y + rnd(-24, 24)
        grp.position.set(cx, cy, 6)
        grp.scale.set(0.001, 0.001, 1)
        g.add(grp)
        const c = { x: cx, y: cy, taken: null, grp, lift: -26 }
        E.to(grp.scale, { x: 1, y: 1, duration: 0.2, ease: 'power2.out', delay: n * 0.03 })
        E.to(c, { lift: 0, duration: 0.55, ease: 'bounce.out', delay: n * 0.03 })
        crumbs.push(c)
      }
    },
    update(k) {
      t += k
      const last = trail[0]
      if (Math.hypot(last.x - m.x, last.y - m.y) >= 4) trail.unshift({ x: m.x, y: m.y })
      if (trail.length > 400) trail.pop()
      for (const c of crumbs) if (c.taken && !D.includes(c.taken)) c.taken = null
      // point on the cursor's path a given distance behind it
      const behind = (dist) => {
        let acc = 0, px = m.x, py = m.y
        for (let i = 0; i < trail.length; i++) {
          const p = trail[i]
          const seg = Math.hypot(p.x - px, p.y - py)
          if (acc + seg >= dist) {
            const f = (dist - acc) / (seg || 1)
            return { x: lerp(px, p.x, f), y: lerp(py, p.y, f), short: 0 }
          }
          acc += seg; px = p.x; py = p.y
        }
        return { x: px, y: py, short: 1 - acc / dist }
      }
      D.forEach((d, i) => {
        let tgt = null, bd = Infinity
        for (const c of crumbs) {
          if (c.taken && c.taken !== d) continue
          const dd = Math.hypot(c.x - d.x, c.y - d.y)
          if (dd < bd) { bd = dd; tgt = c }
        }
        const px = d.x, py = d.y
        if (tgt) {
          tgt.taken = d
          const dx = tgt.x - d.x, dy = tgt.y - d.y, dd = Math.hypot(dx, dy)
          if (dd > 8) {
            const f = 1 - Math.pow(0.88, k)
            d.x += dx * f; d.y += dy * f; d.peck = 0
            if (Math.abs(dx) > 1) d.a = Math.sign(dx)
          } else {
            d.peck += k
            if (d.peck > 16) {
              crumbs.splice(crumbs.indexOf(tgt), 1)
              E.to(tgt.grp.scale, { x: 0.001, y: 0.001, duration: 0.12, onComplete: () => E.drop(tgt.grp) })
              d.peck = 0
              eaten++
              E.say(plural(eaten, 'crumb eaten', 'crumbs eaten'))
              if (!crumbs.length) {
                const el = E.el('quack', 'quack!')
                E.set(el, { x: d.x - 4, y: d.y - 64, scale: 0.4, rotation: -8, transformOrigin: '30% 80%' })
                E.to(el, { scale: 1, rotation: -3, duration: 0.45, ease: 'elastic.out(1,0.4)' })
                E.to(el, { y: d.y - 92, opacity: 0, duration: 0.7, delay: 0.55, ease: 'power2.in', onComplete: () => el.remove() })
                quackT = 36
              }
            }
          }
        } else {
          d.peck = 0
          const p = behind((i + 1) * 30)
          // with a short path the line gathers in a loose arc rather than stacking
          const ox = Math.cos(i * 1.7 + 0.6) * 38 * p.short
          const oy = Math.sin(i * 1.7 + 0.6) * 26 * p.short
          const dx = p.x + ox - d.x, dy = p.y + oy - d.y
          const f = 1 - Math.pow(0.75, k)
          d.x += dx * f; d.y += dy * f
          if (Math.abs(dx) > 1) d.a = Math.sign(dx)
        }
        const vx = Math.hypot(d.x - px, d.y - py) / Math.max(k, 0.01)
        d.moving = damp(d.moving, Math.min(vx / 4, 1), 0.2, k)
      })
      quackT = Math.max(0, quackT - k)
      for (const c of crumbs) c.grp.position.set(c.x, c.y + c.lift, 6)

      D.forEach((d, i) => {
        const pecking = d.peck > 0
        d.fs = damp(d.fs, d.a < 0 ? -1 : 1, 0.3, k)
        const s = d.scale
        d.grp.position.x = d.x
        d.grp.position.y = d.y + (pecking ? 0 : Math.sin(t * 0.2 + i) * 2)
        d.grp.scale.set(d.fs * s, s, 1)
        const target = pecking ? 0.35 + Math.abs(Math.sin(d.peck * 0.5)) * 0.25 : Math.sin(t * 0.3 + i) * 0.05 * d.moving
        d.rot = damp(d.rot, target, pecking ? 0.4 : 0.25, k)
        d.rig.rotation.z = d.rot
        const q = i === 0 && quackT > 0
        const bo = q ? 3 : 0
        d.beakU.set([{ x: 19, y: -10 - bo * 0.5 }, { x: 27, y: -9 - bo }, { x: 19, y: -8 }])
        d.beakL.group.visible = q
        if (q) d.beakL.set([{ x: 19, y: -8 }, { x: 26, y: -6 + bo }, { x: 19, y: -6 }])
        const fl = Math.sin(t * 0.3 + i) * 3
        d.wing.set(qpts({ x: -8, y: -1 }, { x: -2, y: 6 + fl }, { x: 8, y: 0 }, 7), 1.4)
        d.feet.forEach((f, n) => {
          f.visible = d.moving > 0.15
          f.position.x = (n ? 4 : -4) + Math.sin(t * 0.5 + n * Math.PI) * 3 * d.moving
        })
        d.sh.position.set(d.x + 3, d.y + 14 * s, 1)
        d.sh.scale.set(15 * s, 5 * s, 1)
      })
    },
  }
}

/* ---------- Spider: webs trap flies, then it wraps and eats them ---------- */
export function Spider(E) {
  const { m, g } = E
  const s = { x: E.W / 2, y: -70, vx: 0, vy: 0, a: Math.PI / 2, bite: 0 }
  const webs = []
  const flies = []
  let t = 0, caught = 0, nextFly = 0

  const sp = new THREE.Group()
  sp.position.z = 12
  g.add(sp)
  const abd = ell(20, 15, C.graphite, { w: 0 })
  abd.position.set(-12, 0, 0)
  const hour = [
    poly([{ x: -19, y: -4 }, { x: -10, y: -4 }, { x: -14.5, y: 0 }], C.red, { w: 0, z: 0.02 }),
    poly([{ x: -19, y: 4 }, { x: -10, y: 4 }, { x: -14.5, y: 0 }], C.red, { w: 0, z: 0.02 }),
  ]
  const thorax = ell(12, 10, C.graphite, { w: 0, z: 0.05 })
  thorax.position.set(10, 0, 0)
  const eyeDefs = [[-5, 1.7], [-2, 2.6], [2, 2.6], [5, 1.7]]
  const spEyes = eyeDefs.map(([y, r]) => {
    const e = ell(r, r, C.paper, { w: 0, z: 0.1 })
    e.position.set(18, y, 0)
    return e
  })
  const fangs = new Ribbon(10, { color: C.graphite, z: 0.04 })
  const spin = poly([{ x: -18, y: -3 }, { x: -10, y: 0 }, { x: -18, y: 3 }], C.paper, { w: 0, z: 0.06 })
  sp.add(abd, ...hour, thorax, ...spEyes, fangs.mesh, spin)
  const sShadow = blob(32, 20, 1)
  g.add(sShadow)

  const legs = Array.from({ length: 8 }, (_, i) => {
    const l = { side: i < 4 ? -1 : 1, k: i % 4, tx: s.x, ty: s.y, cx: s.x, cy: s.y, ox: s.x, oy: s.y, nx: s.x, ny: s.y, step: 1, r: new Ribbon(14, { color: C.graphite, z: 10 }) }
    g.add(l.r.mesh)
    return l
  })

  function newFly() {
    const grp = new THREE.Group()
    const wings = [-1, 1].map(() => {
      const w = ell(5, 3.5, C.paper, { w: 1.1 })
      grp.add(w)
      return w
    })
    const body = ell(5, 3, C.graphite, { w: 0, z: 0.05 })
    const silk = new Ribbon(12, { color: C.pencil, z: 0.1 })
    silk.set(multi([[{ x: -7, y: -5 }, { x: 7, y: -2 }], [{ x: -7, y: 0 }, { x: 7, y: 3 }], [{ x: -7, y: 5 }, { x: 7, y: 8 }]], 1.2), 1.2)
    silk.mesh.visible = false
    grp.add(body, silk.mesh)
    const f = { x: rnd(60, E.W - 60), y: rnd(110, Math.max(160, E.H - 90)), a: rnd(0, 7), stuck: 0, ph: rnd(0, 7), grp, wings, silk }
    grp.position.set(f.x, f.y, 8)
    grp.scale.set(0.001, 0.001, 1)
    g.add(grp)
    E.to(grp.scale, { x: 1, y: 1, duration: 0.5, ease: 'back.out(3)' })
    flies.push(f)
  }
  for (let i = 0; i < 3; i++) newFly()

  function buildWeb(w) {
    const lines = []
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      lines.push([{ x: 0, y: 0 }, { x: Math.cos(a) * w.r, y: Math.sin(a) * w.r }])
    }
    for (let r = 20; r <= w.r; r += 22) {
      const ring = []
      for (let i = 0; i <= 12; i++) {
        const a = (i / 12) * Math.PI * 2
        ring.push({ x: Math.cos(a) * r, y: Math.sin(a) * r })
        if (i < 12) {
          const am = a + Math.PI / 12
          ring.push({ x: Math.cos(am) * r * 0.94, y: Math.sin(am) * r * 0.94 })
        }
      }
      lines.push(ring)
    }
    w.ribbon.set(multi(lines, 1), 1)
  }

  const legPts = (l, anchor) => {
    const L1 = 36, L2 = 42
    const dx = l.cx - anchor.x, dy = l.cy - anchor.y
    const d = Math.min(Math.hypot(dx, dy), L1 + L2 - 1) || 1
    const phi = Math.atan2(dy, dx)
    const A = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1))
    const kx = anchor.x + Math.cos(phi + l.side * A) * L1
    const ky = anchor.y + Math.sin(phi + l.side * A) * L1
    const mx = anchor.x + dx * 0.5, my = anchor.y + dy * 0.5
    return qpts(anchor, { x: 2 * kx - mx, y: 2 * ky - my }, { x: l.cx, y: l.cy }, 10)
  }

  return {
    desc: 'Eight legs, each placing its own foot. Click to spin a web and trap the flies.',
    click(x, y) {
      const grp = new THREE.Group()
      grp.position.set(x, y, 2)
      const ribbon = new Ribbon(260, { color: C.pencil })
      grp.add(ribbon.mesh)
      g.add(grp)
      const w = { x, y, r: 0.1, grp, ribbon }
      buildWeb(w)
      E.to(w, { r: 130, duration: 0.95, ease: 'expo.out', onUpdate: () => buildWeb(w) })
      webs.push(w)
      if (webs.length > 5) {
        const old = webs.shift()
        E.to(old.grp.scale, { x: 0.001, y: 0.001, duration: 0.35, ease: 'power2.in', onComplete: () => E.drop(old.grp) })
      }
    },
    update(k) {
      t += k
      for (const f of flies) {
        if (f.stuck) { f.stuck += k; continue }
        f.a += rnd(-0.4, 0.4) * Math.sqrt(k)
        f.x += Math.cos(f.a) * 2.2 * k
        f.y += Math.sin(f.a) * 2.2 * k
        if (f.x < 30 || f.x > E.W - 30) f.a = Math.PI - f.a
        if (f.y < 100 || f.y > E.H - 70) f.a = -f.a
        for (const w of webs) if (w.r > 30 && Math.hypot(f.x - w.x, f.y - w.y) < w.r) f.stuck = 1
      }
      if (flies.length < 3 && t > nextFly) { newFly(); nextFly = t + 120 }
      let tx = m.x, ty = m.y, bd = 110
      for (const f of flies) {
        const dd = Math.hypot(f.x - s.x, f.y - s.y)
        if (dd < bd) { bd = dd; tx = f.x; ty = f.y }
      }
      const dx = tx - s.x, dy = ty - s.y
      const d = Math.hypot(dx, dy) || 1
      if (d > 30) {
        const f = 1 - Math.pow(0.85, k)
        s.vx = lerp(s.vx, (dx / d) * Math.min(d * 0.06, 7), f)
        s.vy = lerp(s.vy, (dy / d) * Math.min(d * 0.06, 7), f)
      } else {
        const f = Math.pow(0.8, k)
        s.vx *= f; s.vy *= f
      }
      s.x += s.vx * k; s.y += s.vy * k
      if (Math.hypot(s.vx, s.vy) > 0.5) s.a = Math.atan2(s.vy, s.vx)
      for (let i = flies.length - 1; i >= 0; i--) {
        const f = flies[i]
        if (Math.hypot(f.x - s.x, f.y - s.y) < 26) {
          flies.splice(i, 1)
          caught++
          nextFly = t + 60
          E.say(plural(caught, 'fly caught', 'flies caught'))
          const tl = E.tl()
          tl.to(s, { bite: 1, duration: 0.07, ease: 'power2.out' }).to(s, { bite: 0, duration: 0.5, ease: 'elastic.out(1,0.4)' })
          E.to(f.grp.scale, { x: 0.001, y: 0.001, duration: 0.18, ease: 'power2.in', onComplete: () => E.drop(f.grp) })
        }
      }

      // legs: each foot is planted until it is out of reach, then steps
      legs.forEach((l, i) => {
        const ang = s.a + l.side * (0.7 + l.k * 0.5)
        const hx = s.x + Math.cos(ang) * 64
        const hy = s.y + Math.sin(ang) * 64
        if (l.step >= 1 && Math.hypot(l.tx - hx, l.ty - hy) > 34 && (Math.floor(t / 6) + i) % 2 === 0) {
          l.ox = l.cx; l.oy = l.cy; l.nx = hx + s.vx * 6; l.ny = hy + s.vy * 6; l.step = 0
        }
        if (l.step < 1) {
          l.step = Math.min(1, l.step + 0.18 * k)
          const e = 1 - Math.pow(1 - l.step, 2)
          l.cx = lerp(l.ox, l.nx, e)
          l.cy = lerp(l.oy, l.ny, e)
          l.tx = l.nx; l.ty = l.ny
        } else { l.cx = l.tx; l.cy = l.ty }
        const aa = s.a + l.side * (1.1 + l.k * 0.3)
        const anchor = { x: s.x + Math.cos(aa) * 14, y: s.y + Math.sin(aa) * 14 }
        const lift = l.step < 1 ? Math.sin(l.step * Math.PI) : 0
        l.r.mesh.position.z = 10 + lift * 0.5
        l.r.set(legPts(l, anchor), (j, n) => (3 - (1.7 * j) / n) * (1 + lift * 0.3))
      })

      sp.position.x = s.x
      sp.position.y = s.y
      sp.rotation.z = s.a
      sp.scale.set(1 + s.bite * 0.1, 1 - s.bite * 0.06, 1)
      const b = s.bite
      fangs.set(multi([[{ x: 22, y: -3 }, { x: 25 + b * 2, y: -6 - b * 4 }], [{ x: 22, y: 3 }, { x: 25 + b * 2, y: 6 + b * 4 }]], 1.6), 1.6)
      sShadow.position.set(s.x + 5, s.y + 8, 1)
      sShadow.rotation.z = s.a
      for (const f of flies) {
        f.grp.position.x = f.x
        f.grp.position.y = f.y
        f.grp.rotation.z = f.stuck ? 0 : f.a
        const flap = f.stuck ? 0.25 + Math.abs(Math.sin(t * 0.9 + f.ph)) * 0.4 : Math.sin(t * 1.1 + f.ph) * 0.6 + 0.9
        f.wings.forEach((w, n) => {
          const sd = n ? 1 : -1
          w.position.set(-1, sd * 5 * flap, 0)
          w.rotation.z = sd * 0.4
          w.set(5, 3.5 * flap)
        })
        f.silk.mesh.visible = f.stuck > 0
      }
    },
  }
}
