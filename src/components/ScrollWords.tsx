import { useEffect, useRef } from 'react'

// A paragraph whose words light up one by one as they rise past the lower part of the screen.
// Above the fold on a desktop every word is already lit; on a phone the text reads itself in as you scroll.
export function ScrollWords({ text, className = '' }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null!)
  useEffect(() => {
    const el = ref.current
    const words = Array.from(el.querySelectorAll<HTMLSpanElement>('.sw'))
    let raf = 0
    const update = () => {
      raf = 0
      const line = window.innerHeight * 0.86
      for (const w of words) {
        const r = w.getBoundingClientRect()
        const p = Math.max(0, Math.min(1, (line - r.top) / (r.height * 1.6)))
        w.style.opacity = String(0.14 + 0.86 * p)
        w.style.transform = p < 1 ? `translateY(${((1 - p) * 8).toFixed(1)}px)` : ''
      }
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    const t = window.setTimeout(update, 600) // after fonts and the hero fade have settled
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { cancelAnimationFrame(raf); clearTimeout(t); window.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [text])
  return (
    <p ref={ref} className={`sww ${className}`}>
      {text.split(' ').map((w, i) => <span key={i}><span className="sw">{w}</span>{' '}</span>)}
    </p>
  )
}
