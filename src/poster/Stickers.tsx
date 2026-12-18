import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store'
import { Logo, logoName } from './Parts'

// A wall of tool stickers with real physics: pick one up and throw it. Loads its engine only when scrolled to.
const IDS = ['react', 'nextdotjs', 'typescript', 'supabase', 'n8n', 'threedotjs', 'vercel', 'python', 'postgresql', 'tailwindcss', 'wordpress', 'shopify', 'hubspot', 'googleanalytics', 'canva', 'docker', 'github', 'greensock']
const WORDS = ['SEO', 'Content', 'Social', 'Email', 'Reports']

export function Stickers() {
  const box = useRef<HTMLDivElement>(null)
  const reduced = useStore((s) => s.reduced)
  const [live, setLive] = useState(false)

  useEffect(() => {
    const el = box.current
    if (!el || reduced) return
    let stop = () => {}
    let started = false
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || started) return
      started = true
      import('matter-js').then((M) => {
        const { Engine, Bodies, Composite, Mouse, MouseConstraint, Runner, Events, Body } = M
        const W = el.clientWidth, H = el.clientHeight
        const engine = Engine.create({ gravity: { x: 0, y: 1, scale: 0.0014 } })
        const wall = { isStatic: true, restitution: 0.4 }
        Composite.add(engine.world, [Bodies.rectangle(W / 2, H + 40, W * 2, 80, wall), Bodies.rectangle(-40, H / 2, 80, H * 4, wall), Bodies.rectangle(W + 40, H / 2, 80, H * 4, wall), Bodies.rectangle(W / 2, -600, W * 2, 80, wall)])
        const chips = Array.from(el.querySelectorAll<HTMLElement>('.chip'))
        const bodies = chips.map((c, i) => {
          const w = c.offsetWidth, h = c.offsetHeight
          const b = Bodies.rectangle(60 + Math.random() * (W - 120), -80 - i * 46, w, h, { chamfer: { radius: h / 2 - 1 }, restitution: 0.45, friction: 0.25, frictionAir: 0.012, angle: (Math.random() - 0.5) * 1.2 })
          return { c, b, w, h }
        })
        Composite.add(engine.world, bodies.map((x) => x.b))
        const mouse = Mouse.create(el)
        // the wall must not eat the page scroll: let wheel and vertical touch pass through
        const m = mouse as unknown as { element: HTMLElement; mousewheel: EventListener; touchmove: EventListener; touchstart: EventListener; touchend: EventListener }
        m.element.removeEventListener('wheel', m.mousewheel); m.element.removeEventListener('DOMMouseScroll', m.mousewheel)
        m.element.removeEventListener('touchmove', m.touchmove); m.element.removeEventListener('touchstart', m.touchstart); m.element.removeEventListener('touchend', m.touchend)
        const mc = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.18, damping: 0.1 } })
        Composite.add(engine.world, mc)
        // touch: a finger that lands on a sticker drags it; anywhere else scrolls the page
        const tp = (t: Touch) => { const r = el.getBoundingClientRect(); return { x: t.clientX - r.left, y: t.clientY - r.top } }
        let held = false
        const ts = (e: TouchEvent) => { const p = tp(e.touches[0]); held = M.Query.point(bodies.map((x) => x.b), p).length > 0; if (held) { mouse.position.x = p.x; mouse.position.y = p.y; mouse.mousedownPosition.x = p.x; mouse.mousedownPosition.y = p.y; mouse.button = 0 } }
        const tm = (e: TouchEvent) => { if (!held) return; e.preventDefault(); const p = tp(e.touches[0]); mouse.position.x = p.x; mouse.position.y = p.y }
        const te = () => { held = false; mouse.button = -1 }
        el.addEventListener('touchstart', ts, { passive: true }); el.addEventListener('touchmove', tm, { passive: false }); el.addEventListener('touchend', te)
        Events.on(engine, 'afterUpdate', () => {
          bodies.forEach(({ c, b, w, h }) => {
            if (b.position.y > H + 200 || b.position.x < -200 || b.position.x > W + 200) { Body.setPosition(b, { x: W / 2, y: -60 }); Body.setVelocity(b, { x: 0, y: 0 }) }
            c.style.transform = `translate3d(${b.position.x - w / 2}px,${b.position.y - h / 2}px,0) rotate(${b.angle}rad)`
          })
        })
        const runner = Runner.create()
        Runner.run(runner, engine)
        setLive(true)
        const vis = new IntersectionObserver(([v]) => { runner.enabled = v.isIntersecting })
        vis.observe(el)
        stop = () => { vis.disconnect(); Runner.stop(runner); Engine.clear(engine); el.removeEventListener('touchstart', ts); el.removeEventListener('touchmove', tm); el.removeEventListener('touchend', te) }
      })
    }, { threshold: 0.25 })
    io.observe(el)
    return () => { io.disconnect(); stop() }
  }, [reduced])

  return (
    <div className={`wall ${live ? 'is-live' : ''}`} ref={box} data-cursor="Throw">
      <p className="wall__lbl">Pick one up. Throw it.</p>
      {IDS.map((id, i) => <span className={`chip chip--${i % 4}`} key={id}><Logo id={id} />{logoName(id)}</span>)}
      {WORDS.map((w) => <span className="chip chip--w" key={w}>{w}</span>)}
    </div>
  )
}
