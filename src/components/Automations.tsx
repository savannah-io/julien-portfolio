import { useEffect, useMemo, useRef, useState } from 'react'
import { Reveal } from './Reveal'
import MANIFEST from '../workflows.json'

// Real n8n workflows, drawn from their own export files: every node and every connection is read from the JSON
// a visitor can download and import. Dots run along the wires; hovering a node lights everything wired to it.
type Entry = { slug: string; title: string; cat: string; summary: string; trigger: string; nodes: number; how: string[] }
type N8nNode = { name: string; type: string; position: [number, number]; disabled?: boolean; notes?: string }
type N8n = { nodes: N8nNode[]; connections: Record<string, { main?: { node: string }[][] }> }

const FEATURED: { slug: string; tab: string; wow: string; steps: string[] }[] = [
  { slug: 'local-business-finder', tab: 'Find leads', wow: 'Type a business type and a city. It pulls the mapped businesses of that type, skips the ones already in the CRM and adds the rest.', steps: ['Geocode the city', 'Pull every mapped business of that type', 'Skip what the CRM has, add the rest'] },
  { slug: 'inbound-lead-qualifier', tab: 'Qualify in seconds', wow: 'A form comes in. Before the visitor closes the tab it is scored 0–100, saved, and answered. Hot ones page me.', steps: ['Validate, drop the bots, reply instantly', 'AI scores it against the ideal client', 'Save, send a personal reply, alert if hot'] },
  { slug: 'cold-email-personalizer', tab: 'Write the email', wow: 'It reads each lead’s website and writes a first email that mentions something true about them. Nothing sends until I approve.', steps: ['Pick fresh leads with an email', 'Read their site, draft in my voice', 'Queue it with signed Approve / Reject links'] },
  { slug: 'content-repurposer', tab: 'One post, three networks', wow: 'One blog URL in. A LinkedIn post, an X post under 280 characters and a Facebook post out, scheduled across the week.', steps: ['Read the URL or the pasted text', 'One native post per network', 'Schedule across the week, wait for approval'] },
  { slug: 'meeting-prep-brief', tab: 'Before every call', wow: 'A call gets booked. Before I open the invite, a one-page brief is in my inbox: who they are, what they need, what to ask.', steps: ['Booking webhook, key checked', 'Read their site, write the brief', 'Save the lead, email me the brief'] },
  { slug: 'weekly-growth-digest', tab: 'Monday report', wow: 'Every Monday at 8: leads, emails, replies, meetings, clients, posts. This week against last. Numbers from code, words from AI.', steps: ['Read all six tables', 'Compute this week vs last in code', 'AI writes the read, the email goes out'] },
]

// one line each, in place of the README paragraphs
const LINE: Record<string, string> = {
  'local-business-finder': 'Business type and a city in, a prospect list out. Free.',
  'website-contact-enricher': 'Finds the email, phone and two outreach hooks for each lead.',
  'intent-signal-finder': 'Spots people online asking for what you sell.',
  'inbound-lead-qualifier': 'Scores and answers every form submission in seconds.',
  'lead-magnet-delivery': 'Sends the guide, saves the lead, starts the follow-up.',
  'cold-email-personalizer': 'Reads their site, writes a real first email.',
  'sequence-sender': 'Sends under a daily cap, follows up, stops the moment they reply.',
  'reply-classifier': 'Reads every reply, updates the CRM, suggests the answer.',
  'unsubscribe': 'One click and they never hear from you again.',
  'content-idea-generator': 'Ten content ideas every Monday, pulled from real news.',
  'content-repurposer': 'One post in. LinkedIn, X and Facebook out.',
  'post-scheduler-publisher': 'Publishes every approved post on schedule.',
  'brand-mention-monitor': 'Watches for your name, flags the bad ones first.',
  'competitor-watch': 'Reads competitor blogs, briefs you on their moves.',
  'client-onboarding': 'Welcome email, kickoff list, check-ins on day 3, 14 and 30.',
  'meeting-prep-brief': 'A call books. A one-page brief lands in your inbox.',
  'proposal-generator': 'Call notes in, proposal draft out.',
  'lead-reactivation': 'Wakes up leads that went quiet, with a new angle.',
  'review-request-router': 'Asks for the review. Everyone gets the same public link.',
  'weekly-growth-digest': 'Monday email: this week against last, every number.',
}

