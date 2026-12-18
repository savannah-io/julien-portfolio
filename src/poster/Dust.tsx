import { useEffect, useRef } from 'react'
import { useStore } from '../store'

// A thin field of drifting points over the whole page: the same idea as the 3D head, kept light.
// Plain 2D canvas, so it costs nothing like the WebGL scene and runs on every section.
const TONE: Record<string, string> = { light: '23,64,255', blue: '233,255,79', ink: '255,255,255' }

export function Dust({ paused }: { paused: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const reduced = useStore((s) => s.reduced)
  const mobile = useStore((s) => s.mobile)
  useEffect(() => {
    const cv = ref.current
    if (!cv || reduced || paused) return
    const ctx = cv.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0, h = 0
    const size = () => { w = innerWidth; h = innerHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0) }
    size()
    const N = mobile ? 34 : 90
    // z is depth: near points are bigger, brighter, and move more with the scroll
    const pts = Array.from({ length: N }, () => ({ x: Math.random() * w, y: Math.random() * h, z: 0.25 + Math.random() * 0.75, vx: 0, vy: 0, ph: Math.random() * 6.28 }))
    let px = -999, py = -999, lastY = scrollY, raf = 0, t0 = performance.now()
    const move = (e: PointerEvent) => { if (e.pointerType !== 'touch') { px = e.clientX; py = e.clientY } }
    const leave = () => { px = py = -999 }
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.05, (now - t0) / 1000); t0 = now
      const dy = scrollY - lastY; lastY = scrollY
      ctx.clearRect(0, 0, w, h)
      const rgb = TONE[document.documentElement.dataset.tone || 'light'] || TONE.light
      for (const p of pts) {
        // slow rise with a sideways sway, plus a push away from the pointer
        const ddx = p.x - px, ddy = p.y - py, d2 = ddx * ddx + ddy * ddy
        if (d2 < 22500) { const d = Math.sqrt(d2) || 1, f = (1 - d / 150) * 900 * dt; p.vx += (ddx / d) * f; p.vy += (ddy / d) * f }
        p.vx *= 0.92; p.vy *= 0.92
        p.x += (Math.sin(now / 2600 + p.ph) * 9 * p.z + p.vx) * dt * 4
        p.y += (-14 * p.z + p.vy * 4) * dt - dy * p.z * 0.35
        if (p.y < -20) p.y += h + 40; else if (p.y > h + 20) p.y -= h + 40
        if (p.x < -20) p.x += w + 40; else if (p.x > w + 20) p.x -= w + 40
        // fast scrolling stretches each point into a short streak
        const st = Math.max(-40, Math.min(40, dy * p.z * 0.9)), r = 0.8 + p.z * 2
        ctx.fillStyle = `rgba(${rgb},${0.18 + p.z * 0.42})`
        ctx.beginPath()
        if (Math.abs(st) > 2) ctx.roundRect(p.x - r, p.y - r - Math.max(0, -st), r * 2, r * 2 + Math.abs(st), r)
        else ctx.arc(p.x, p.y, r, 0, 6.2832)
        ctx.fill()
      }
    }
    raf = requestAnimationFrame(tick)
    window.addEventListener('resize', size)
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', size); window.removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); ctx.clearRect(0, 0, w, h) }
  }, [reduced, mobile, paused])
  if (reduced) return null
  return <canvas ref={ref} className="dust" aria-hidden="true" />
}
