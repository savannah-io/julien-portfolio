import { useRef } from 'react'

// Real captures of the live client site, in the order a visitor would meet them. Drag, swipe, or use the arrows.
type Shot = { k: 'd' | 'p'; src: string; t: string; d: string }
const SHOTS: Shot[] = [
  { k: 'd', src: 'g-services', t: 'Services', d: 'What the shop repairs, with the estimate button always in reach.' },
  { k: 'p', src: 'p-home', t: 'Home, on a phone', d: 'The same page at phone width.' },
  { k: 'd', src: 'g-steps', t: 'How a repair works', d: 'Three steps, spelled out on the home page.' },
  { k: 'd', src: 'g-book', t: 'Booking', d: 'Pick a day, then a time, then leave your details.' },
  { k: 'p', src: 'p-johns', t: 'A city page, on a phone', d: 'Written for people searching from Johns Creek.' },
  { k: 'd', src: 'g-johns', t: 'Johns Creek', d: 'One of six city pages built for local search.' },
  { k: 'd', src: 'g-contact', t: 'Contact', d: 'The form saves to a database and emails the shop either way.' },
  { k: 'p', src: 'p-steps', t: 'Three steps, on a phone', d: 'Long sections stay readable on a small screen.' },
  { k: 'd', src: 'g-cards', t: 'Service detail', d: 'Each service gets its own card and a way to act on it.' },
  { k: 'd', src: 'g-blog', t: 'Blog', d: 'Articles that answer what customers ask.' },
  { k: 'd', src: 'g-careers', t: 'Careers', d: 'A hiring page with its own application form.' },
]

export function Gallery() {
  const strip = useRef<HTMLDivElement>(null!)
  const drag = useRef({ on: false, x: 0, left: 0, moved: false })
  const go = (dir: number) => strip.current.scrollBy({ left: dir * strip.current.clientWidth * 0.7, behavior: 'smooth' })
  const down = (e: React.PointerEvent) => { if (e.pointerType !== 'mouse') return; drag.current = { on: true, x: e.clientX, left: strip.current.scrollLeft, moved: false }; strip.current.classList.add('is-drag') }
  const move = (e: React.PointerEvent) => { const d = drag.current; if (!d.on) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 4) d.moved = true; strip.current.scrollLeft = d.left - dx }
  const up = () => { drag.current.on = false; strip.current.classList.remove('is-drag') }
  return (
    <div className="gal fade">
      <div className="gal__head">
        <div>
          <h3 className="gal__t">Inside the site</h3>
          <p className="gal__sub">{SHOTS.length} screens, captured from the live site this month.</p>
        </div>
        <div className="gal__nav">
          <button onClick={() => go(-1)} aria-label="Earlier screens" data-cursor="Back">←</button>
          <button onClick={() => go(1)} aria-label="More screens" data-cursor="Next">→</button>
        </div>
      </div>
      <div className="gal__strip" ref={strip} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} onPointerCancel={up} tabIndex={0} role="group" aria-label="Screens from the Taylor's Collision site">
        {SHOTS.map((s, i) => (
          <figure className={`gal__it gal__it--${s.k}`} key={s.src}>
            <div className="gal__frame">
              {s.k === 'd'
                ? <img src={`/work/${s.src}-640.webp`} srcSet={`/work/${s.src}-640.webp 640w, /work/${s.src}-1280.webp 1280w`} sizes="(max-width: 760px) 78vw, 560px" alt={`Taylor's Collision site: ${s.t}. ${s.d}`} width={1280} height={800} loading="lazy" decoding="async" draggable={false} />
                : <img src={`/work/${s.src}-520.webp`} alt={`Taylor's Collision site: ${s.t}. ${s.d}`} width={520} height={1125} loading="lazy" decoding="async" draggable={false} />}
            </div>
            <figcaption><i>{String(i + 1).padStart(2, '0')}</i><span><b>{s.t}</b>{s.d}</span></figcaption>
          </figure>
        ))}
      </div>
    </div>
  )
}
