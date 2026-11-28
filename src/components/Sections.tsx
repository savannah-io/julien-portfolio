import { Reveal } from './Reveal'
import { Methods } from './Methods'
import { ScrollWords } from './ScrollWords'
import { VIDEOS } from '../videos'
import { scrollTo } from '../lib/useScrollFx'
import { useStore } from '../store'

const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M7 7h10v10" /></svg>
)

export function Hero() {
  return (
    <section className="sec hero" id="top" data-bg="#ffffff">
      <div className="hero__row">
        <div className="hero__pill fade"><i />Available now · Statesboro, GA</div>
      </div>
      <div className="hero__stage" id="head-stage" data-head-stage aria-hidden="true" />
      <div className="hero__top">
        <h1 className="h1 hero__name">
          <Reveal text="Marketing." className="l1" />
          <Reveal text="Code. *AI.*" className="l2" delay={1} />
        </h1>
      </div>
      <div className="hero__bot">
        <ScrollWords className="lead fade" text="Three years at a remote marketing agency, promoted twice: content, SEO, social, video, reporting. On the side I build with AI: full sites, agentic automations, backends. This site is one of those builds, from a 3D scan of my head." />
        <div className="hero__role fade" style={{ ['--d' as string]: '520ms' }}>
          Julien McClanahan
          <span>Social Media Coordinator · Transcendrix Marketing · 2023 – 2026</span>
        </div>
      </div>
    </section>
  )
}

const STORY = [
  ['2023', 'Hired as a content assistant at a remote agency that markets custom home builders.'],
  ['2024 — 2025', 'Promoted twice. Specialist, then Social Media Coordinator. Taught myself to build with AI on the side: sites, backends, agentic automations.'],
  ['Now', 'Open to marketing, web development, or the AI and automation work in between. Remote first.'],
]
export function Story() {
  return (
    <section className="story" id="story" data-bg="#eaf3f8" aria-label="The short version">
      <div className="story__pin">
        <div className="story__stage" data-head-stage aria-hidden="true" />
        <div className="story__copy">
          <div className="sec__num"><b>01</b> &nbsp;The short version</div>
          <div className="story__lines">
            {STORY.map(([k, t], i) => (
              <div className="story__line" key={k} data-i={i}>
                <span className="story__k">{k}</span>
                <p>{t}</p>
              </div>
            ))}
          </div>
          <div className="story__ticks" aria-hidden="true"><i /><i /><i /></div>
          <div className="mono story__hint">Scroll · the head turns with you</div>
        </div>
      </div>
    </section>
  )
}

const MQ = ['Content', 'SEO', 'Social', 'React', 'Node', 'Python', 'n8n', 'Supabase', 'AI builds', 'Generative media', 'Reporting', 'Short-form video']
export function Marquee() {
  const items = [...MQ, ...MQ]
  return (
    <div className="mq" aria-hidden="true">
      <div className="mq__track">
        {items.map((t, i) => <div className="mq__item" key={i}><i />{i % 3 === 1 ? <em>{t.toLowerCase()}</em> : t}</div>)}
      </div>
    </div>
  )
}

