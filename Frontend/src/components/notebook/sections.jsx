import {
  OWNER,
  HELLO,
  PROJECTS,
  PROCESS,
  CONTACT,
  CONTACT_EMAIL,
  RESUME,
  SOCIALS,
  PAGE,
  TOC,
  WORK_NOTE,
  HONEST_NOTE,
} from '../../content/notebook'
import {
  Polaroid,
  Print,
  Handwrite,
  Scribble,
  Doodle,
  IndexCard,
  Checklist,
  Stamp,
  PageHead,
  QuoteCard,
} from './parts'

const pad = (n) => String(n).padStart(2, '0')
// The "these are samples" note goes on the first sample, wherever it sits in the list
const FIRST_SAMPLE = PROJECTS.findIndex((p) => p.sample)

// ── Cover: closed notebook that swings open on scroll ─────────────────
export function Cover() {
  return (
    <section id="cover" className="nb-cover-wrap" aria-label="Cover">
      <div className="nb-desk">
        <div className="nb-book">
          {/* Revealed when the cover opens: the contents page */}
          <div className="nb-contents">
            <PageHead left={`${OWNER.notebook} · p. 01`} right="contents" />
            <Handwrite as="h2" className="nb-hand-xl">
              contents
            </Handwrite>
            <ol className="nb-toc">
              {TOC.map((t) => (
                <li key={t.id}>
                  <a href={`#${t.id}`}>
                    <span>{t.label}</span>
                    <i aria-hidden="true" />
                    <span className="pg">p. {pad(t.page)}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>

          <div className="nb-cover">
            <div className="nb-cover-front">
              <div className="nb-label">
                <span className="nb-mono">Field Notebook {OWNER.notebook}</span>
                <strong className="nb-label-name">{OWNER.name}</strong>
                <span className="nb-mono">{OWNER.role}</span>
                <span className="nb-mono nb-label-year">{OWNER.year}</span>
              </div>
            </div>
            <div className="nb-cover-back">
              <p className="nb-mono">if found, please return to</p>
              <Handwrite as="p" className="nb-hand-l">
                {OWNER.name}
              </Handwrite>
              <Handwrite as="p" className="nb-hand-m">
                {OWNER.role.toLowerCase()}, {OWNER.place}
              </Handwrite>
              <p className="nb-mono nb-reward">reward: one well-built website</p>
              <Doodle kind="pencil" className="nb-cover-doodle" />
            </div>
          </div>

          <span className="nb-band" aria-hidden="true" />
        </div>

        <p className="nb-hint nb-mono">scroll to open</p>
        <canvas className="nb-trail" aria-hidden="true" />
      </div>
    </section>
  )
}

// ── Hello ─────────────────────────────────────────────────────────────
export function HelloSpread() {
  return (
    <section id="hello" className="nb-sheet" data-tab="hello">
      <div className="nb-spread">
        <div className="nb-page">
          <PageHead left={`p. ${pad(PAGE.hello)}`} right="hello" />
          <div className="nb-hello">
            <Polaroid slot="portrait-main" tilt={-3} size="l" />
            <div className="nb-greet">
              <Handwrite as="h1" className="nb-hand-xl">
                {HELLO.greeting}
              </Handwrite>
              <Scribble kind="underline" className="nb-greet-ul" />
              <p className="nb-body">{HELLO.intro}</p>
              <p className="nb-links">
                <a href={RESUME.href} download={RESUME.file} data-magnet="">
                  {RESUME.label} ↓
                </a>
              </p>
            </div>
          </div>
        </div>

        <div className="nb-page">
          <PageHead left="about" right={`p. ${pad(PAGE.hello + 1)}`} />
          <Handwrite as="h3" className="nb-hand-l">
            what I do
          </Handwrite>
          <ul className="nb-notes">
            {HELLO.doing.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <Handwrite as="h3" className="nb-hand-l">
            tools in the bag
          </Handwrite>
          <Checklist items={HELLO.tools} />
          <Handwrite as="h3" className="nb-hand-l">
            background
          </Handwrite>
          <ul className="nb-notes nb-background">
            {HELLO.background.map((b) => (
              <li key={b.what}>
                <strong>{b.what}</strong> — {b.where} · <span className="nb-mono">{b.when}</span>
                {b.note && <span className="nb-bg-note">{b.note}</span>}
              </li>
            ))}
          </ul>
          <div className="nb-photo-row">
            <QuoteCard {...HELLO.quotes} tilt={-2.5} />
            <Stamp lines={[OWNER.place, ...HELLO.stamp]} />
          </div>
        </div>
      </div>
    </section>
  )
}

// ── One spread per project ───────────────────────────────────────────
export function ProjectSpread({ p, i }) {
  const page = PAGE.project(i)
  return (
    <section id={p.id} className="nb-sheet" data-tab="work">
      <div className="nb-spread">
        <div className="nb-page">
          <PageHead
            left={`p. ${pad(page)}`}
            right={`${p.sample ? 'sample' : 'work'} · ${pad(i + 1)} / ${pad(PROJECTS.length)}`}
          />
          {/* Say it once, up front: these are samples, not client work */}
          {p.sample && i === FIRST_SAMPLE && (
            <Handwrite as="p" className="nb-hand-m nb-sample-note">
              {WORK_NOTE}
            </Handwrite>
          )}
          <div className="nb-print-wrap">
            <Print
              src={p.video}
              poster={p.poster}
              image={p.image}
              alt={p.imageAlt}
              tilt={i % 2 ? 1.6 : -1.6}
              eager={i === 0}
            />
            {p.sample && (
              <span className="nb-sample-stamp" aria-label="Sample project">
                sample project
              </span>
            )}
          </div>
          <div className="nb-under-print">
            <div className="nb-mnotes">
              {p.notes.map((n) => (
                <div key={n} className="nb-mnote">
                  <Scribble kind="arrowLong" />
                  <Handwrite as="span" className="nb-hand-m">
                    {n}
                  </Handwrite>
                </div>
              ))}
            </div>
            <Doodle kind={p.doodle} />
          </div>
          {p.inside && (
            <div className="nb-inside">
              <Handwrite as="h3" className="nb-hand-l">
                what’s inside
              </Handwrite>
              <ul className="nb-notes">
                {p.inside.map((t) => {
                  const [name, rest] = t.split(/:\s(.*)/s)
                  return (
                    <li key={t}>
                      {rest ? (
                        <>
                          <strong>{name}</strong> — {rest}
                        </>
                      ) : (
                        t
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </div>

        <div className="nb-page">
          <PageHead left={p.type} right={`p. ${pad(page + 1)}`} />
          <div className="nb-ptitle">
            <Handwrite as="h2" className="nb-hand-title">
              {p.title}
            </Handwrite>
            <Scribble kind="underline" />
          </div>
          <IndexCard
            title={`${p.sample ? 'sample' : 'project'} ${pad(i + 1)}`}
            rows={[
              ['status', p.sample ? 'sample project' : p.status || 'my project'],
              ['type', p.type],
            ]}
          />
          <p className="nb-summary">{p.summary}</p>
          <p className="nb-body">{p.body}</p>
          {p.built && (
            <>
              <Handwrite as="h3" className="nb-hand-l nb-built-h">
                how it’s built
              </Handwrite>
              <ul className="nb-notes nb-built">
                {p.built.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </>
          )}
          <p className="nb-stackline">
            <span className="nb-mono">built with</span>
            {p.stack.map((s) => (
              <mark key={s} className="nb-hl" data-hl="">
                {s}
              </mark>
            ))}
          </p>
          {(p.links?.code || p.links?.live) && (
            <p className="nb-links">
              {p.links.live && (
                <a href={p.links.live} target="_blank" rel="noreferrer" data-magnet="">
                  {p.links.liveLabel || 'see it live ↗'}
                </a>
              )}
              {p.links.code && (
                <a href={p.links.code} target="_blank" rel="noreferrer" data-magnet="">
                  code on GitHub ↗
                </a>
              )}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

// ── Process ──────────────────────────────────────────────────────────
export function ProcessSpread() {
  return (
    <section id="process" className="nb-sheet" data-tab="process">
      <div className="nb-spread wide">
        <div className="nb-page">
          <PageHead left={`p. ${pad(PAGE.process)}`} right="process" />
          <Handwrite as="h2" className="nb-hand-xl">
            how I work
          </Handwrite>
          <ol className="nb-steps">
            {PROCESS.map((s, k) => (
              <li key={s.title}>
                <span className="nb-step-no nb-mono">step {pad(k + 1)}</span>
                <Doodle kind={s.doodle} />
                <Handwrite as="h3" className="nb-hand-title sm">
                  {s.title}
                </Handwrite>
                <p className="nb-body">{s.text}</p>
                {k < PROCESS.length - 1 && <Scribble kind="arrow" className="nb-step-arrow" />}
              </li>
            ))}
          </ol>
          <div className="nb-honest">
            <span className="nb-mono">honest note</span>
            <p>{HONEST_NOTE}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

// ── Contact (back page) ──────────────────────────────────────────────
export function ContactPage() {
  return (
    <section id="contact" className="nb-sheet" data-tab="contact">
      <div className="nb-spread wide">
        <div className="nb-page">
          <PageHead left={`p. ${pad(PAGE.contact)}`} right="contact" />
          <div className="nb-contact">
            <div>
              <Handwrite as="h2" className="nb-hand-xl">
                {CONTACT.heading}
              </Handwrite>
              <Scribble kind="underline" className="nb-greet-ul" />
              <div className="nb-sticky-note">
                <p>{CONTACT.note}</p>
                <a href={`mailto:${CONTACT_EMAIL}`} data-magnet="">
                  {CONTACT_EMAIL}
                </a>
              </div>
              <ul className="nb-socials" aria-label="Elsewhere">
                {SOCIALS.map((s) => (
                  <li key={s.label}>
                    <span className="nb-mono">{s.label}</span>
                    <a href={s.href} target="_blank" rel="noreferrer" data-magnet="">
                      {s.handle} ↗
                    </a>
                  </li>
                ))}
                <li>
                  <span className="nb-mono">Résumé</span>
                  <a href={RESUME.href} download={RESUME.file} data-magnet="">
                    download PDF ↓
                  </a>
                </li>
              </ul>
            </div>

            <table className="nb-libcard">
              <caption className="nb-mono">library card · {OWNER.notebook}</caption>
              <thead>
                <tr>
                  <th>date due</th>
                  <th>borrower</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{OWNER.year}</td>
                  <td className="hand">{OWNER.first}</td>
                </tr>
                <tr>
                  <td>today</td>
                  <td className="hand">you?</td>
                </tr>
                <tr>
                  <td>soon</td>
                  <td className="hand">your next project</td>
                </tr>
                <tr>
                  <td />
                  <td />
                </tr>
              </tbody>
            </table>
          </div>
          <p className="nb-foot nb-mono">
            © {OWNER.year} JSK — {OWNER.name} · designed by me · React &amp; GSAP
          </p>
        </div>
      </div>
    </section>
  )
}
