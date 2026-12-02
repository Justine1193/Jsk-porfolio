import * as THREE from 'three'
import gsap from 'gsap'
import { Snake, Moths, Cat } from './exhibits-a.js'
import { Jelly, Ducks, Spider } from './exhibits-b.js'

const exhibits = [
  ['Snake', Snake],
  ['Moths', Moths],
  ['Cat', Cat],
  ['Jellyfish', Jelly],
  ['Ducklings', Ducks],
  ['Spider', Spider],
]

const $ = (s) => document.querySelector(s)
const mq = matchMedia('(prefers-reduced-motion: reduce)')
const reduced = () => mq.matches
const dur = (x) => (reduced() ? 0 : x)

/* ---------- renderer ---------- */
const canvas = $('#c')
let renderer
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
} catch {
  document.body.classList.add('no-webgl')
  $('#desc').textContent = 'This page needs WebGL to draw the animals.'
  throw new Error('WebGL unavailable')
}
renderer.setClearColor(0x000000, 0)
const scene = new THREE.Scene()
const camera = new THREE.OrthographicCamera(0, 1, 0, 1, -500, 500)
let W = innerWidth
let H = innerHeight
function resize() {
  W = innerWidth
  H = innerHeight
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2))
  renderer.setSize(W, H, false)
  camera.left = 0
  camera.right = W
  camera.top = 0
  camera.bottom = H
  camera.updateProjectionMatrix()
  moveInk(false)
}

/* ---------- pointer ---------- */
const m = { x: W / 2, y: H / 2, down: false, moved: false }
const cursorEl = $('#cursor')
const setCx = gsap.quickSetter(cursorEl, 'x', 'px')
const setCy = gsap.quickSetter(cursorEl, 'y', 'px')
const overNav = (e) => !!e.target.closest?.('nav')
addEventListener('pointermove', (e) => {
  m.x = e.clientX
  m.y = e.clientY
  setCx(m.x)
  setCy(m.y)
  const nav = overNav(e)
  if (!m.moved || nav !== cursorEl.dataset.hidden) {
    cursorEl.dataset.hidden = nav ? '1' : ''
    gsap.to(cursorEl, { opacity: nav ? 0 : 1, duration: dur(0.15) })
  }
  m.moved = true
})
addEventListener('pointerdown', (e) => {
  if (overNav(e)) return
  m.x = e.clientX
  m.y = e.clientY
  setCx(m.x)
  setCy(m.y)
  m.down = true
  if (!m.moved) { m.moved = true; gsap.to(cursorEl, { opacity: 1, duration: dur(0.15) }) }
  gsap.to('#cursor svg', { scale: 0.6, duration: dur(0.12), ease: 'power2.out' })
  ripple(m.x, m.y)
  cur?.click?.(m.x, m.y)
})
addEventListener('pointerup', () => {
  m.down = false
  gsap.to('#cursor svg', { scale: 1, duration: dur(0.5), ease: 'elastic.out(1,0.4)' })
})
function ripple(x, y) {
  if (reduced()) return
  const r = document.createElement('div')
  r.className = 'ripple'
  $('#fx').appendChild(r)
  gsap.fromTo(r, { x, y, scale: 0.15, opacity: 0.9 }, { scale: 1, opacity: 0, duration: 0.7, ease: 'power3.out', onComplete: () => r.remove() })
}

/* ---------- margin note (the quiet tally) ---------- */
const note = $('#note')
const noteText = $('#noteText')
const noteLine = $('#note path')
let noteShown = false
let noteLast = ''
gsap.set(note, { opacity: 0 })
function showNote(text) {
  if (text === noteLast) return
  noteLast = text
  noteText.textContent = text
  if (!noteShown) {
    noteShown = true
    gsap.killTweensOf(note)
    gsap.fromTo(note, { opacity: 0, y: -10, rotation: -4 }, { opacity: 1, y: 0, rotation: -1.2, duration: dur(0.6), ease: 'back.out(2.2)' })
    gsap.fromTo(noteLine, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: dur(0.7), delay: dur(0.15), ease: 'power2.out' })
  } else {
    gsap.fromTo(noteText, { y: -6, scale: 1.1 }, { y: 0, scale: 1, duration: dur(0.5), ease: 'elastic.out(1,0.45)' })
    gsap.fromTo(noteLine, { strokeDashoffset: 0.35 }, { strokeDashoffset: 0, duration: dur(0.4), ease: 'power2.out' })
  }
}
function hideNote() {
  noteShown = false
  noteLast = ''
  gsap.to(note, { opacity: 0, y: -6, duration: dur(0.2), ease: 'power2.in', overwrite: true })
}

