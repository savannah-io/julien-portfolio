import { useEffect, useRef, useState } from 'react'
import { scrollTo } from '../lib/useScrollFx'

// A down arrow made of dots that keep flowing downward. The first scroll blows it apart and it never comes back.
export function ScrollCue() {
  const ref = useRef<HTMLCanvasElement>(null!)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    if (gone) return
    const cv = ref.current
    const ctx = cv.getContext('2d')!
    const W = 120, H = 150, dpr = Math.min(window.devicePixelRatio || 1, 2)
    cv.width = W * dpr; cv.height = H * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const cx = W / 2, top = 18, tipY = 122, wing = 32

    type D = { seg: number; t: number; j: number; r: number; vx: number; vy: number; x: number; y: number }
    const dots: D[] = []
    for (let i = 0; i < 230; i++) dots.push({ seg: i < 110 ? 0 : i < 170 ? 1 : 2, t: Math.random(), j: (Math.random() - 0.5) * 7, r: 1.3 + Math.random() * 1.9, vx: 0, vy: 0, x: 0, y: 0 })
    // the shaft runs top → tip; each wing runs from its outer end in to the tip, so every dot moves downward
    const place = (d: D) => {
      if (d.seg === 0) { d.x = cx + d.j; d.y = top + d.t * (tipY - top); return }
      const s = d.seg === 1 ? -1 : 1
      d.x = cx + s * wing * (1 - d.t) + d.j * 0.5
      d.y = tipY - wing * 0.8 * (1 - d.t) + d.j * 0.5
    }
    let raf = 0, last = 0, boom = -1

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw)
      const dt = last ? Math.min(40, now - last) : 16
      last = now
      ctx.clearRect(0, 0, W, H)
      ctx.fillStyle = '#0085ca'
      if (boom < 0) {
        for (const d of dots) {
          d.t += dt * 0.00042 * (d.seg === 0 ? 1 : 1.25)
          if (d.t > 1) d.t -= 1
          place(d)
          const fade = d.seg === 0 ? Math.min(1, d.t * 5) : Math.min(1, (1 - d.t) * 6 + 0.25)
          ctx.globalAlpha = fade * 0.9
          ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.2832); ctx.fill()
        }
      } else {
        const u = (now - boom) / 650
        if (u > 1) { setGone(true); return }
        for (const d of dots) {
          d.x += d.vx * dt; d.y += d.vy * dt; d.vy += dt * 0.0012
          ctx.globalAlpha = (1 - u) * 0.9
          ctx.beginPath(); ctx.arc(d.x, d.y, d.r * (1 + u * 0.8), 0, 6.2832); ctx.fill()
        }
      }
      ctx.globalAlpha = 1
    }
    const explode = () => {
      if (boom >= 0) return
      boom = performance.now()
      for (const d of dots) {
        place(d)
        const ang = Math.atan2(d.y - 78, d.x - cx) + (Math.random() - 0.5) * 0.9
        const sp = 0.18 + Math.random() * 0.4
        d.vx = Math.cos(ang) * sp; d.vy = Math.sin(ang) * sp - 0.12
      }
    }
    // only a scroll the visitor makes after the arrow is on screen counts: a restored scroll position on reload must not pop it
    const armed = () => document.body.classList.contains('is-born')
    const onScroll = () => { if (armed() && window.scrollY > 6) explode() }
    const onWheel = (e: WheelEvent) => { if (armed() && e.deltaY > 0) explode() }
    const onTouch = () => { if (armed()) explode() }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('touchmove', onTouch, { passive: true })
    raf = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); window.removeEventListener('wheel', onWheel); window.removeEventListener('touchmove', onTouch) }
  }, [gone])

  if (gone) return null
  return (
    <button className="cue" onClick={() => scrollTo('#story')} aria-label="Scroll down" data-cursor="Scroll">
      <span className="cue__lbl">Scroll</span>
      <canvas ref={ref} width={120} height={150} aria-hidden="true" />
    </button>
  )
}
