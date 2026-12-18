import { useEffect, useRef } from 'react'
import { useStore } from '../store'

const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M7 7h10v10" /></svg>
)

// The Taylor's Collision screens as a small 3D stage: three real captures on separate depths that lean toward the pointer.
// One rAF, alive only while the stage is on screen and still settling. Touch and reduced motion get the flat layout.
export function Showcase() {
  const root = useRef<HTMLDivElement>(null)
  const mobile = useStore((s) => s.mobile)
  const reduced = useStore((s) => s.reduced)

  useEffect(() => {
    const el = root.current
    if (!el || mobile || reduced) return
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0, seen = false
    const frame = () => {
      raf = 0
      x += (tx - x) * 0.09
      y += (ty - y) * 0.09
      el.style.setProperty('--px', x.toFixed(4))
      el.style.setProperty('--py', y.toFixed(4))
      if (Math.abs(tx - x) > 0.001 || Math.abs(ty - y) > 0.001) wake()
    }
    const wake = () => { if (!raf && seen) raf = requestAnimationFrame(frame) }
    const move = (e: PointerEvent) => {
      if (!seen) return
      tx = (e.clientX / window.innerWidth) * 2 - 1
      ty = (e.clientY / window.innerHeight) * 2 - 1
      wake()
    }
    const io = new IntersectionObserver((es) => { seen = es[0].isIntersecting; if (seen) wake() })
    io.observe(el)
    window.addEventListener('pointermove', move, { passive: true })
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('pointermove', move) }
  }, [mobile, reduced])

  return (
    <div className="show fade" ref={root} style={{ ['--d' as string]: '150ms' }}>
      <div className="show__stage">
        <a className="show__desk" href="https://www.taylorscollision.com" target="_blank" rel="noopener" data-cursor="Open">
          <div className="bld__bar" aria-hidden="true"><i /><i /><i /><span>www.taylorscollision.com</span></div>
          <img
            src="/work/tc-home-960.webp" srcSet="/work/tc-home-960.webp 960w, /work/tc-home-1920.webp 1920w" sizes="(max-width: 760px) 92vw, 62vw"
            alt="Taylor's Collision home page: Expert Auto Body Repair, a Schedule Estimate button, and a 3D car you can rotate" width={1920} height={1200} loading="lazy" decoding="async" />
          <span className="show__glare" aria-hidden="true" />
        </a>
        <figure className="show__city" aria-hidden="true">
          <img src="/work/tc-city-720.webp" srcSet="/work/tc-city-720.webp 720w, /work/tc-city-1440.webp 1440w" sizes="(max-width: 760px) 60vw, 30vw" alt="" width={1440} height={790} loading="lazy" decoding="async" />
          <figcaption className="mono">One of six city pages</figcaption>
        </figure>
        <figure className="show__phone" aria-hidden="true">
          <img src="/work/tc-booking-390.webp" srcSet="/work/tc-booking-390.webp 390w, /work/tc-booking-780.webp 780w" sizes="240px" alt="" width={780} height={1540} loading="lazy" decoding="async" />
        </figure>
        <span className="show__chip show__chip--a mono" aria-hidden="true">Booking · step 1 of 3</span>
        <span className="show__chip show__chip--b mono" aria-hidden="true">Live on Vercel</span>
      </div>
      <div className="btns bld__ctl">
        <a className="btn btn--fill" href="https://www.taylorscollision.com" target="_blank" rel="noopener" data-cursor="Open">Open the live site <Arrow /></a>
      </div>
    </div>
  )
}