/* ---------- exhibit environments ---------- */
function makeEnv() {
  const g = new THREE.Group()
  const anims = []
  const els = []
  const env = {
    g, m, alive: true,
    get W() { return W },
    get H() { return H },
    track(a) { anims.push(a); return a },
    to(target, vars) {
      if (reduced()) vars = { ...vars, duration: 0, delay: 0 }
      return env.track(gsap.to(target, vars))
    },
    set(target, vars) { return gsap.set(target, vars) },
    tl() {
      const tl = gsap.timeline()
      if (reduced()) tl.timeScale(1000)
      return env.track(tl)
    },
    el(cls, text) {
      const e = document.createElement('div')
      e.className = cls
      e.textContent = text
      $('#fx').appendChild(e)
      els.push(e)
      return e
    },
    say(text) { if (env.alive) showNote(text) },
    drop(o) {
      o.parent?.remove(o)
      disposeTree(o)
    },
    dispose() {
      env.alive = false
      anims.forEach((a) => a.kill())
      els.forEach((e) => e.remove())
      g.parent?.remove(g)
      disposeTree(g)
    },
  }
  return env
}
function disposeTree(root) {
  root.traverse((o) => {
    if (o.isInstancedMesh) o.dispose()
    if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose()
  })
}

/* ---------- header, nav underline ---------- */
const nav = $('#nav')
const ink = $('#ink')
const plate = $('#plate')
const desc = $('#desc')
exhibits.forEach(([label], i) => {
  const b = document.createElement('button')
  b.textContent = label
  b.title = `${label} (${i + 1})`
  b.onclick = () => pick(i)
  nav.insertBefore(b, ink)
})
const buttons = () => [...nav.querySelectorAll('button')]
function moveInk(animate = true) {
  const b = buttons()[idx]
  if (!b) return
  const vars = { x: b.offsetLeft, y: b.offsetTop + b.offsetHeight - 2, width: b.offsetWidth }
  if (animate && !reduced()) gsap.to(ink, { ...vars, duration: 0.5, ease: 'back.out(1.5)', overwrite: true })
  else gsap.set(ink, vars)
}

/* ---------- switching ---------- */
let cur = null
let curEnv = null
let idx = 0
let first = true
function pick(i, instant = false) {
  if (!first && i === idx) return
  const dir = i >= idx ? 1 : -1
  const prev = curEnv
  idx = i
  buttons().forEach((b, j) => b.setAttribute('aria-pressed', j === i))
  moveInk(!first)
  history.replaceState(null, '', '#' + (i + 1))
  hideNote()

  // the old exhibit slides off like a page being turned
  if (prev) {
    prev.alive = false
    const p = { s: 1 }
    const cx = W / 2
    const cy = H / 2
    const tween = gsap.to(p, {
      s: 0, duration: dur(0.35), ease: 'power2.in',
      onUpdate: () => {
        const e = 1 - p.s
        const sc = 1 - e * 0.15
        prev.g.scale.set(sc, sc, 1)
        prev.g.position.set(cx * (1 - sc) - dir * e * W * 0.35, cy * (1 - sc), 0)
      },
      onComplete: () => prev.dispose(),
    })
    prev.anims_exit = tween
  }

  curEnv = makeEnv()
  cur = exhibits[i][1](curEnv)
  scene.add(curEnv.g)
  if (!first && !instant && !reduced()) {
    curEnv.g.position.x = dir * W * 0.3
    gsap.to(curEnv.g.position, { x: 0, duration: 0.7, ease: 'power3.out' })
  }

  // title block swaps
  const set = () => {
    plate.textContent = `Plate ${i + 1} of ${exhibits.length} / ${exhibits[i][0]}`
    desc.textContent = cur.desc
  }
  if (first || reduced()) {
    set()
    gsap.fromTo([plate, desc], { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: dur(0.6), stagger: 0.08, ease: 'power3.out' })
  } else {
    gsap.timeline()
      .to([plate, desc], { opacity: 0, y: -8, duration: 0.15, ease: 'power2.in', overwrite: true })
      .add(set)
      .fromTo([plate, desc], { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.06, ease: 'power3.out' })
  }
  first = false
}

addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return
  const n = +e.key
  if (n >= 1 && n <= exhibits.length) pick(n - 1)
})
addEventListener('resize', resize)

/* ---------- loop ---------- */
let last = performance.now()
function frame(now) {
  requestAnimationFrame(frame)
  const dt = Math.min((now - last) / 1000, 0.1)
  last = now
  const k = dt * 60
  if (curEnv?.alive && k > 0) cur.update(k)
  renderer.render(scene, camera)
}

resize()
document.fonts?.ready.then(() => moveInk(false))
pick(Math.max(0, Math.min(exhibits.length - 1, (+location.hash.slice(1) || 1) - 1)))
requestAnimationFrame(frame)
