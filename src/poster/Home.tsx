import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store'
import { PORTRAIT, SNAPS } from '../photos'
import qr from '../assets/qr.svg'
import { CASES, EMAIL, GITHUB, LD, LINES, LIVE, OFFERS, PATH, REPO, SKILLS, STATS, STEPS, TOOLS, type Case } from './data'
import { Arrow, Icon, Laptop, Logo, Phone, Words, logoName } from './Parts'
import { blip, confetti, go } from './fx'
import { Stickers } from './Stickers'

const NAME = ['JULIEN', 'McCLANAHAN']

export function Hero({ onResume }: { onResume: () => void }) {
  const [n, setN] = useState(0)
  useEffect(() => { const id = setInterval(() => setN((v) => (v + 1) % LINES.length), 2600); return () => clearInterval(id) }, [])
  return (
    <section className="hero" id="top" data-tone="light">
      <h1 className="hero__name" aria-label="Julien McClanahan">
        {NAME.map((w, wi) => (
          <span className={`ln ln${wi + 1}`} key={w} aria-hidden="true">
            {w.split('').map((c, i) => <i key={i} className={c === 'c' ? 'lc' : ''} style={{ ['--i' as string]: i + wi * 5 }}>{c}</i>)}
          </span>
        ))}
      </h1>

      <div className="hero__art" aria-hidden="true">
        <div className="hero__lap float">
          <Laptop>
            <video src="/work/v-home.mp4" poster="/work/v-home.jpg" autoPlay muted loop playsInline preload="metadata" />
          </Laptop>
        </div>
        <div className="hero__ph float float--b">
          <Phone><img className="scrolly" src="/work/long-home-m.webp" alt="" /></Phone>
        </div>
        <div className="sti sti--badge">
          <svg viewBox="0 0 120 120"><defs><path id="ring" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0" /></defs><text><textPath href="#ring">OPEN TO FULL-TIME ROLES · STATESBORO GA · </textPath></text></svg>
          <Arrow />
        </div>
        <div className="sti sti--star"><svg viewBox="0 0 100 100"><path d="M50 2l9 22 22-9-9 22 22 9-22 9 9 22-22-9-9 22-9-22-22 9 9-22-22-9 22-9-9-22 22 9z" /></svg><b>2×<small>promoted</small></b></div>
        <div className="sti sti--tag">Live client site ↗</div>
      </div>

      <div className="hero__foot">
        <p className="hero__flip">I’ve made <span className="flip" key={LINES[n]}>{LINES[n]}</span></p>
        <p className="hero__lead">I spent three years doing content, SEO and social at a remote marketing agency, and got promoted twice. I also build websites and automations.</p>
        <div className="hero__cta">
          <button className="btn btn--blue btn--l" onClick={onResume} data-mag data-cursor="Open">Resume <Arrow /></button>
          <a className="btn btn--l" href={`mailto:${EMAIL}?subject=Hi%20Julien`} data-mag data-cursor="Email">Email me</a>
          <a className="btn btn--l btn--ghost" href="#work" onClick={(e) => { e.preventDefault(); go('#work') }}>See the work ↓</a>
        </div>
      </div>
    </section>
  )
}

export function Ticker() {
  const words = ['Content', 'SEO', 'Social', 'Email', 'Websites', 'Booking flows', 'Automation', 'Reporting']
  const logos = ['nextdotjs', 'react', 'typescript', 'supabase', 'n8n', 'threedotjs', 'vercel', 'python', 'postgresql', 'googleanalytics', 'wordpress', 'shopify', 'hubspot', 'docker']
  return (
    <div className="tick" aria-hidden="true">
      <div className="tick__band tick__band--a"><div className="tick__run">{[0, 1].map((k) => <span key={k}>{words.map((w) => <b key={w}>{w}<i>✦</i></b>)}</span>)}</div></div>
      <div className="tick__band tick__band--b"><div className="tick__run tick__run--rev">{[0, 1].map((k) => <span key={k}>{logos.map((l) => <b key={l}><Logo id={l} />{logoName(l)}</b>)}</span>)}</div></div>
    </div>
  )
}

