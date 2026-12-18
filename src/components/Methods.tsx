import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store'

// Three short flows, one per lane. Pills are plain HTML (they wrap on a phone); a canvas on top carries dots that
// run from each step to the next, so the method reads as motion. Hover or tap a step for the one-line detail.
type Flow = { k: string; t: string; steps: [string, string][] }
const FLOWS: Flow[] = [
  { k: 'content', t: 'A piece of content', steps: [
    ['Keyword research', 'Search terms, competitors, what buyers actually ask.'],
    ['Brief', 'Goal, keyword, outline, links to earn, length.'],
    ['Draft', 'Written to the brief, in the client’s voice.'],
    ['On-page SEO', 'Title, headings, internal links, schema, images.'],
    ['Publish', 'Formatted in the CMS, scheduled, cut for social.'],
    ['Monthly report', 'Traffic, leads, what moved, what changes next.'],
  ] },
  { k: 'build', t: 'A site build', steps: [
    ['Spec with the owner', 'Pages, services, what a lead must be able to do.'],
    ['Build with AI', 'Next.js or React, from spec to working pages, with AI in the loop.'],
    ['Forms, booking, SEO', 'Forms that save to a database and still email the shop, signed booking links, schema.'],
    ['Deploy', 'Vercel or Cloudflare, DNS, SSL, compressed images.'],
    ['Measure', 'Analytics, speed, form submissions. Fix what the numbers say.'],
  ] },
  { k: 'auto', t: 'An automation', steps: [
    ['Trigger', 'A schedule, a webhook, or a form submission.'],
    ['Research', 'An n8n agent gathers the sources and the numbers.'],
    ['Write', 'Drafted in the brand voice, checked against the rules.'],
    ['Post', 'Queued for approval, then published to the channel.'],
    ['Report', 'Results logged to a table and emailed.'],
  ] },
]

function Row({ flow }: { flow: Flow }) {
  const wrap = useRef<HTMLDivElement>(null!)
  const cv = useRef<HTMLCanvasElement>(null!)
  const [on, setOn] = useState(0)

  useEffect(() => {
    const el = wrap.current, c = cv.current
    const ctx = c.getContext('2d')!
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const n = flow.steps.length
    // 12 dots per edge, spread along it
    const dots = Array.from({ length: (n - 1) * 12 }, (_, i) => ({ e: Math.floor(i / 12), t: (i % 12) / 12 + Math.random() * 0.05, r: 1.2 + Math.random() * 1.2 }))
    let raf = 0, last = 0, W = 0, H = 0, dpr = 1
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      const r = el.getBoundingClientRect(); W = r.width; H = r.height
      c.width = W * dpr; c.height = H * dpr; c.style.width = `${W}px`; c.style.height = `${H}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    size()
    const ro = new ResizeObserver(size); ro.observe(el)
    const pills = () => Array.from(el.querySelectorAll<HTMLElement>('.mth__pill'))
    // from the right edge of a pill to the left edge of the next; if the next one wrapped to a new row, go down and across
    const edge = (a: DOMRect, b: DOMRect, base: DOMRect) => {
      const sameRow = Math.abs(a.top - b.top) < a.height / 2
      if (sameRow) return [a.right - base.left, a.top + a.height / 2 - base.top, b.left - base.left, b.top + b.height / 2 - base.top]
      return [a.left + a.width / 2 - base.left, a.bottom - base.top, b.left + b.width / 2 - base.left, b.top - base.top]
    }
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw)
      const dt = last ? Math.min(40, now - last) : 16
      last = now
      ctx.clearRect(0, 0, W, H)
      const base = el.getBoundingClientRect()
      const rs = pills().map((p) => p.getBoundingClientRect())
      ctx.fillStyle = '#0085ca'
      for (const d of dots) {
        const [x0, y0, x1, y1] = edge(rs[d.e], rs[d.e + 1], base)
        if (!reduced) { d.t += dt * 0.00032; if (d.t > 1) d.t -= 1 }
        const x = x0 + (x1 - x0) * d.t, y = y0 + (y1 - y0) * d.t
        ctx.globalAlpha = 0.25 + 0.75 * Math.sin(d.t * Math.PI)
        ctx.beginPath(); ctx.arc(x, y, d.r, 0, 6.2832); ctx.fill()
      }
      ctx.globalAlpha = 1
    }
    raf = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(raf); ro.disconnect() }
  }, [flow])

  return (
    <figure className="mth">
      <figcaption className="mth__t"><b>{flow.t}</b><span className="mono">{flow.steps.length} steps · <span className="mth__verb" /> one</span></figcaption>
      <div className="mth__row" ref={wrap}>
        <canvas ref={cv} className="mth__fx" aria-hidden="true" />
        {flow.steps.map(([s], i) => (
          <button key={s} className={`mth__pill ${on === i ? 'is-on' : ''}`} onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)} onClick={() => setOn(i)}>
            <i>{i + 1}</i>{s}
          </button>
        ))}
      </div>
      <p className="mth__d"><b>{flow.steps[on][0]}.</b> {flow.steps[on][1]}</p>
    </figure>
  )
}

export function Methods() {
  const mobile = useStore((s) => s.mobile)
  const [cur, setCur] = useState(0)
  return (
    <div className="mths fade">
      <div className="mths__head">
        <span className="sec__num"><b>How</b> &nbsp;a thing gets made</span>
        <span className="mono">Same loop every month</span>
      </div>
      {mobile ? (
        <>
          <div className="mths__tabs" role="tablist">
            {FLOWS.map((f, i) => <button key={f.k} role="tab" aria-selected={cur === i} className={`auto__tab ${cur === i ? 'is-on' : ''}`} onClick={() => setCur(i)}>{f.t}</button>)}
          </div>
          <Row key={FLOWS[cur].k} flow={FLOWS[cur]} />
        </>
      ) : FLOWS.map((f) => <Row key={f.k} flow={f} />)}
    </div>
  )
}