const SVC = [
  { t: 'Marketing', d: <>Content, SEO, social, short-form video, email, and the monthly report that explains it in plain English. <b>Three years at a remote agency, promoted twice.</b> Calendars that hold, every message answered.</>, tags: ['SEO', 'Content', 'Social', 'Video', 'Email', 'Reporting'] },
  { t: 'Web development', d: <>React, TypeScript, Node, Python, REST APIs, PostgreSQL, WordPress. Docker on DigitalOcean, Cloudflare in front. <b>This site is one proof.</b> A client's live site is the other: <a className="svc__link" href="#build" onClick={(e) => { e.preventDefault(); scrollTo('#build') }}>see the build ↓</a></>, tags: ['React', 'Next.js', 'TypeScript', 'Node.js', 'Python', 'PostgreSQL'] },
  { t: 'AI & automation', d: <>Agentic n8n workflows that research, write, post and report without a hand on them. Automations wired into the ad platforms. Generative pipelines for image and video. Supabase and PostgreSQL behind it all, in Docker on DigitalOcean, behind Cloudflare. <b>AI is in the build process from spec to deploy</b>, which is how this site and the client site were made.</>, tags: ['n8n agents', 'AI-assisted builds', 'Generative media', 'Supabase', 'Docker', 'Cloudflare'] },
]
export function Work() {
  return (
    <section className="sec" id="work" data-shape data-bg="#ffffff">
      <span className="sec__big" aria-hidden="true">02</span>
      <div className="sec__head">
        <span className="sec__num"><b>02</b> &nbsp;What I do</span>
        <span className="mono">Marketing · Web · AI</span>
      </div>
      <h2 className="h2" style={{ marginBottom: 'clamp(40px,7vh,96px)' }}><Reveal text="Market, / build, / *automate.*" /></h2>
      <div className="svc">
        {SVC.map((s, i) => (
          <article className="svc__row fade" key={s.t} style={{ ['--d' as string]: `${i * 120}ms` }}>
            <span className="svc__n">0{i + 1}</span>
            <h3 className="svc__t">{s.t}</h3>
            <p className="svc__d">{s.d}</p>
            <div className="svc__tags">{s.tags.map((t) => <span className="tag" key={t}>{t}</span>)}</div>
          </article>
        ))}
      </div>
    </section>
  )
}

const TC = [
  ['3D hero', 'A wrecked-car model you drag to rotate, a particle field and cursor effects. Loads only in the browser, respects reduced motion.'],
  ['Booking flow', 'A three-step picker. The shop gets a signed confirmation link; one click sends the customer a calendar invite.'],
  ['Forms that keep the lead', 'Contact and careers forms write to Supabase, with resume upload. If the database write fails, the email still goes out.'],
  ['Local SEO', 'Schema.org business and FAQ markup, sitemap and robots, six city landing pages, a written strategy and report.'],
  ['Integrations', 'Calendly webhook, Google Places reviews, Google Maps, transactional email through SendGrid.'],
  ['Performance', 'Separate mobile and desktop hero images, a compression script, static pages on Vercel’s edge.'],
]
const TC_STACK = ['Next.js 14', 'TypeScript', 'Tailwind', 'Framer Motion', 'Three.js', 'Supabase', 'Vercel', 'SendGrid', 'Calendly']
export function Build() {
  return (
    <section className="sec bld" id="build" data-bg="#0b0f14">
      <span className="sec__big" aria-hidden="true">03</span>
      <div className="sec__head">
        <span className="sec__num"><b>03</b> &nbsp;A live build</span>
        <span className="mono">Duluth, Georgia · live now</span>
      </div>
      <h2 className="h2"><Reveal text="Taylor's Collision / is *live* right now." /></h2>
      <p className="lead bld__lead fade">
        Family-owned auto body shop in Duluth, Georgia, 155 Google reviews. I designed it, coded it, wrote the copy and the SEO, deployed it, and I host it.
      </p>
      <div className="bld__show fade" style={{ ['--d' as string]: '150ms' }}>
        <a className="bld__desk" href="https://www.taylorscollision.com" target="_blank" rel="noopener" data-cursor="Open">
          <div className="bld__bar" aria-hidden="true"><i /><i /><i /><span>www.taylorscollision.com</span></div>
          <img src="/build/tc-desktop.webp" alt="Taylor's Collision home page on a desktop: Expert auto body repair, with a 3D car you can rotate" width={1440} height={900} loading="lazy" decoding="async" />
        </a>
        <div className="bld__phone" aria-hidden="true">
          <img src="/build/tc-mobile.webp" alt="" width={520} height={1125} loading="lazy" decoding="async" />
        </div>
        <div className="btns bld__ctl">
          <a className="btn btn--fill" href="https://www.taylorscollision.com" target="_blank" rel="noopener" data-cursor="Open">Open the site <Arrow /></a>
        </div>
      </div>
      <div className="bld__grid">
        {TC.map(([t, d], i) => (
          <article className="bld__card fade" key={t} style={{ ['--d' as string]: `${i * 90}ms` }}>
            <span className="svc__n">0{i + 1}</span>
            <h3>{t}</h3>
            <p>{d}</p>
          </article>
        ))}
      </div>
      <div className="swipe mono" aria-hidden="true">Swipe →</div>
      <div className="bld__stack fade">{TC_STACK.map((t) => <span className="tag" key={t}>{t}</span>)}</div>
    </section>
  )
}

// Walkthrough videos: the chapter exists only once src/videos.ts has a link in it
export function Walkthroughs() {
  if (!VIDEOS.length) return null
  return (
    <section className="sec vid" id="videos" data-bg="#eaf3f8">
      <div className="sec__head">
        <span className="sec__num"><b>04b</b> &nbsp;Walkthroughs</span>
        <span className="mono">Under two minutes each</span>
      </div>
      <h2 className="h2" style={{ marginBottom: 'clamp(32px,5vh,64px)' }}><Reveal text="Watch it / *work.*" /></h2>
      <div className="vid__grid">
        {VIDEOS.map((v) => {
          const id = v.loom.split('/share/')[1]?.split(/[?#]/)[0] ?? ''
          return (
            <figure className="vid__card fade" key={v.loom}>
              <div className="vid__frame"><iframe src={`https://www.loom.com/embed/${id}?hide_owner=true&hide_share=true&hide_title=true&hideEmbedTopBar=true`} title={v.title} loading="lazy" allow="fullscreen" /></div>
              <figcaption><b>{v.title}</b><span>{v.blurb}</span></figcaption>
            </figure>
          )
        })}
      </div>
    </section>
  )
}

const JOBS = [
  { yr: '2025 — 2026', t: 'Social Media Coordinator', promo: true, b: ['Ran the agency’s and clients’ social channels day to day: monthly calendar, captions, short-form video shot and edited, scheduled posts.', 'Replied to every comment and message so nothing went unanswered. Watched trends and competitors. Weekly results summary with recommendations.'] },
  { yr: '2024 — 2025', t: 'Content Marketing Specialist', promo: true, b: ['Owned pieces start to finish: keyword and topic research, briefs, long-form articles and landing pages, on-page optimization, email campaigns.', 'Refreshed older posts that had dropped in search. Monthly reporting on traffic and leads. Worked with designers and sales so content answered real customer questions.'] },
  { yr: '2023 — 2024', t: 'Content Marketing Assistant', promo: false, b: ['Kept the content calendar current. Drafted and proofread blog posts and newsletters. Sourced and resized images, uploaded and formatted posts in the CMS.', 'Pulled the weekly numbers so the team could see what was working. Took routine work off the senior marketers so deadlines stopped slipping.'] },
]
export function Experience() {
  return (
    <section className="sec" id="experience" data-shape data-bg="#eaf3f8">
      <span className="sec__big" aria-hidden="true">05</span>
      <div className="sec__head">
        <span className="sec__num"><b>05</b> &nbsp;Experience</span>
        <span className="mono">2023 — 2026 · Remote</span>
      </div>
      <div className="xp">
        <div className="xp__side">
          <a className="xp__logo fade" href="https://transcendrix.com" target="_blank" rel="noopener" data-cursor="Open">
            <svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M3 29H13.5V19.5H9L16 9l7 10.5h-4.5V29H29V13L16 1 3 13Z" /></svg>
            <span>Transcendrix</span>
          </a>
          <h2 className="xp__co"><Reveal text="Transcendrix / Marketing" /><small className="fade">Remote marketing agency for custom home builders and remodelers, founded 2021. One employer, three titles, two promotions.</small></h2>
          <div className="xp__stats fade" style={{ ['--d' as string]: '200ms' }}>
            <div className="stat"><b>3<em>y</em></b><span>Remote agency</span></div>
            <div className="stat"><b>2<em>×</em></b><span>Promoted</span></div>
            <div className="stat"><b>3</b><span>Roles held</span></div>
          </div>
        </div>
        <div className="xp__list">
          {JOBS.map((j, i) => (
            <article className="job fade" key={j.t} style={{ ['--d' as string]: `${i * 120}ms` }}>
              <div className="job__yr">{j.yr}</div>
              <div>
                <h3 className="job__t">{j.t}{j.promo && <span className="promo">Promoted</span>}</h3>
                <ul>{j.b.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

const STACK = [
  ['Marketing', ['SEO', 'Content strategy', 'Social media', 'Short-form video', 'Email campaigns', 'Client reporting']],
  ['Code', ['React', 'TypeScript', 'Node.js', 'Python', 'SQL / PostgreSQL', 'REST APIs', 'Three.js / GLSL', 'WordPress']],
  ['Infrastructure', ['Docker', 'DigitalOcean', 'Cloudflare', 'Supabase', 'Linux', 'Windows Server', 'Networking']],
  ['AI', ['AI-assisted builds', 'Agentic n8n workflows', 'Ad-platform automations', 'Generative image & video', 'AI-built sites & backends']],
  ['Ways of working', ['Remote since 2023', 'Weekly reporting', 'Calendars that hold', 'Answer every message']],
] as const
const STEPS = [
  ['Listen', 'What is being sold and who signs. For builders that was leads, not likes. For a build, who uses it and what must work on day one.'],
  ['Plan', 'A calendar, a keyword list or a spec that a small team can keep. Fewer pieces, done on time.'],
  ['Make', 'Write, shoot, edit, code the page, wire the automation. Publish on the day it was promised.'],
  ['Report', 'Numbers in plain English: what moved, what changes next. Nobody has to ask.'],
]
export function Stack() {
  return (
    <section className="sec" id="stack" data-shape data-bg="#ffffff">
      <span className="sec__big" aria-hidden="true">06</span>
      <div className="sec__head">
        <span className="sec__num"><b>06</b> &nbsp;Stack &amp; process</span>
        <span className="mono">What I use, how I work</span>
      </div>
      <h2 className="h2" style={{ marginBottom: 'clamp(40px,7vh,96px)' }}><Reveal text="Marketing, / web and *AI.*" /></h2>
      <div className="stk fade">
        {STACK.map(([l, items]) => (
          <div className="stk__row" key={l}>
            <div className="stk__lbl">{l}</div>
            <div className="stk__items">{items.map((i) => <span key={i}>{i}</span>)}</div>
          </div>
        ))}
      </div>
      <Methods />
    </section>
  )
}

export function Process() {
  return (
    <section className="proc" id="process" data-bg="#ffffff" aria-label="How a piece gets made">
      <div className="proc__pin">
        <div className="proc__head">
          <span className="sec__num"><b>06</b> &nbsp;How a piece gets made</span>
          <span className="mono proc__hint">Four steps · keep scrolling</span>
        </div>
        <div className="proc__bar" aria-hidden="true"><i /></div>
        <div className="proc__track">
          {STEPS.map(([h, p], i) => (
            <div className="step" key={h}>
              <div className="step__n">0{i + 1}</div>
              <h3>{h}</h3>
              <p>{p}</p>
              <i className="step__bar" />
            </div>
          ))}
          <div className="step step--end">
            <div className="step__n">→</div>
            <h3>Then again next month.</h3>
            <p>Same calendar, same report, no surprises. That is the whole job.</p>
          </div>
        </div>
        <div className="swipe mono" aria-hidden="true">Swipe →</div>
      </div>
    </section>
  )
}

export function Contact() {
  const webgl = useStore((s) => s.webgl)
  return (
    <section className="sec ctc" id="contact" data-shape data-bg="#06284a">
      <span className="sec__big" aria-hidden="true">07</span>
      <div className="sec__head">
        <span className="sec__num"><b>07</b> &nbsp;Contact</span>
        <span className="mono">Replies same day</span>
      </div>
      <div className="ctc__row" aria-hidden="true">
        <div className="ctc__sign" data-sign-stage />
      </div>
      <div className="ctc__stage" data-head-stage aria-hidden="true" />
      <div className="ctc__mid">
        {webgl ? <h2 className="sr-only">Let’s talk</h2> : <h2 className="big"><Reveal text="Let’s / *talk.*" /></h2>}
        <a className="ctc__mail fade" href="mailto:j.cmcclanahan1@gmail.com" data-cursor="Email">j.cmcclanahan1@gmail.com <Arrow /></a>
        <div className="btns fade" style={{ ['--d' as string]: '200ms' }}>
          <a className="btn btn--fill" href="mailto:j.cmcclanahan1@gmail.com?subject=Hi%20Julien">Email me <Arrow /></a>
          <a className="btn" href="/resume.pdf" target="_blank" rel="noopener" data-cursor="Open">Resume (PDF)</a>
          <a className="btn" href="tel:+14703503601">470-350-3601</a>
        </div>
      </div>
      <div className="ctc__end">
        <div className="ctc__grid fade">
          <div><div className="k">Based</div><div className="v">Statesboro, Georgia · Savannah corridor · US citizen</div></div>
          <div><div className="k">Open to</div><div className="v">Marketing, web development, AI and automation. Remote, hybrid or on-site.</div></div>
          <div><div className="k">Start</div><div className="v">Available now. Two weeks or sooner.</div></div>
        </div>
        <footer className="foot">
          <span>© {new Date().getFullYear()} Julien McClanahan</span>
          <span>Built by hand · React, Three.js, GLSL · no template</span>
          <button onClick={() => scrollTo('#top')} data-cursor="Top">Back to top ↑</button>
        </footer>
      </div>
    </section>
  )
}