export function Offer() {
  return (
    <section className="sec offer" id="offer" data-tone="light">
      <header className="sec__top">
        <span className="eyebrow"><i>01</i>What I can do for you</span>
        <Words as="h2" className="h2" text="What do you / *need?*" />
      </header>
      <div className="offer__stack">
        {OFFERS.map((o, i) => (
          <article className={`ocard ocard--${i}`} key={o.id} style={{ ['--i' as string]: i }}>
            <div className="ocard__head">
              <span className="ocard__n">0{i + 1}</span>
              <h3>{o.q}</h3>
              <p>{o.a}</p>
              <div className="ocard__logos">{o.logos.map((l) => <span key={l} title={logoName(l)}><Logo id={l} /></span>)}</div>
            </div>
            <ul className="ocard__list">
              {o.gets.map((g) => <li key={g}><Icon n="check" />{g}</li>)}
              <li className="ocard__proof"><Icon n="bolt" />{o.proof}</li>
            </ul>
            <figure className="ocard__fig mask"><img src={o.img} alt={o.alt} loading="lazy" decoding="async" /></figure>
          </article>
        ))}
        <article className="ocard ocard--all" style={{ ['--i' as string]: 3 }}>
          <h3>Need all three?</h3>
          <p>I can write the page, build it, and set up what happens after someone fills in the form.</p>
          <a className="btn btn--l btn--pop" href="#contact" onClick={(e) => { e.preventDefault(); go('#contact') }} data-mag>Let’s talk <Arrow /></a>
        </article>
      </div>
    </section>
  )
}

function CaseCard({ c, i }: { c: Case; i: number }) {
  const v = useRef<HTMLVideoElement>(null)
  const play = () => { v.current?.play().catch(() => {}) }
  const stop = () => { if (v.current) { v.current.pause(); v.current.currentTime = 0 } }
  return (
    <a className="card" href={`#/case/${c.slug}`} onPointerEnter={play} onPointerLeave={stop} onFocus={play} onBlur={stop} data-cursor="Open" onClick={() => blip(520, 0.1)}>
      <div className="card__media">
        <img src={c.img} alt="" loading="lazy" decoding="async" />
        {c.video && <video ref={v} src={c.video} muted loop playsInline preload="none" poster={c.poster} />}
        {c.video && <span className="card__play"><Icon n="play" />Preview</span>}
        {c.phone && <Phone className="card__ph"><img src={c.phone} alt="" loading="lazy" /></Phone>}
      </div>
      <div className="card__meta">
        <span className="card__n">0{i + 1}</span>
        <div>
          <small>{c.kicker}</small>
          <h3>{c.title}</h3>
          <p>{c.line}</p>
        </div>
        <div className="card__tags">{c.tags.map((t) => <span key={t}>{t}</span>)}</div>
        <span className="card__go">Case study <Arrow /></span>
      </div>
    </a>
  )
}

export function Work() {
  return (
    <section className="hz" id="work" data-tone="ink" aria-label="Work">
      <div className="hz__pin">
        <div className="hz__track">
          <header className="hz__intro">
            <span className="eyebrow"><i>02</i>Selected work</span>
            <Words as="h2" className="h2" text="Four things / I *made.*" />
            <p>Each one opens into a full case study.</p>
            <span className="hz__hint"><Icon n="drag" />Scroll or swipe</span>
          </header>
          {CASES.map((c, i) => <CaseCard c={c} i={i} key={c.slug} />)}
          <div className="hz__end"><b>Want the long version?</b><a className="btn btn--l btn--pop" href={`mailto:${EMAIL}?subject=Hi%20Julien`} data-mag>Ask me <Arrow /></a></div>
        </div>
        <div className="hz__bar" aria-hidden="true"><i /></div>
      </div>
    </section>
  )
}

