// Small hand-made pieces of the notebook: tape, polaroids, ink, doodles.
// Animation hooks are data attributes picked up by NotebookPage:
//   data-write    → text "writes itself on" (clip wipe)
//   data-ink      → SVG stroke draws on (pathLength = 1)
//   data-polaroid → photo / print drops onto the page, then its tape sticks
//   data-develop  → photo develops from washed-out to full colour
//   data-hl       → highlighter swipe
import { useState } from 'react'
import { photo } from '../../content/notebook'

export function Tape({ angle = 0, className = '' }) {
  return <span className={`nb-tape ${className}`} style={{ rotate: `${angle}deg` }} data-tape="" aria-hidden="true" />
}

export function Polaroid({ slot, tilt = 0, size = 'm', tape = [-8, 7], className = '' }) {
  const p = photo(slot)
  return (
    <figure className={`nb-polaroid ${size} ${className}`} style={{ '--tilt': `${tilt}deg` }} data-polaroid="">
      <Tape angle={tape[0]} className="tl" />
      {tape[1] != null && <Tape angle={tape[1]} className="tr" />}
      <div className="nb-photo">
        {p.src ? (
          <img src={p.src} alt={p.caption} draggable="false" loading="lazy" data-develop="" />
        ) : (
          <div className="nb-photo-empty">
            <span>{p.placeholder}</span>
            <code>assets/photos/{slot}.jpg</code>
          </div>
        )}
      </div>
      <figcaption>{p.caption}</figcaption>
    </figure>
  )
}

// Project video, taped onto the page like a print
// A taped print: a looping video, or a still image when there's no video
export function Print({ src, poster, image, alt = '', tilt = 0, eager = false }) {
  return (
    <figure className="nb-print" style={{ '--tilt': `${tilt}deg` }} data-polaroid="">
      <Tape angle={-10} className="tl" />
      <Tape angle={12} className="br" />
      {src ? (
        <video src={src} poster={poster} crossOrigin="anonymous" muted loop playsInline preload={eager ? 'auto' : 'metadata'} />
      ) : (
        <img src={image} alt={alt} draggable="false" loading={eager ? 'eager' : 'lazy'} />
      )}
    </figure>
  )
}

// Text that writes itself on
export function Handwrite({ as: Tag = 'p', className = '', children }) {
  return (
    <Tag className={`nb-hand ${className}`} data-write="">
      {children}
    </Tag>
  )
}

// ── Ink marks ────────────────────────────────────────────────────────
const SCRIBBLES = {
  underline: {
    box: '0 0 300 26',
    d: ['M4 15 C 60 6, 120 21, 180 11 S 268 8, 296 13', 'M24 21 C 92 15, 170 24, 282 17'],
  },
  circle: {
    box: '0 0 300 120',
    d: ['M156 10 C 244 6, 296 34, 290 62 C 284 98, 202 114, 142 112 C 70 110, 8 92, 10 58 C 12 26, 82 8, 176 14'],
  },
  arrow: {
    box: '0 0 160 70',
    d: ['M6 56 C 40 18, 92 8, 142 28', 'M122 12 L 144 28 L 120 40'],
  },
  arrowLong: {
    box: '0 0 120 40',
    d: ['M4 22 C 30 10, 70 34, 110 20', 'M96 10 L 112 20 L 98 31'],
  },
}

export function Scribble({ kind = 'underline', className = '' }) {
  const s = SCRIBBLES[kind]
  return (
    <svg className={`nb-ink ${className}`} viewBox={s.box} preserveAspectRatio="none" aria-hidden="true">
      {s.d.map((d) => (
        <path key={d} d={d} pathLength="1" data-ink="" />
      ))}
    </svg>
  )
}

