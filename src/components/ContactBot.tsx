import { useEffect, useRef, useState } from 'react'

const EMAIL = 'j.cmcclanahan1@gmail.com'
const PHONE = '+14703503601'
const PHONE_SHOW = '470-350-3601'
// optional: a Web3Forms access key (VITE_W3F_KEY in Cloudflare's build env) delivers messages straight to the inbox.
// Without it the visitor sends through their own mail or SMS app.
const W3F_KEY = (import.meta as any).env?.VITE_W3F_KEY as string | undefined

type Chip = { label: string; act: string; href?: string }
type Msg = { id: number; from: 'bot' | 'me'; text: string; chips?: Chip[] }
type Step = 'home' | 'name' | 'reach' | 'msg'

const HOME: Chip[] = [
  { label: 'Leave a message', act: 'message' },
  { label: 'Email or phone', act: 'contact' },
  { label: 'What does he do?', act: 'skills' },
  { label: 'Availability', act: 'avail' },
]
const AGAIN: Chip[] = [
  { label: 'Leave a message', act: 'message' },
  { label: 'Email or phone', act: 'contact' },
  { label: 'What does he do?', act: 'skills' },
]

let seq = 0
const mk = (from: Msg['from'], text: string, chips?: Chip[]): Msg => ({ id: ++seq, from, text, chips })
const first = (n: string) => n.trim().split(/\s+/)[0]