const DOES = ['It finds the leads.', 'It writes the first email.', 'It answers the form in seconds.', 'It turns one post into three.', 'It preps every call.', 'It reports every Monday.']

const NW = 184, NH = 50

function family(n: N8nNode) {
  const t = n.type.split('.').pop() || ''
  const name = n.name.toLowerCase()
  if (/trigger|webhook$|emailreadimap|formtrigger/i.test(t) && !/respond/i.test(t)) return 'trigger'
  if (t === 'executeWorkflow') return /score|write|classify|summar|draft|llm|ai\b|generate|sentiment|brief/.test(name) ? 'ai' : /notify|alert/.test(name) ? 'notify' : /email|send|publish/.test(name) ? 'email' : 'shared'
  if (/dataTable|postgres|supabase|sheets/i.test(t)) return 'data'
  if (/^if$|switch|limit|filter|merge/i.test(t)) return 'logic'
  if (/respondToWebhook/i.test(t)) return 'respond'
  if (/httpRequest|rssFeedRead/i.test(t)) return 'http'
  if (/crypto/i.test(t)) return 'sign'
  return 'code'
}
const LABEL: Record<string, string> = {
  trigger: 'Trigger: this is where it starts', ai: 'AI step', notify: 'Alert to me', email: 'Sends email or posts', shared: 'Shared sub-workflow', data: 'Database table',
  logic: 'Branch', respond: 'Replies to the caller', http: 'Calls an outside API', sign: 'Signed link', code: 'Code',
}