const BEATS: { k: string; h: string; p: string; d: string; m: string }[] = [
  { k: 'Home', h: 'It opens on a 3D car', p: 'Drag it to turn it. The model loads after the text, so the page is readable first.', d: '/work/long-home-d.webp', m: '/work/long-home-m.webp' },
  { k: 'Booking', h: 'Day, time, details', p: 'Three steps. The shop confirms from a signed link and the customer gets a calendar invite.', d: '/work/long-book-d.webp', m: '/work/long-book-m.webp' },
  { k: 'City pages', h: 'Six cities, six pages', p: 'A landing page for each nearby city, built for local search.', d: '/work/long-city-d.webp', m: '/work/p-johns-520.webp' },
  { k: 'Services', h: 'Every word is mine', p: 'I wrote the copy as well as the code.', d: '/work/long-services-d.webp', m: '/work/p-services-520.webp' },
]
export function Demo() {
  return (
    <section className="demo" id="demo" data-tone="light" aria-label="The client site, scrolling">
      <div className="demo__pin">
        <div className="demo__copy">
          <span className="eyebrow"><i>03</i>The live site, in motion</span>
          <div className="demo__beats">
            {BEATS.map((b, i) => (
              <div className={`demo__beat ${i === 0 ? 'is-on' : ''}`} key={b.k}>
                <small>{b.k}</small>
                <h3>{b.h}</h3>
                <p>{b.p}</p>
              </div>
            ))}
          </div>
          <div className="demo__dots" aria-hidden="true">{BEATS.map((b) => <i key={b.k} />)}</div>
          <a className="btn btn--blue" href={LIVE} target="_blank" rel="noopener" data-mag data-cursor="Visit">taylorscollision.com <Arrow /></a>
        </div>
        <div className="demo__stage" aria-hidden="true">
          <Laptop className="demo__lap">
            {BEATS.map((b, i) => <img key={b.k} className="demo__shot" style={{ ['--n' as string]: i }} src={b.d} alt="" loading="lazy" />)}
          </Laptop>
          <Phone className="demo__ph">
            {BEATS.map((b, i) => <img key={b.k} className="demo__shot" style={{ ['--n' as string]: i }} src={b.m} alt="" loading="lazy" />)}
          </Phone>
        </div>
      </div>
    </section>
  )
}

export function Compare() {
  const box = useRef<HTMLDivElement>(null)
  const [x, setX] = useState(52)
  const drag = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect()
    setX(Math.max(4, Math.min(96, ((e.clientX - r.left) / r.width) * 100)))
  }
  return (
    <section className="sec cmp" id="compare" data-tone="light">
      <header className="sec__top sec__top--row">
        <div>
          <span className="eyebrow"><i>04</i>Same page, two readers</span>
          <Words as="h2" className="h2" text="People see this. / Google reads *that.*" />
        </div>
        <p className="sec__note">Drag the handle. On the left, the page a customer gets. On the right, an excerpt of the structured data the same page hands to search engines.</p>
      </header>
      <div className="cmp__box fade" ref={box} style={{ ['--x' as string]: `${x}%` }}
        onPointerDown={(e) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); drag(e) }}
        onPointerMove={(e) => { if (e.buttons || e.pointerType === 'touch') drag(e) }} data-cursor="Drag">
        <div className="cmp__b"><pre><code>{LD}</code></pre><span className="cmp__lbl cmp__lbl--b">What Google reads</span></div>
        <div className="cmp__a"><img src="/work/tc-home-1920.webp" alt="The Taylor’s Collision home page" loading="lazy" /><span className="cmp__lbl">What a customer sees</span></div>
        <div className="cmp__bar"><button aria-label="Move the divider" onKeyDown={(e) => { if (e.key === 'ArrowLeft') setX((v) => Math.max(4, v - 4)); if (e.key === 'ArrowRight') setX((v) => Math.min(96, v + 4)) }}><Icon n="drag" /></button></div>
      </div>
    </section>
  )
}

export function Path() {
  return (
    <section className="sec path wipe" id="path" data-tone="blue">
      <header className="sec__top">
        <span className="eyebrow"><i>06</i>Experience</span>
        <Words as="h2" className="h2" text="Hired once. / Promoted *twice.*" />
      </header>
      <div className="stats">
        {STATS.map((s) => (
          <div className="stat pop" key={s.l}><b><span data-count={s.n}>0</span><em>{s.unit}</em></b><span>{s.l}</span></div>
        ))}
      </div>
      <div className="path__list">
        <svg className="path__line" viewBox="0 0 40 1000" preserveAspectRatio="none" aria-hidden="true">
          <path d="M20 0 C 40 120, 0 240, 20 360 S 40 620, 20 760 S 0 920, 20 1000" />
          <path className="live" d="M20 0 C 40 120, 0 240, 20 360 S 40 620, 20 760 S 0 920, 20 1000" />
        </svg>
        {PATH.map((p) => (
          <article className="stop" key={p.t}>
            <span className="stop__y">{p.y}</span>
            <i className="stop__dot" />
            <div>
              <h3>{p.t}{p.tag && <em>{p.tag}</em>}</h3>
              <p>{p.d}</p>
            </div>
          </article>
        ))}
      </div>
      <a className="btn btn--l btn--pop path__more" href="#/case/transcendrix" data-mag>The agency years <Arrow /></a>
    </section>
  )
}

