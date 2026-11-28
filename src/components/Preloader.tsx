import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { live, snap, useStore } from '../store'
import { lenis } from '../lib/useScrollFx'

export function Preloader() {
  const ready = useStore((s) => s.ready)
  const reduced = useStore((s) => s.reduced)
  const root = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLElement>(null)
  const [n, setN] = useState(0)
  const [gone, setGone] = useState(snap)

  useEffect(() => {
    if (snap) { lenis?.start(); document.body.classList.add('is-born'); document.querySelectorAll('.hero .rv, .hero .fade').forEach((el) => el.classList.add('in')); return }
    // a fake ramp to 30 while nothing has arrived, then the real download of the head takes over up to 84
    const o = { v: 0 }
    const tl = gsap.timeline()
    tl.to(o, { v: 30, duration: 1.1, ease: 'power2.out' })
    let raf = 0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      const v = Math.max(o.v, 30 + live.progress * 54)
      setN(Math.round(v))
      if (bar.current) bar.current.style.transform = `scaleX(${v / 100})`
    }
    raf = requestAnimationFrame(tick)
    return () => { tl.kill(); cancelAnimationFrame(raf) }
  }, [])

  useEffect(() => {
    if (!ready || snap) return
    // ready: snap to 100 and drop the curtain at once, so the blast hits the moment the page shows
    const o = { v: 84 }
    const tl = gsap.timeline()
    tl.to(o, { v: 100, duration: 0.16, ease: 'power3.out', onUpdate: () => setN(Math.round(o.v)) })
    tl.to(bar.current, { scaleX: 1, duration: 0.16, ease: 'power3.out' }, '<')
    tl.to(root.current, {
      opacity: 0, duration: reduced ? 0 : 0.22, ease: 'power2.out',
      onStart: () => { live.assemble = 1; lenis?.start() }, // the page's text waits for the head: Scene adds body.is-born once it has formed
      onComplete: () => setGone(true),
    }, '+=0.02')
    return () => { tl.kill() }
  }, [ready, reduced])

  if (gone) return null
  return (
    <div className="pre" ref={root} aria-hidden="true">
      <div className="pre__inner">
        <div className="pre__num">{n}<span>%</span></div>
        <div className="pre__bar"><i ref={bar} /></div>
        <div className="pre__lbl">Julien McClanahan · Portfolio</div>
      </div>
    </div>
  )
}