// ── Pencil doodles ───────────────────────────────────────────────────
const DOODLES = {
  lookbook: [
    'M72 12 h96 a10 10 0 0 1 10 10 v156 a10 10 0 0 1 -10 10 h-96 a10 10 0 0 1 -10 -10 v-156 a10 10 0 0 1 10 -10 z',
    'M110 54 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0',
    'M120 64 v40 M120 78 l-16 14 M120 78 l16 14 M120 104 l-12 32 M120 104 l12 32',
    'M88 158 h64',
    'M196 132 h10 l8 30 h30 l6 -22 h-42',
    'M214 172 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 M236 172 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0',
  ],
  shelf: [
    'M8 182 h232',
    'M18 182 v-120 h24 v120',
    'M46 182 v-142 h22 v142',
    'M72 182 v-108 h26 v108',
    'M118 150 l22 -112 l28 6 l-22 112 z',
    'M144 84 l14 8 l-14 8 z',
    'M176 182 v-130 h24 v130',
    'M204 182 v-98 h28 v98',
  ],
  hoodie: [
    // a hoodie with a price tag hanging off it
    'M82 58 Q125 22 168 58 L198 80 L220 150 L196 156 L186 112 L184 186 L66 186 L64 112 L54 156 L30 150 L52 80 Z',
    'M100 60 Q125 92 150 60',
    'M116 74 v24 M134 74 v24',
    'M95 140 h60 l8 30 h-76 z',
    'M206 22 h32 v22 h-32 l-9 -11 z M209 33 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0',
  ],
  tag: [
    // a button with a name tag hanging over it, and the cursor that hovered it
    'M52 100 h106 a12 12 0 0 1 12 12 v16 a12 12 0 0 1 -12 12 h-106 a12 12 0 0 1 -12 -12 v-16 a12 12 0 0 1 12 -12 z',
    'M68 121 q10 -6 20 0 t20 0 t20 0',
    'M64 40 h70 l14 14 l-14 14 h-70 z M74 54 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0',
    'M100 68 v30',
    'M180 126 l0 40 l10 -10 l8 18 l8 -4 l-8 -18 l14 0 z',
  ],
  zoo: [
    // a snake chasing a cursor, past a berry
    'M20 150 C 50 110, 80 180, 110 140 S 160 100, 178 96',
    'M176 96 a8 6 0 1 0 16 0 a8 6 0 1 0 -16 0',
    'M70 60 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0 M77 53 q3 -8 9 -9',
    'M208 70 l0 40 l10 -10 l8 18 l8 -4 l-8 -18 l14 0 z',
  ],
  portrait: [
    'M62 92 a50 50 0 1 0 100 0 a50 50 0 1 0 -100 0',
    'M94 84 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M124 84 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0',
    'M94 114 q20 16 40 0',
    'M150 74 C 170 62, 186 58, 202 60',
    'M204 46 l0 40 l10 -10 l8 18 l8 -4 l-8 -18 l14 0 z',
  ],
  pencil: [
    'M34 150 L 140 44 L 160 64 L 54 170 L 28 176 Z',
    'M130 54 l20 20',
    'M36 192 c20 -10 40 10 60 0 s40 -10 60 0',
  ],
  gears: [
    'M60 100 a40 40 0 1 0 80 0 a40 40 0 1 0 -80 0',
    'M86 100 a14 14 0 1 0 28 0 a14 14 0 1 0 -28 0',
    'M100 50 v-14 M100 150 v14 M50 100 h-14 M150 100 h14 M65 65 l-10 -10 M135 135 l10 10 M135 65 l10 -10 M65 135 l-10 10',
    'M150 160 a20 20 0 1 0 40 0 a20 20 0 1 0 -40 0',
  ],
  rocket: [
    'M100 28 C 132 60, 132 120, 116 150 H 84 C 68 120, 68 60, 100 28 Z',
    'M88 84 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0',
    'M84 128 l-20 32 l22 -8 M116 128 l20 32 l-22 -8',
    'M92 154 q8 30 8 34 q0 -4 8 -34',
  ],
}

export function Doodle({ kind, className = '' }) {
  const paths = DOODLES[kind] || []
  return (
    <svg className={`nb-doodle ${className}`} viewBox="0 0 250 200" aria-hidden="true">
      {paths.map((d) => (
        <path key={d} d={d} pathLength="1" data-ink="" />
      ))}
    </svg>
  )
}

// ── Paper bits ───────────────────────────────────────────────────────
export function IndexCard({ title, rows }) {
  return (
    <div className="nb-card">
      <h4>{title}</h4>
      <dl>
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export function Checklist({ items }) {
  return (
    <ul className="nb-check">
      {items.map((t) => (
        <li key={t}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="2.5" y="3.5" width="17" height="17" rx="2" />
            <path d="M6 12.5 L 10.5 17 L 22 3" pathLength="1" data-ink="" />
          </svg>
          <span>{t}</span>
        </li>
      ))}
    </ul>
  )
}

// Notebook clipping: a taped quote card.
// It reuses data-polaroid / data-tape, so it drops in and sticks like the photos.
export function QuoteCard({ label, caption, items, tilt = 0 }) {
  const [i, setI] = useState(0)
  const q = items[i]
  return (
    <figure className="nb-clip nb-clip-quote" style={{ '--tilt': `${tilt}deg` }} data-polaroid="">
      <Tape angle={-7} className="tl" />
      <span className="nb-clip-label">{label}</span>
      {/* The whole card is the button: tap for the next quote */}
      <button
        type="button"
        className="nb-quote-btn"
        onClick={() => setI((n) => (n + 1) % items.length)}
        aria-label={`Quote ${i + 1} of ${items.length}. Show next quote`}
      >
        <blockquote key={i} aria-live="polite">
          <p>“{q.text}”</p>
          <cite>— {q.by}</cite>
        </blockquote>
      </button>
      <figcaption>
        {caption} <span className="nb-quote-count">{i + 1}/{items.length}</span>
      </figcaption>
    </figure>
  )
}

export function Stamp({ lines }) {
  return (
    <div className="nb-stamp" aria-hidden="true">
      {lines.map((l) => (
        <span key={l}>{l}</span>
      ))}
    </div>
  )
}

export function PageHead({ left, right }) {
  return (
    <p className="nb-pagehead">
      <span>{left}</span>
      <span>{right}</span>
    </p>
  )
}