function Diagram({ slug }: { slug: string }) {
  const [wf, setWf] = useState<N8n | null>(null)
  const [hover, setHover] = useState<string | null>(null)
  const [cw, setCw] = useState(900)
  const box = useRef<HTMLDivElement>(null!)
  useEffect(() => {
    let on = true
    setWf(null); setHover(null)
    fetch(`/workflows/${slug}.json`).then((r) => r.json()).then((j) => on && setWf(j)).catch(() => on && setWf(null))
    return () => { on = false }
  }, [slug])
  useEffect(() => {
    const el = box.current
    const ro = new ResizeObserver(() => setCw(el.clientWidth))
    ro.observe(el); setCw(el.clientWidth)
    return () => ro.disconnect()
  }, [])

  // our own layout: n8n files lay nodes out in one long line, so we rank each node by its distance from the trigger,
  // stack same-rank nodes in a column, and wrap the columns into rows that fit the panel
  const lay = useMemo(() => {
    if (!wf) return null
    const ns = wf.nodes.filter((n) => n.position && !n.disabled)
    const byName = new Map(ns.map((n) => [n.name, n]))
    const out = new Map<string, string[]>()
    const indeg = new Map<string, number>(ns.map((n) => [n.name, 0]))
    for (const [from, outs] of Object.entries(wf.connections || {})) {
      if (!byName.has(from)) continue
      for (const br of outs.main || []) for (const c of br || []) {
        if (!byName.has(c.node)) continue
        out.set(from, [...(out.get(from) || []), c.node]); indeg.set(c.node, (indeg.get(c.node) || 0) + 1)
      }
    }
    const rank = new Map<string, number>(ns.map((n) => [n.name, 0]))
    const q = ns.filter((n) => !indeg.get(n.name)).map((n) => n.name)
    const left = new Map(indeg)
    while (q.length) {
      const u = q.shift()!
      for (const v of out.get(u) || []) {
        rank.set(v, Math.max(rank.get(v) || 0, (rank.get(u) || 0) + 1))
        left.set(v, (left.get(v) || 0) - 1)
        if (!left.get(v)) q.push(v)
      }
    }
    const cols = new Map<number, N8nNode[]>()
    for (const n of ns) { const r = rank.get(n.name) || 0; cols.set(r, [...(cols.get(r) || []), n]) }
    const nCols = Math.max(...cols.keys()) + 1
    const colW = NW + 64, gapY = 16, rowGap = 64
    // one row, left to right, like n8n's own canvas: wrapping made the wires loop back across the grid
    const perRow = nCols
    const at = new Map<string, { x: number; y: number; row: number; rank: number }>()
    let rowTop = 24, rowH = 0, row = 0
    for (let c = 0; c < nCols; c++) {
      const cc = c % perRow
      if (c > 0 && cc === 0) { rowTop += rowH + rowGap; rowH = 0; row++ }
      const stack = (cols.get(c) || []).sort((p, q2) => p.position[1] - q2.position[1])
      stack.forEach((n, k) => at.set(n.name, { x: 24 + cc * colW, y: rowTop + k * (NH + gapY), row, rank: c }))
      rowH = Math.max(rowH, stack.length * (NH + gapY) - gapY)
    }
    const W = 24 + perRow * colW - 64 + 24, H = rowTop + rowH + 24
    const edges: { d: string; k: string; a: string; b: string }[] = []
    for (const [from, outs] of Object.entries(wf.connections || {})) {
      const a = at.get(from); if (!a) continue
      ;(outs.main || []).forEach((branch, bi) => (branch || []).forEach((c, ci) => {
        const b = at.get(c.node); if (!b) return
        const k = `${from}-${bi}-${ci}`
        if (a.row === b.row) {
          const x1 = a.x + NW, y1 = a.y + NH / 2, x2 = b.x, y2 = b.y + NH / 2
          const dx = Math.max(30, Math.abs(x2 - x1) * 0.45)
          edges.push({ d: `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`, k, a: from, b: c.node })
        } else {
          const x1 = a.x + NW / 2, y1 = a.y + NH, x2 = b.x + NW / 2, y2 = b.y
          const dy = Math.max(34, Math.abs(y2 - y1) * 0.5)
          edges.push({ d: `M${x1},${y1} C${x1},${y1 + dy} ${x2},${y2 - dy} ${x2},${y2}`, k, a: from, b: c.node })
        }
      }))
    }
    const s = Math.max(cw < 700 ? 0.62 : 0.84, Math.min(1, (cw - 2) / W))
    const steps = Array.from({ length: nCols }, (_, c) => (cols.get(c) || []).sort((p, q2) => p.position[1] - q2.position[1]))
    return { ns, at, edges, W, H, s, pans: W * s > cw + 2, steps }
  }, [wf, cw])

  const hot = hover ? lay?.edges.filter((e) => e.a === hover || e.b === hover) : []
  const hotNodes = new Set(hover ? [hover, ...(hot || []).flatMap((e) => [e.a, e.b])] : [])
  const hn = hover && lay ? lay.ns.find((n) => n.name === hover) : null
  // drag the strip sideways with a mouse or a finger; a drag of more than a few pixels is not a click on a node
  const drag = useRef({ on: false, x: 0, left: 0, moved: false })
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => { const el = e.currentTarget; drag.current = { on: true, x: e.clientX, left: el.scrollLeft, moved: false }; el.setPointerCapture(e.pointerId) }
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => { const d = drag.current; if (!d.on) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 4) d.moved = true; e.currentTarget.scrollLeft = d.left - dx }
  const onUp = (e: React.PointerEvent<HTMLDivElement>) => { drag.current.on = false; try { e.currentTarget.releasePointerCapture(e.pointerId) } catch {} }
  // a strip wider than the panel drifts slowly to the right on its own, until the visitor touches it
  const strip = useRef<HTMLDivElement>(null)
  const touched = useRef(false)
  useEffect(() => {
    const el = strip.current
    touched.current = false
    if (!el || !lay?.pans || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.scrollLeft = 0
    let raf = 0, last = 0
    const tick = (t: number) => {
      if (touched.current) return
      const dt = last ? Math.min(50, t - last) : 16; last = t
      el.scrollLeft += dt * 0.028
      if (el.scrollLeft + el.clientWidth < el.scrollWidth - 1) raf = requestAnimationFrame(tick)
    }
    const start = window.setTimeout(() => { raf = requestAnimationFrame(tick) }, 1200)
    return () => { window.clearTimeout(start); cancelAnimationFrame(raf) }
  }, [lay])

  return (
    <div className="wfv" ref={box}>
      {!lay ? <div className="wfv__load mono">Loading…</div> : cw < 700 ? (
        <>
          <ol className="wfm" aria-label={`${slug} workflow, step by step`}>
            {lay.steps.map((st, i) => (
              <li className="wfm__row" key={i}>
                <span className="wfm__n mono">{String(i + 1).padStart(2, '0')}</span>
                <div className="wfm__cells">
                  {st.map((n) => { const f = family(n); return (
                    <button key={n.name} className={`wfm__cell wfm__cell--${f} ${hover === n.name ? 'is-on' : ''}`} onClick={() => setHover(hover === n.name ? null : n.name)}>
                      {n.name}{f === 'ai' && <i>AI</i>}
                    </button>
                  ) })}
                </div>
              </li>
            ))}
          </ol>
          <p className="wfv__cap">
            {hn ? <><b>{hn.name}</b><span>{LABEL[family(hn)]}{hn.notes ? ` · ${hn.notes}` : ''}</span></> : <><b>{lay.ns.length} nodes, {lay.steps.length} steps.</b><span>Tap a step to see what it is.</span></>}
          </p>
        </>
      ) : (
        <>
          <div className={`wfv__scroll ${lay.pans ? "is-pans" : ""}`} data-lenis-prevent ref={strip} onPointerEnter={() => { touched.current = true }} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
            <svg key={slug} className="wfv__svg" viewBox={`0 0 ${lay.W} ${lay.H}`} width={lay.W * lay.s} height={lay.H * lay.s} role="img" aria-label={`${slug} workflow diagram`}>
              <defs>
                {lay.edges.map((e, i) => <path key={e.k} id={`${slug}-e${i}`} d={e.d} fill="none" />)}
              </defs>
              {lay.edges.map((e, i) => <use key={e.k} href={`#${slug}-e${i}`} className={`wfv__edge ${hover ? (e.a === hover || e.b === hover ? 'is-hot' : 'is-dim') : ''}`} />)}
              {lay.edges.map((e, i) => [0, 1, 2].map((k) => (
                <circle key={`${e.k}-${k}`} r={hover && (e.a === hover || e.b === hover) ? 4 : 2.8} className={`wfv__dot ${hover && !(e.a === hover || e.b === hover) ? 'is-dim' : ''}`}>
                  <animateMotion dur="2.6s" begin={`${-k * 0.87}s`} repeatCount="indefinite"><mpath href={`#${slug}-e${i}`} /></animateMotion>
                </circle>
              )))}
              {lay.ns.map((n) => {
                const p = lay.at.get(n.name)!, f = family(n)
                const state = hover ? (hotNodes.has(n.name) ? 'is-hot' : 'is-dim') : ''
                return (
                  <g key={n.name} className={`wfv__n wfv__n--${f} ${state} ${hover === n.name ? 'is-on' : ''}`} style={{ animationDelay: `${p.rank * 70}ms` }} transform={`translate(${p.x},${p.y})`} onPointerEnter={() => setHover(n.name)} onPointerLeave={() => setHover(null)} onClick={() => { if (!drag.current.moved) setHover(n.name) }}>
                    {hover === n.name && <rect className="wfv__halo" x="-6" y="-6" width={NW + 12} height={NH + 12} rx="18" />}
                    <rect width={NW} height={NH} rx="14" />
                    <circle cx="21" cy={NH / 2} r="5" className="wfv__pip" />
                    <text x="36" y={NH / 2 + 4.5}>{n.name.length > 21 ? n.name.slice(0, 20) + '…' : n.name}</text>
                    {f === 'ai' && <text x={NW - 11} y={NH / 2 + 4} className="wfv__ai" textAnchor="end">AI</text>}
                  </g>
                )
              })}
            </svg>
          </div>
          <p className="wfv__cap">
            {hn ? <><b>{hn.name}</b><span>{LABEL[family(hn)]}{hn.notes ? ` · ${hn.notes}` : ''}</span></> : <><b>{lay.ns.length} nodes, {lay.edges.length} wires.</b><span>{lay.pans ? 'Drag sideways. ' : ''}{cw < 700 ? 'Tap' : 'Hover'} a node to see what it touches.</span></>}
          </p>
        </>
      )}
    </div>
  )
}

