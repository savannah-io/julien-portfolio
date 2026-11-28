import { useEffect, useRef } from 'react'
import { live, useStore } from '../store'

// A tag pinned to the head so nobody has to guess whose it is.
export function HeadTag() {
  const box = useRef<HTMLDivElement>(null!)
  const line = useRef<SVGLineElement>(null!)
  const pts = useRef<HTMLSpanElement>(null!)
  const webgl = useStore((s) => s.webgl)
  const mobile = useStore((s) => s.mobile)

  useEffect(() => {
    if (!webgl) return
    let raf = 0, shown = -1
    const tick = () => {
      raf = requestAnimationFrame(tick)
      const el = box.current, ln = line.current
      if (!el || !ln) return
      const k = live.stage === 0 ? Math.max(0, Math.min(1, (live.head - 0.35) / 0.65)) : 0
      el.style.opacity = String(k)
      ln.style.opacity = String(k)
      if (k === 0) return
      const R = live.headR, hx = live.headX, hy = live.headY
      // desktop: up and to the left, beside the beanie, clear of the headline. phone: bottom left, beside the chin
      const x = mobile ? 16 : Math.max(24, hx - R - 220)
      const y = mobile ? hy + R * 0.98 : hy - R * 0.66
      el.style.transform = `translate(${x}px, ${y}px)`
      const ex = mobile ? hx - R * 0.32 : hx - R * 0.8
      const ey = mobile ? hy + R * 0.9 : hy - R * 0.5
      ln.setAttribute('x1', String(mobile ? x + 96 : x + 176)); ln.setAttribute('y1', String(y + 7))
      ln.setAttribute('x2', String(ex)); ln.setAttribute('y2', String(ey))
      if (live.count !== shown && pts.current) { shown = live.count; pts.current.textContent = `${live.count.toLocaleString()} points` }
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [webgl, mobile])

  if (!webgl) return null
  return (
    <div className="tagwrap" aria-hidden="true">
      <svg className="tag__svg"><line ref={line} /></svg>
      <div className="htag" ref={box}>
        <b><i />That's me.</b>
        <span>3D scan of my head</span>
        {!mobile && <span><span ref={pts} /> · follows your cursor</span>}
      </div>
    </div>
  )
}