export function Tools() {
  return (
    <section className="sec tools" id="tools" data-tone="light">
      <header className="sec__top sec__top--row">
        <div>
          <span className="eyebrow"><i>07</i>Tools</span>
          <Words as="h2" className="h2" text="What I *reach* for." />
        </div>
        <div className="skills">{SKILLS.map((s) => <span key={s}>{s}</span>)}</div>
      </header>
      <div className="tools__grid">
        {TOOLS.map((g) => (
          <div className="tgroup" key={g.g}>
            <div className="tgroup__h"><h3>{g.g}</h3><span>{g.note}</span></div>
            <ul>
              {g.items.map(([id, line]) => (
                <li className="pop" key={id}><span className="tgroup__ico"><Logo id={id} /></span><b>{logoName(id)}</b>{line && <small>{line}</small>}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <Stickers />
    </section>
  )
}

const STEP_ICON = ['ear', 'cal', 'pen', 'chart']
export function How() {
  const [n, setN] = useState(0)
  const [seen, setSeen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 })
    if (box.current) io.observe(box.current)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!seen) return
    const id = setTimeout(() => setN((v) => (v + 1) % STEPS.length), 3200)
    return () => clearTimeout(id)
  }, [n, seen])
  return (
    <section className="sec how" id="how" data-tone="light">
      <header className="sec__top">
        <span className="eyebrow"><i>08</i>How I work</span>
        <Words as="h2" className="h2" text="Four steps, / on *repeat.*" />
      </header>
      <div className={`story ${seen ? 'is-run' : ''}`} ref={box}>
        <div className="story__bars" aria-hidden="true">{STEPS.map((s, i) => <i key={s.h} className={i < n ? 'is-done' : i === n ? 'is-on' : ''}><b /></i>)}</div>
        <div className="story__cards">
          {STEPS.map((s, i) => (
            <button className={`scard ${i === n ? 'is-on' : ''}`} key={s.h} onClick={() => { setN(i); blip(500 + i * 90) }} aria-pressed={i === n}>
              <span className={`scard__art scard__art--${i}`}><Icon n={STEP_ICON[i]} /><i /><i /><i /></span>
              <span className="scard__n">0{i + 1}</span>
              <h3>{s.h}</h3>
              <p>{s.p}</p>
            </button>
          ))}
        </div>
        <p className="story__hint">Tap a step. It loops on its own.</p>
      </div>
    </section>
  )
}

export function About() {
  const mine = [PORTRAIT, ...SNAPS].filter((p): p is NonNullable<typeof p> => !!p).map((p) => p.url)
  return (
    <section className="sec about" id="about" data-tone="light">
      <header className="sec__top">
        <span className="eyebrow"><i>09</i>About</span>
        <Words as="h2" className="h2" text="Hello, I’m *Julien.*" />
      </header>
      <div className="about__grid">
        <div className="about__txt">
          <p className="about__big">I’m a marketer who also writes code. I did three years of content, SEO and social for home builders at a remote agency, and since 2025 I’ve been building websites for small businesses too.</p>
          <ul className="about__facts">
            <li><Icon n="pin" /><b>Statesboro, Georgia</b><span>Working remotely since 2023</span></li>
            <li><Icon n="browser" /><b>Boro Websites</b><span>Sites for small businesses, 2025 to now</span></li>
            <li><Icon n="bolt" /><b>Open to full-time roles</b><span>Marketing, web, automation, or a mix</span></li>
          </ul>
        </div>
        <div className="about__pics">
          {mine.length > 0
            ? mine.slice(0, 3).map((src, i) => <figure className={`pic pic--${i} mask`} key={src}><img src={src} alt="Julien McClanahan" loading="lazy" /></figure>)
            : <figure className="pic pic--0 pic--empty"><span>Photo of me goes here</span></figure>}
          <figure className="pic pic--geo mask" data-drift="6"><img src="/stock/georgia.webp" alt="Live oaks in south Georgia" loading="lazy" /><figcaption>South Georgia. Stock photo.</figcaption></figure>
          <figure className="pic pic--desk mask" data-drift="-5"><img src="/stock/desk.webp" alt="A laptop on a desk" loading="lazy" /><figcaption>Stock photo.</figcaption></figure>
          <span className="sti sti--hi">hi!</span>
        </div>
      </div>
    </section>
  )
}

export function Head3D() {
  const webgl = useStore((s) => s.webgl)
  if (!webgl) return null
  return (
    <section className="head3d" data-tone="blue" aria-label="A 3D scan of my head">
      <div className="head3d__pin">
        <div className="head3d__stage" data-head-stage aria-hidden="true" />
        <div className="head3d__copy">
          <span className="eyebrow"><i>3D</i>Still me</span>
          <h2 className="h2">That’s my <em>head.</em></h2>
          <p>A 3D scan, drawn as 105,000 points in your browser. Move your pointer near it.</p>
          <a className="btn btn--pop" href="#/case/portfolio" data-mag>How this site is built <Arrow /></a>
        </div>
      </div>
    </section>
  )
}

const W3F_KEY = (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_W3F_KEY
export function Contact({ onResume }: { onResume: () => void }) {
  const [f, setF] = useState({ name: '', email: '', msg: '' })
  const [state, setState] = useState<'idle' | 'busy' | 'sent' | 'mail'>('idle')
  const [copied, setCopied] = useState(false)
  const copy = (e: React.MouseEvent) => {
    navigator.clipboard?.writeText(EMAIL); setCopied(true); confetti(e.clientX, e.clientY); blip(880, 0.15)
    setTimeout(() => setCopied(false), 2200)
  }
  const send = (e: React.FormEvent) => {
    e.preventDefault()
    const viaMail = () => { location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Message from ${f.name}`)}&body=${encodeURIComponent(`${f.msg}\n\n${f.name}\n${f.email}`)}`; setState('mail') }
    if (!W3F_KEY) return viaMail()
    setState('busy')
    fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: W3F_KEY, subject: `Portfolio: ${f.name}`, name: f.name, email: f.email, message: f.msg }) })
      .then((r) => (r.ok ? r.json() : Promise.reject(r))).then(() => { setState('sent'); confetti(innerWidth / 2, innerHeight / 2) }).catch(viaMail)
  }
  return (
    <section className="sec ctc wipe" id="contact" data-tone="blue">
      <div className="ctc__big" aria-hidden="true"><span>Let’s talk</span><span>Let’s talk</span></div>
      <header className="sec__top">
        <span className="eyebrow"><i>10</i>Contact</span>
        <h2 className="h2">Say <em>hello.</em></h2>
      </header>
      <div className="ctc__grid">
        <form className="form" onSubmit={send}>
          <label><span>Your name</span><input required autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
          <label><span>Your email</span><input required type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
          <label><span>What do you need?</span><textarea required rows={4} value={f.msg} onChange={(e) => setF({ ...f, msg: e.target.value })} /></label>
          <button className="btn btn--l btn--pop" type="submit" disabled={state === 'busy'} data-mag>{state === 'busy' ? 'Sending' : state === 'sent' ? 'Sent. Thank you' : 'Send it'} <Arrow /></button>
          <p className="form__note" role="status">{state === 'sent' ? 'Got it. It’s in my inbox.' : state === 'mail' ? 'Your mail app should have opened with the message filled in.' : W3F_KEY ? 'Goes straight to my inbox.' : 'Opens your mail app with the message filled in.'}</p>
        </form>
        <aside className="bcard">
          <div className="bcard__top"><b>JM</b><div><strong>Julien McClanahan</strong><span>Marketing · Web · AI</span></div></div>
          <button className="bcard__mail" onClick={copy} data-cursor="Copy"><span>{EMAIL}</span><em><Icon n={copied ? 'check' : 'copy'} />{copied ? 'Copied' : 'Copy'}</em></button>
          <div className="bcard__row">
            <img className="bcard__qr" src={qr} alt="QR code that saves my contact card" width={132} height={132} />
            <div>
              <p>Scan to save my contact.</p>
              <a href={GITHUB} target="_blank" rel="noopener"><Logo id="github" />github.com/savannah-io</a>
              <button onClick={onResume}><Icon n="file" />View my resume</button>
              <span><Icon n="pin" />Statesboro, Georgia</span>
            </div>
          </div>
        </aside>
      </div>
      <footer className="foot">
        <span>© {new Date().getFullYear()} Julien McClanahan</span>
        <span className="foot__egg" tabIndex={0}><b>Built with React, Three.js and GSAP.</b><b>You read the footer. We’d get along.</b></span>
        <a href={REPO} target="_blank" rel="noopener">Source on GitHub</a>
        <button onClick={() => go('#top')}>Back to top ↑</button>
      </footer>
    </section>
  )
}