export function Automations() {
  const [cur, setCur] = useState(0)
  const man = MANIFEST as Entry[]
  const [pick, setPick] = useState(man[0].slug)
  const picked = man.find((m) => m.slug === pick)!
  const f = FEATURED[cur]
  const entry = man.find((m) => m.slug === f.slug)!
  return (
    <section className="sec auto" id="automations" data-tone="ink">
      <header className="sec__top">
        <span className="eyebrow"><i>05</i>Automations · a demo you can import</span>
        <h2 className="h2"><Reveal text="Trace a / *live* one." /></h2>
      </header>
      <p className="lead auto__lead fade">This one's a demo, not client work. Twenty n8n workflows that share one set of tables. Outreach and posts wait for approval before anything sends.</p>
      <ul className="auto__does" aria-label="What it does">
        {DOES.map((d, i) => <li className="fade" key={d} style={{ ['--d' as string]: `${120 + i * 90}ms` }}><i>0{i + 1}</i>{d}</li>)}
      </ul>

      <div className="auto__pick mono fade">Pick one, follow the wires, download the file.</div>
      <div className="auto__tabs fade" role="tablist">
        {FEATURED.map((t, i) => (
          <button key={t.slug} role="tab" aria-selected={cur === i} className={`auto__tab ${cur === i ? 'is-on' : ''}`} onClick={() => setCur(i)}>
            <i>{i + 1}</i>{t.tab}
          </button>
        ))}
      </div>
      <div className="auto__panel fade" style={{ ['--d' as string]: '120ms' }}>
        <div className="auto__side" key={f.slug}>
          <h3>{entry.title}</h3>
          <p className="auto__wow">{f.wow}</p>
          <ol className="auto__steps">{f.steps.map((h) => <li key={h}>{h}</li>)}</ol>
          <div className="auto__meta mono">{entry.nodes} nodes · {entry.trigger.split(' - ')[0].split(' (')[0]}</div>
          <div className="btns">
            <a className="btn btn--fill" href={`/workflows/${f.slug}.json`} download={`${f.slug}.json`} data-cursor="Save">Download the workflow</a>
          </div>
          <p className="auto__note">Import: n8n → Workflows → Import from file. Each one also needs the shared Core sub-workflows and Data Tables, which are not in the download.</p>
        </div>
        <Diagram slug={f.slug} />
      </div>

      <div className="auto__all fade">
        <div className="auto__all-head"><span className="sec__num"><b>All {man.length}</b></span><span className="mono">{man.reduce((a, m) => a + m.nodes, 0)} nodes · every file downloads</span></div>
        <div className="auto__dlrow">
          <label className="auto__sel">
            <span className="mono">Workflow</span>
            <select value={pick} onChange={(e) => setPick(e.target.value)} aria-label="Choose a workflow to download">
              {Array.from(new Set(man.map((m) => m.cat))).map((cat) => (
                <optgroup key={cat} label={cat.replace(/^\d+\. /, '')}>
                  {man.filter((m) => m.cat === cat).map((m) => <option key={m.slug} value={m.slug}>{m.title}</option>)}
                </optgroup>
              ))}
            </select>
          </label>
          <a className="btn btn--fill" href={`/workflows/${pick}.json`} download={`${pick}.json`} data-cursor="Save">Download ↓</a>
        </div>
        <p className="auto__dlline"><b>{picked.title}.</b> {LINE[picked.slug] || picked.summary} <span className="mono">{picked.nodes} nodes · {picked.cat.replace(/^\d+\. /, '')}</span></p>
      </div>
    </section>
  )
}