export function ContactBot() {
  const [open, setOpen] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [typing, setTyping] = useState(false)
  const [step, setStep] = useState<Step>('home')
  const [val, setVal] = useState('')
  const draft = useRef({ name: '', reach: '', msg: '' })
  const list = useRef<HTMLDivElement>(null!)
  const input = useRef<HTMLInputElement>(null!)
  const fab = useRef<HTMLButtonElement>(null!)
  const panel = useRef<HTMLElement>(null!)
  const started = useRef(false)

  // J's lines arrive after a short typing beat
  const say = (text: string, chips?: Chip[], delay = 600) => {
    setTyping(true)
    window.setTimeout(() => { setTyping(false); setMsgs((m) => [...m, mk('bot', text, chips)]) }, delay)
  }
  const me = (text: string) => setMsgs((m) => [...m, mk('me', text)])

  useEffect(() => {
    if (!open || started.current) return
    started.current = true
    say("Hi, I'm J. Leave Julien a message, or pick an option.", HOME, 600)
  }, [open])

  useEffect(() => { if (list.current) list.current.scrollTop = list.current.scrollHeight }, [msgs, typing])
  useEffect(() => { if (open) window.setTimeout(() => input.current?.focus(), 500) }, [open])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const toggle = () => setOpen((o) => !o)

  const mailHref = () => {
    const d = draft.current
    const subject = `Message from ${d.name || 'your site'}`
    const body = `${d.msg}\n\n— ${d.name}${d.reach ? ` · ${d.reach}` : ''}\n(sent from the chat on your portfolio)`
    return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }
  const smsHref = () => {
    const d = draft.current
    return `sms:${PHONE}?&body=${encodeURIComponent(`Hi Julien, ${d.name} here (${d.reach}). ${d.msg}`)}`
  }
  const SEND: () => Chip[] = () => [
    { label: 'Send by email', act: 'link', href: mailHref() },
    { label: 'Send by text', act: 'link', href: smsHref() },
    { label: 'Copy', act: 'copy-msg' },
  ]

  const act = (a: string, c?: Chip) => {
    if (c?.href) return
    switch (a) {
      case 'message':
        me("I'd like to leave a message"); setStep('name')
        say('Sure. Your name?', undefined, 400); break
      case 'contact':
        me('How do I reach him?')
        say(`${EMAIL} · ${PHONE_SHOW}. Text is fastest.`, [
          { label: 'Email', act: 'link', href: `mailto:${EMAIL}` },
          { label: 'Call', act: 'link', href: `tel:${PHONE}` },
          { label: 'Text', act: 'link', href: `sms:${PHONE}` },
          { label: 'Copy email', act: 'copy-email' },
        ]); break
      case 'skills':
        me('What does he do?')
        say('Marketing: content, SEO, social, video, reporting. Three years at an agency, promoted twice. Builds with AI: sites, agentic n8n workflows, ad automations, image and video pipelines, Postgres backends. React, Node, Python, SQL. He built this site.', [
          { label: 'Resume (PDF)', act: 'link', href: '/resume.pdf' },
          { label: 'Leave a message', act: 'message' },
        ]); break
      case 'avail':
        me('Is he available?')
        say('Yes, available now. Remote preferred. Hybrid or on-site near Statesboro or Savannah works. Two weeks or sooner.', [
          { label: 'Leave a message', act: 'message' },
          { label: 'Email or phone', act: 'contact' },
        ]); break
      case 'copy-email':
        navigator.clipboard?.writeText(EMAIL); say('Copied.', AGAIN, 250); break
      case 'copy-msg':
        navigator.clipboard?.writeText(`${draft.current.msg}\n— ${draft.current.name} · ${draft.current.reach}`); say(`Copied. Send it to ${EMAIL} or ${PHONE_SHOW}.`, AGAIN, 250); break
      case 'use-draft':
        me('Keep what I typed'); setStep('home'); say('Choose how to send it.', SEND()); break
    }
  }

  const submit = () => {
    const t = val.trim()
    if (!t || typing) return
    setVal(''); me(t)
    const d = draft.current
    if (step === 'name') {
      d.name = t; setStep('reach')
      say(`Thanks, ${first(t)}. Best email or number for you?`)
    } else if (step === 'reach') {
      d.reach = t; setStep('msg')
      say(d.msg ? 'And the message. Keep what you typed, or write a new one.' : 'And the message?', d.msg ? [{ label: 'Keep what I typed', act: 'use-draft' }] : undefined)
    } else if (step === 'msg') {
      d.msg = t; setStep('home')
      if (W3F_KEY) {
        setTyping(true)
        fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ access_key: W3F_KEY, subject: `Portfolio chat: ${d.name}`, name: d.name, email: /@/.test(d.reach) ? d.reach.trim() : undefined, reach: d.reach, message: d.msg, from_name: 'J (portfolio chat)' }) })
          .then((r) => r.ok ? r.json() : Promise.reject(r))
          .then(() => { setTyping(false); say('Sent. Julien replies same day.', AGAIN, 200) })
          .catch(() => { setTyping(false); say("Couldn't send from here. Pick one:", SEND(), 200) })
      } else say('Got it. Send it however you like. Julien replies same day.', SEND())
    } else {
      const s = t.toLowerCase()
      if (/\b(resume|cv)\b/.test(s)) say('Here it is.', [{ label: 'Resume (PDF)', act: 'link', href: '/resume.pdf' }, { label: 'Leave a message', act: 'message' }])
      else if (/\b(e-?mail|phone|call|text|number|contact|reach)\b/.test(s)) act('contact')
      else if (/\b(available|availability|hire|hiring|start|open to|remote|relocate)\b/.test(s)) act('avail')
      else if (/\b(skills?|experience|stack|do|work|background|developer|marketing|code)\b/.test(s)) act('skills')
      else if (/^(hi|hey|hello|yo|sup|good (morning|afternoon|evening))\b/.test(s) && s.length < 24) say('Hi. How can I help?', HOME)
      else if (/\b(thanks|thank you|cheers)\b/.test(s)) say("You're welcome.", AGAIN)
      else { d.msg = t; setStep('name'); say("Got it. Your name?") }
    }
  }

  const placeholder = step === 'name' ? 'Your name' : step === 'reach' ? 'Email or phone' : step === 'msg' ? 'Your message' : 'Type a message'

  return (
    <div className={`bot ${open ? 'is-open' : ''}`}>
      <div className="bot__scene">
        <section ref={panel} className="bot__panel" role="dialog" aria-label="Message Julien" aria-hidden={!open}>
          <header className="bot__head">
            <span className="bot__av">J</span>
            <div><b>J</b><small>Replies same day</small></div>
            <button className="bot__x" onClick={() => setOpen(false)} aria-label="Close" data-cursor="Close">×</button>
          </header>
          <div className="bot__list" ref={list} data-lenis-prevent>
            {msgs.map((m) => (
              <div key={m.id} className={`bot__msg bot__msg--${m.from}`}>
                <p>{m.text}</p>
                {m.chips && (
                  <div className="bot__chips">
                    {m.chips.map((c) => c.href
                      ? <a key={c.label} className="bot__chip" href={c.href} onClick={() => say('Thanks. He will reply today.', AGAIN, 1000)}>{c.label}</a>
                      : <button key={c.label} className="bot__chip" onClick={() => act(c.act, c)}>{c.label}</button>)}
                  </div>
                )}
              </div>
            ))}
            {typing && <div className="bot__msg bot__msg--bot bot__typing"><i /><i /><i /></div>}
          </div>
          <form className="bot__in" onSubmit={(e) => { e.preventDefault(); submit() }}>
            <input ref={input} value={val} onChange={(e) => setVal(e.target.value)} placeholder={placeholder} aria-label={placeholder} autoComplete={step === 'name' ? 'name' : step === 'reach' ? 'email' : 'off'} />
            <button type="submit" aria-label="Send" disabled={!val.trim()}>↑</button>
          </form>
          <div className="bot__foot">
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <a href={`tel:${PHONE}`}>{PHONE_SHOW}</a>
          </div>
        </section>
      </div>
      <button ref={fab} className="bot__fab" onClick={toggle} aria-expanded={open} aria-label={open ? 'Close chat' : 'Message Julien'} data-cursor={open ? 'Close' : 'Chat'}>
        <svg className="bot__ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3C6.9 3 3 6.5 3 10.8c0 2.3 1.1 4.3 3 5.7L5.2 21l4.4-2.1c.8.2 1.6.3 2.4.3 5.1 0 9-3.5 9-7.8S17.1 3 12 3z" fill="currentColor"/><circle cx="8.5" cy="10.8" r="1.2" fill="#0085ca"/><circle cx="12" cy="10.8" r="1.2" fill="#0085ca"/><circle cx="15.5" cy="10.8" r="1.2" fill="#0085ca"/></svg>
        <span className="bot__fab-x">×</span>
        <span className="bot__fab-lbl">Chat with J</span>
      </button>
    </div>
  )
}
