import { Reveal } from './Reveal'
import { Methods } from './Methods'
import { VIDEOS } from '../videos'
import { scrollTo } from '../lib/useScrollFx'
import { useStore } from '../store'
import { Gallery } from './Gallery'
import { CodeShot } from './CodeShot'
import { Showcase } from './Showcase'

const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M7 7h10v10" /></svg>
)

export function Hero() {
  return (
    <section className="sec hero dark" id="top" data-bg="#070b12">
      <div className="hero__row">
        <div className="hero__pill fade"><i />Statesboro, GA · Open to full-time roles</div>
      </div>
      <div className="hero__stage" id="head-stage" data-head-stage aria-hidden="true" />
      <div className="hero__top">
        <h1 className="h1 hero__name">
          <Reveal text="Julien" className="l1" />
          <Reveal text="*McClanahan*" className="l2" delay={1} />
        </h1>
        <p className="hero__tag fade" style={{ ['--d' as string]: '260ms' }}>Marketing. Code. <em>AI.</em></p>
      </div>
      <div className="hero__bot">
        <p className="lead fade" style={{ ['--d' as string]: '360ms' }}>Marketing coordinator in Statesboro, Georgia. Three years at a remote agency, promoted twice. I also build websites for small businesses. This one runs on a 3D scan of my own head.</p>
        <div className="hero__cta fade" style={{ ['--d' as string]: '460ms' }}>
          <div className="btns">
            <a className="btn btn--fill" href="/resume.pdf" target="_blank" rel="noopener" data-cursor="Open">Resume <Arrow /></a>
            <a className="btn" href="mailto:j.cmcclanahan1@gmail.com?subject=Hi%20Julien" data-cursor="Email">Email me</a>
            <a className="btn" href="#build" onClick={(e) => { e.preventDefault(); scrollTo('#build') }}>See the work ↓</a>
          </div>
        </div>
      </div>
    </section>
  )
}

const STORY = [
  ['2023', 'Hired as a Content Marketing Assistant at a remote agency that markets custom home builders and remodelers.'],
  ['Since then', 'Promoted twice: Content Marketing Specialist, then Social Media Coordinator.'],
  ['Now', 'I build websites for small businesses as Boro Websites, and I’m looking for a full-time role.'],
]
export function Story() {
  return (
    <section className="story dark" id="story" data-bg="#0a1422" aria-label="The short version">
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

const MQ = ['Content', 'SEO', 'Social', 'React', 'Next.js', 'Python', 'n8n', 'Supabase', 'Websites', 'Email', 'Reporting', 'Short-form video']
export function Marquee() {
  const items = [...MQ, ...MQ]
  return (
    <div className="mq" aria-hidden="true">
      <div className="mq__track">
        {items.map((t, i) => <div className="mq__item" key={i}><i />{i % 3 === 1 ? <em>{t}</em> : t}</div>)}
      </div>
    </div>
  )
}

const SVC = [
  { t: 'Marketing', d: <>Content calendars, keyword and topic research, articles and landing pages, on-page SEO, email campaigns, social channels, short-form video, and the weekly and monthly reports. <b>Three years at a remote agency, promoted twice.</b></>, tags: ['SEO', 'Content', 'Social', 'Video', 'Email', 'Reporting'], img: '/work/g-johns-640.webp', alt: 'A city landing page on the Taylor’s Collision site', cap: 'A local search page I wrote and built for a client.' },
  { t: 'Web development', d: <>React, Next.js, TypeScript, Node.js, Python, PostgreSQL, WordPress, and Shopify, deployed on Vercel or Cloudflare. <b>This site is one proof.</b> A client's live site is the other: <a className="svc__link" href="#build" onClick={(e) => { e.preventDefault(); scrollTo('#build') }}>see the build ↓</a></>, tags: ['React', 'Next.js', 'TypeScript', 'Node.js', 'Python', 'PostgreSQL'], img: '/work/tc-home-960.webp', alt: 'The Taylor’s Collision home page', cap: 'Taylor’s Collision, live today.' },
  { t: 'AI & automation', d: <>n8n workflows that research, draft, and report, with a person approving what gets sent. Supabase and PostgreSQL behind them. <b>AI tools are part of how I build</b>, including this site and the client site.</>, tags: ['n8n', 'AI-assisted builds', 'Supabase', 'Docker', 'Cloudflare'], img: '/work/wf-diagram-1100.webp', alt: 'A workflow diagram with connected steps', cap: 'One of twenty n8n workflows, drawn from its own file.' },
]
export function Work() {
  return (
    <section className="sec" id="work" data-shape data-bg="#f6f2ea">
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
            <div className="svc__body">
              <p className="svc__d">{s.d}</p>
              <div className="svc__tags">{s.tags.map((t) => <span className="tag" key={t}>{t}</span>)}</div>
            </div>
            <figure className="svc__fig"><img src={s.img} alt={s.alt} loading="lazy" decoding="async" /><figcaption>{s.cap}</figcaption></figure>
          </article>
        ))}
      </div>
    </section>
  )
}

