import { useEffect, useRef } from 'react'
import shader from '../three/shaders/particles.vert?raw'
import { CASES, EMAIL } from './data'
import { Arrow, Icon, Laptop, Logo, Phone, logoName } from './Parts'

const CODE = shader.split('\n').filter((l) => l.trim()).slice(0, 18).join('\n')

// A case study is its own page: it wipes in over the home page and scrolls on its own.
export function CasePage({ slug }: { slug: string }) {
  const i = CASES.findIndex((c) => c.slug === slug)
  const c = CASES[i]
  const el = useRef<HTMLDivElement>(null)
  useEffect(() => {
    el.current?.scrollTo(0, 0)
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { root: el.current, threshold: 0.12 })
    el.current?.querySelectorAll('.mask, .fade, .pop').forEach((n) => io.observe(n))
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') location.hash = '' }
    window.addEventListener('keydown', k)
    return () => { io.disconnect(); window.removeEventListener('keydown', k) }
  }, [slug])
  if (!c) return null
  const next = CASES[(i + 1) % CASES.length]
  const close = (e: React.MouseEvent) => { e.preventDefault(); location.hash = '' }
  return (
    <div className="case" ref={el} key={slug} data-lenis-prevent role="dialog" aria-modal="true" aria-label={`${c.title} case study`}>
      <div className="case__wipe" aria-hidden="true" />
      <div className="case__bar">
        <a href="#" onClick={close} className="btn btn--s" data-cursor="Back"><Icon n="x" />Close</a>
        <span>Case study 0{i + 1} / 0{CASES.length}</span>
        <a href={`#/case/${next.slug}`} className="btn btn--s btn--blue">Next <Arrow /></a>
      </div>
      <header className="case__hero">
        <small>{c.kicker}</small>
        <h1>{c.title}</h1>
        <p>{c.line}</p>
        <div className="case__tags">{c.tags.map((t) => <span key={t}>{t}</span>)}</div>
      </header>
      <div className="case__shot fade">
        {c.video
          ? <Laptop><video src={c.video} poster={c.poster} autoPlay muted loop playsInline /></Laptop>
          : <img src={c.img} alt="" />}
        {c.phone && <Phone className="case__ph"><img src={c.phone} alt="" /></Phone>}
      </div>
      <dl className="case__facts">{c.facts.map(([k, v]) => <div key={k} className="pop"><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <p className="case__intro fade">{c.intro}</p>
      <div className="case__blocks">
        {c.blocks.map((b, n) => (
          <section className={`cblock ${b.img ? '' : 'cblock--txt'} ${b.wide ? 'cblock--wide' : ''} ${n % 2 ? 'cblock--flip' : ''}`} key={b.h}>
            <div className="cblock__txt fade">
              <span>0{n + 1}</span>
              <h2>{b.h}</h2>
              <p>{b.p}</p>
            </div>
            {b.img && (
              <figure className="cblock__fig mask">
                <img src={b.img} alt={b.alt} loading="lazy" />
                {b.phone && <Phone className="cblock__ph"><img className="scrolly" src={b.phone} alt="" loading="lazy" /></Phone>}
              </figure>
            )}
          </section>
        ))}
      </div>
      {slug === 'portfolio' && (
        <figure className="case__code fade">
          <figcaption><i /><i /><i /><span>particles.vert</span></figcaption>
          <pre><code>{CODE}</code></pre>
          <p>The opening lines of the shader that draws the head, read from the source file.</p>
        </figure>
      )}
      <div className="case__tools">
        <h2>Built with</h2>
        <ul>{c.logos.map((l) => <li key={l} className="pop"><Logo id={l} /><span>{logoName(l)}</span></li>)}</ul>
      </div>
      {c.note && <p className="case__note">{c.note}</p>}
      <div className="case__end">
        {c.link && (c.link[1].startsWith('#')
          ? <a className="btn btn--l btn--blue" href={c.link[1]} onClick={(e) => { e.preventDefault(); location.hash = ''; setTimeout(() => document.querySelector(c.link![1])?.scrollIntoView(), 80) }}>{c.link[0]} <Arrow /></a>
          : <a className="btn btn--l btn--blue" href={c.link[1]} target="_blank" rel="noopener">{c.link[0]} <Arrow /></a>)}
        <a className="btn btn--l" href={`mailto:${EMAIL}?subject=${encodeURIComponent(`About ${c.title}`)}`}>Ask me about it</a>
      </div>
      <a className="case__next" href={`#/case/${next.slug}`}>
        <small>Next case study</small>
        <b>{next.title}</b>
        <Arrow />
      </a>
    </div>
  )
}
