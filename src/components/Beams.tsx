import { useEffect, useRef } from 'react'
import { live, useStore } from '../store'

// A data link: two lanes of evenly spaced 1px squares crawl from the head to the pointer, and the pointer plots a fading trail.
export function Beams() {
  const ref = useRef<HTMLCanvasElement>(null!)
  const reduced = useStore((s) => s.reduced)
  const mobile = useStore((s) => s.mobile)
  const webgl = useStore((s) => s.webgl)

  useEffect(() => {
    if (reduced || !webgl || mobile) return
    const cv = ref.current
    const ctx = cv.getContext('2d')!
    let raf = 0, w = 0, h = 0
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth; h = window.innerHeight
      cv.width = w * dpr; cv.height = h * dpr
      cv.style.width = `${w}px`; cv.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    type T = { x: number; y: number; born: number }
    const trail: T[] = []
    let lastT = 0, px = -1, py = -1, travelled = 0, phase = 0, link = 0

    const sq = (x: number, y: number, s: number) => ctx.fillRect(x - s / 2, y - s / 2, s, s)

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw)
      const dt = lastT ? Math.min(40, now - lastT) : 16
      lastT = now
      ctx.clearRect(0, 0, w, h)
      const on = live.pointerOn > 0.5
      const mx = ((live.px + 1) / 2) * w, my = ((1 - live.py) / 2) * h
      const k = live.head, cx = live.headX, cy = live.headY, R = live.headR

      // plotted trail: one square every 14px of travel, fading over a second, no drift
      if (on && px >= 0) {
        const dx = mx - px, dy = my - py, sp = Math.hypot(dx, dy)
        travelled += sp
        while (travelled >= 14) {
          travelled -= 14
          const f = 1 - travelled / Math.max(sp, 1e-3)
          trail.push({ x: px + dx * Math.min(1, Math.max(0, f)), y: py + dy * Math.min(1, Math.max(0, f)), born: now })
        }
      }
      px = mx; py = my
      ctx.fillStyle = 'rgba(0, 133, 202, 1)'
      for (let i = trail.length - 1; i >= 0; i--) {
        const u = (now - trail[i].born) / 1100
        if (u > 1) { trail.splice(i, 1); continue }
        ctx.globalAlpha = (1 - u) * 0.45
        sq(trail[i].x, trail[i].y, 1.5)
      }
      if (trail.length > 160) trail.splice(0, trail.length - 160)

      // the link: fades in when the pointer is near the head, squares crawl along it at 26px/s
      const d = Math.hypot(mx - cx, my - cy)
      const want = on && k > 0.5 && R > 0 && d < R + 520 && d > R * 0.6 ? 1 : 0
      link += (want - link) * (1 - Math.exp(-dt / 260))
      if (link > 0.02) {
        phase = (phase + dt * 0.026) % 1000
        const ang = Math.atan2(my - cy, mx - cx)
        const sx = cx + Math.cos(ang) * R * 0.9, sy = cy + Math.sin(ang) * R * 0.9
        const L = Math.hypot(mx - sx, my - sy)
        const ux = (mx - sx) / L, uy = (my - sy) / L
        const nx = -uy, ny = ux
        const al = link * k
        ctx.fillStyle = 'rgba(15, 168, 220, 1)'
        for (const lane of [-3.5, 3.5]) {
          const off = lane > 0 ? 8 : 0
          for (let s = (phase + off) % 16; s < L - 10; s += 16) {
            const t = s / L
            const big = Math.round((s - off) / 16) % 5 === 0
            ctx.globalAlpha = Math.pow(Math.sin(t * Math.PI), 0.6) * (big ? 0.85 : 0.5) * al
            sq(sx + ux * s + nx * lane, sy + uy * s + ny * lane, big ? 2 : 1.2)
          }
        }
        // a small bracket where the link leaves the head
        ctx.globalAlpha = 0.7 * al
        ctx.strokeStyle = 'rgba(15, 168, 220, 1)'; ctx.lineWidth = 1
        ctx.strokeRect(sx - 4.5, sy - 4.5, 9, 9)
        ctx.globalAlpha = 0.35 * al
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(mx, my); ctx.setLineDash([1, 7]); ctx.stroke(); ctx.setLineDash([])
      }
      ctx.globalAlpha = 1
    }
    raf = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize) }
  }, [reduced, mobile, webgl])

  if (reduced || !webgl || mobile) return null
  return <canvas ref={ref} className="beams" aria-hidden="true" />
}