const TC = [
  ['3D hero', 'A car model you can drag to rotate, loaded in the browser after the text so the page is readable first.'],
  ['Booking flow', 'A three-step picker: day, time, details. The shop gets an email with a signed confirmation link, and confirming sends the customer a calendar invite.'],
  ['Forms that keep the lead', 'Contact, booking, and careers forms save to Supabase. If the database write fails, the email to the shop still goes out.'],
  ['Local SEO', 'Structured data for the business and its FAQs, a sitemap, and landing pages for six nearby cities.'],
  ['A plan for the owner', 'A written local SEO report covering what a website cannot do alone: the business profile, directory listings, and reviews.'],
  ['Hosting', 'Deployed on Vercel. I maintain it.'],
]
const TC_STACK = ['Next.js', 'TypeScript', 'Tailwind', 'Framer Motion', 'Three.js', 'Supabase', 'Vercel']
export function Build() {
  return (
    <section className="sec bld" id="build" data-bg="#0b0f14">
      <span className="sec__big" aria-hidden="true">03</span>
      <div className="sec__head">
        <span className="sec__num"><b>03</b> &nbsp;Client work</span>
        <span className="mono">Duluth, Georgia · Boro Websites</span>
      </div>
      <h2 className="h2"><Reveal text="Taylor's Collision / is *live* right now." /></h2>
      <p className="lead bld__lead fade">
        An auto body shop in Duluth, Georgia. I designed the site, coded it, wrote the copy, did the SEO, deployed it, and I maintain it.
      </p>
      <Showcase />
      <Gallery />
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
    <section className="sec vid" id="videos" data-bg="#ece6da">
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
  { yr: 'Third title', t: 'Social Media Coordinator', promo: true, b: ['Ran social day to day: the monthly calendar, captions, short-form video, scheduled posts.', 'Answered comments and messages. Sent a weekly results summary with what to change next.'] },
  { yr: 'Second title', t: 'Content Marketing Specialist', promo: true, b: ['Owned pieces start to finish: keyword and topic research, articles and landing pages, on-page SEO, email campaigns.', 'Reported monthly on traffic and leads.'] },
  { yr: 'Hired 2023', t: 'Content Marketing Assistant', promo: false, b: ['Kept the content calendar current. Drafted and proofread articles and email.', 'Pulled the weekly numbers so the team could see what was working.'] },
]
export function Experience() {
  return (
    <section className="sec" id="experience" data-shape data-bg="#ece6da">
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
          <h2 className="xp__co"><Reveal text="Transcendrix / Marketing" /><small className="fade">Remote marketing agency for custom home builders and remodelers. One employer, three titles, two promotions.</small></h2>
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
      <div className="xp xp--boro">
        <div className="xp__side">
          <h2 className="xp__co"><Reveal text="Boro / Websites" /><small className="fade">Independent client work, 2025 to present.</small></h2>
          <div className="xp__pics fade">
            <img className="xp__pic xp__pic--d" src="/work/g-services-640.webp" alt="Taylor’s Collision services page" width={640} height={400} loading="lazy" decoding="async" />
            <img className="xp__pic xp__pic--p" src="/work/p-home-520.webp" alt="Taylor’s Collision home page on a phone" width={520} height={1125} loading="lazy" decoding="async" />
          </div>
        </div>
        <div className="xp__list">
          <article className="job fade">
            <div className="job__yr">2025 — now</div>
            <div>
              <h3 className="job__t">Web design and development</h3>
              <ul>
                <li>I design, build, and maintain websites for small businesses, including Taylor’s Collision in Duluth.</li>
                <li>Next.js and React builds with booking, forms that save to a database, local SEO pages and structured data.</li>
              </ul>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}

const STACK = [
  ['Marketing', ['SEO', 'Content calendars', 'Articles & landing pages', 'Email', 'Social media', 'Short-form video', 'Reporting']],
  ['Code', ['React', 'Next.js', 'TypeScript', 'JavaScript', 'Node.js', 'Python', 'SQL', 'Tailwind', 'Three.js']],
  ['Data & hosting', ['PostgreSQL', 'Supabase', 'Vercel', 'Cloudflare', 'Docker', 'Linux', 'Git / GitHub']],
  ['Platforms', ['WordPress', 'Shopify', 'HubSpot', 'GA4', 'Google Tag Manager', 'Canva', 'Slack']],
  ['Automation', ['n8n workflows', 'AI-assisted builds', 'Approval steps before anything sends']],
] as const
const STEPS = [
  ['Listen', 'What is being sold and who buys it. For a build, who uses it and what must work on day one.'],
  ['Plan', 'A calendar, a keyword list or a spec that a small team can keep. Fewer pieces, done on time.'],
  ['Make', 'Write, edit, build the page, wire the automation. Publish on the day it was promised.'],
  ['Report', 'Numbers in plain English: what moved, what changes next. Nobody has to ask.'],
]
export function Stack() {
  return (
    <section className="sec" id="stack" data-shape data-bg="#f6f2ea">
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
      <CodeShot />
      <Methods />
    </section>
  )
}

export function Process() {
  return (
    <section className="proc" id="process" data-bg="#f6f2ea" aria-label="How a piece gets made">
      <div className="proc__pin">
        <div className="proc__head">
          <span className="sec__num"><b>07</b> &nbsp;How a piece gets made</span>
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
      <span className="sec__big" aria-hidden="true">08</span>
      <div className="sec__head">
        <span className="sec__num"><b>08</b> &nbsp;Contact</span>
        <span className="mono">Email is fastest</span>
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
          <div><div className="k">Based</div><div className="v">Statesboro, Georgia</div></div>
          <div><div className="k">Looking for</div><div className="v">A full-time role in marketing, web or automation.</div></div>
          <div><div className="k">Code</div><div className="v"><a href="https://github.com/savannah-io" target="_blank" rel="noopener">github.com/savannah-io</a></div></div>
        </div>
        <footer className="foot">
          <span>© {new Date().getFullYear()} Julien McClanahan</span>
          <span>React · Three.js · GLSL · <a href="https://github.com/savannah-io/julien-portfolio" target="_blank" rel="noopener">source on GitHub</a></span>
          <button onClick={() => scrollTo('#top')} data-cursor="Top">Back to top ↑</button>
        </footer>
      </div>
    </section>
  )
}
