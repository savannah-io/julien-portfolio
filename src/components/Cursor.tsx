import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { live, useStore } from '../store'

export function Cursor() {
  const mobile = useStore((s) => s.mobile)
  const reduced = useStore((s) => s.reduced)
  const el = useRef<HTMLDivElement>(null)
  const lbl = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (mobile || reduced || !el.current) return
    document.body.classList.add('has-cursor')
    const x = gsap.quickTo(el.current, 'x', { duration: 0.35, ease: 'power3' })
    const y = gsap.quickTo(el.current, 'y', { duration: 0.35, ease: 'power3' })
    let lx = -1, ly = -1
    const read = (at: Element | null) => {
      const t = at?.closest<HTMLElement>('a, button, [data-cursor]')
      const label = t?.dataset.cursor
      el.current?.classList.toggle('is-hover', !!t && !label)
      el.current?.classList.toggle('is-label', !!label)
      if (label && lbl.current) lbl.current.textContent = label
    }
    const move = (e: PointerEvent) => {
      x(e.clientX); y(e.clientY)
      lx = e.clientX; ly = e.clientY
      el.current?.classList.add('is-live')
      live.px = (e.clientX / window.innerWidth) * 2 - 1
      live.py = -(e.clientY / window.innerHeight) * 2 + 1
      live.pointerOn = 1
      read(e.target as Element)
    }
    // the page moves under a still pointer: re-read what is beneath it so a label never sticks
    let tick = 0
    const scrolled = () => { if (tick || lx < 0) return; tick = requestAnimationFrame(() => { tick = 0; read(document.elementFromPoint(lx, ly)) }) }
    window.addEventListener('scroll', scrolled, { passive: true })
    const leave = () => { live.pointerOn = 0 }
    const down = () => el.current!.classList.add('is-down')
    const up = () => el.current!.classList.remove('is-down')
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('mouseleave', leave)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)

    // magnetic buttons
    const mags = Array.from(document.querySelectorAll<HTMLElement>('.btn, .nav__brand'))
    const offs = mags.map((m) => {
      const mx = gsap.quickTo(m, 'x', { duration: 0.5, ease: 'power3' })
      const my = gsap.quickTo(m, 'y', { duration: 0.5, ease: 'power3' })
      const on = (e: MouseEvent) => {
        const r = m.getBoundingClientRect()
        mx((e.clientX - (r.left + r.width / 2)) * 0.28)
        my((e.clientY - (r.top + r.height / 2)) * 0.28)
      }
      const off = () => { mx(0); my(0) }
      m.addEventListener('mousemove', on); m.addEventListener('mouseleave', off)
      return () => { m.removeEventListener('mousemove', on); m.removeEventListener('mouseleave', off) }
    })
    return () => {
      document.body.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      window.removeEventListener('scroll', scrolled); cancelAnimationFrame(tick)
      document.documentElement.removeEventListener('mouseleave', leave)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      offs.forEach((f) => f())
    }
  }, [mobile, reduced])

  if (mobile || reduced) return null
  return (
    <div className="cur" ref={el} aria-hidden="true">
      <div className="cur__dot" />
      <div className="cur__ring"><span className="cur__lbl" ref={lbl} /></div>
    </div>
  )
}
