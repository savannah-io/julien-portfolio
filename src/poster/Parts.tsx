import { useEffect, useRef, useState, type ReactNode } from 'react'
import LOGOS from '../logos.json'
import { EMAIL, GITHUB } from './data'
import { blip, go, sound } from './fx'

const L = LOGOS as Record<string, { name: string; d: string }>
export const logoName = (id: string) => L[id]?.name ?? id
export function Logo({ id, className = '' }: { id: string; className?: string }) {
  const l = L[id]
  if (!l) return null
  return <svg className={`logo ${className}`} viewBox="0 0 24 24" role="img" aria-label={l.name}><path d={l.d} fill="currentColor" /></svg>
}

export const Arrow = () => (
  <svg className="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" /></svg>
)

// icons drawn for this site: one weight, one corner style
const ICONS: Record<string, ReactNode> = {
  mail: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M4 8l8 6 8-6" /></>,
  file: <><path d="M7 3h7l5 5v13H7z" /><path d="M14 3v5h5M10 13h6M10 17h6" /></>,
  code: <path d="M9 8l-5 4 5 4M15 8l5 4-5 4" />,
  menu: <path d="M4 8h16M4 16h16" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2.5" /><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  down: <path d="M12 4v15M6 13l6 6 6-6" />,
  pen: <><path d="M4 20l1-5L16 4l4 4L9 19z" /><path d="M14 6l4 4" /></>,
  bolt: <path d="M13 3L5 14h6l-1 7 8-11h-6z" />,
  browser: <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M3 9h18M7 6.6h.01M10 6.6h.01" /></>,
  ear: <><path d="M7 10a5 5 0 0110 0c0 3-3 4-3 7a3 3 0 01-6 1" /><path d="M10 10a2 2 0 014 0" /></>,
  cal: <><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M4 10h16M9 3v4M15 3v4M8.5 14.5l2 2 4-4" /></>,
  chart: <path d="M5 20V11M12 20V5M19 20v-7M3 20h18" />,
  pin: <><path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.800 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></>,
  sound: <><path d="M4 10v4h4l5 4V6L8 10z" /><path d="M16.500 9a4 4 0 010 6" /></>,
  mute: <><path d="M4 10v4h4l5 4V6L8 10z" /><path d="M17 10l4 4M21 10l-4 4" /></>,
  play: <path d="M8 5l11 7-11 7z" />,
  drag: <path d="M8 12H3m0 0l3-3m-3 3l3 3M16 12h5m0 0l-3-3m3 3l-3 3" />,
}
export function Icon({ n, className = '' }: { n: keyof typeof ICONS | string; className?: string }) {
  return <svg className={`ico ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[n]}</svg>
}

// device frames, drawn in CSS so the screens inside stay sharp at any size
export function Laptop({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`lap ${className}`}><div className="lap__screen">{children}</div><div className="lap__base" /></div>
}
export function Phone({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`ph ${className}`}><div className="ph__screen">{children}</div></div>
}

export function Words({ text, className = '', as: Tag = 'span' }: { text: string; className?: string; as?: 'span' | 'h2' | 'h3' | 'p' }) {
  // "*word*" becomes the serif italic accent; " / " is a line break
  let i = 0
  return (
    <Tag className={`rv ${className}`}>
      {text.split(' / ').map((line, li, arr) => (
        <span key={li}>
          {line.split(/(\*[^*]+\*)/).filter(Boolean).flatMap((seg) => {
            const em = seg.startsWith('*')
            return (em ? seg.slice(1, -1) : seg).trim().split(/\s+/).filter(Boolean).flatMap((w) => [
              <span className="w" key={i} style={{ ['--i' as string]: i++ }}><span>{em ? <em>{w}</em> : w}</span></span>, ' ',
            ])
          })}
          {li < arr.length - 1 && <br />}
        </span>
      ))}
    </Tag>
  )
}

const LINKS: [string, string][] = [['#offer', 'What I do'], ['#work', 'Work'], ['#automations', 'Automations'], ['#path', 'Experience'], ['#tools', 'Tools'], ['#about', 'About'], ['#contact', 'Contact']]

export function Nav({ onResume }: { onResume: () => void }) {
  const [menu, setMenu] = useState(false)
  const [snd, setSnd] = useState(false)
  useEffect(() => { document.documentElement.classList.toggle('has-menu', menu) }, [menu])
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false) }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [])
  const jump = (e: React.MouseEvent, h: string) => { e.preventDefault(); setMenu(false); if (location.hash.startsWith('#/')) location.hash = ''; setTimeout(() => go(h), 30) }
  return (
    <>
      <div className="nav__prog" aria-hidden="true" />
      <header className="nav">
        <a className="nav__brand" href="#top" onClick={(e) => jump(e, '#top')} data-cursor="Top"><b>JM</b><span>Julien McClanahan</span></a>
        <nav className="nav__links" aria-label="Sections">{LINKS.map(([h, l]) => <a key={h} href={h} onClick={(e) => jump(e, h)}>{l}</a>)}</nav>
        <div className="nav__end">
          <button className="nav__snd" onClick={() => { sound.on = !snd; setSnd(!snd); blip(880, 0.12) }} aria-pressed={snd} aria-label={snd ? 'Turn sound off' : 'Turn sound on'} data-cursor={snd ? 'Mute' : 'Sound'}><Icon n={snd ? 'sound' : 'mute'} /></button>
          <button className="btn btn--s btn--blue nav__res" onClick={onResume} data-mag>Resume</button>
          <button className="nav__menu" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-controls="menu" aria-label={menu ? 'Close menu' : 'Open menu'}><Icon n={menu ? 'x' : 'menu'} /></button>
        </div>
      </header>
      <div className={`menu ${menu ? 'is-open' : ''}`} id="menu" aria-hidden={!menu}>
        <nav aria-label="Menu">
          {LINKS.map(([h, l], i) => <a key={h} href={h} tabIndex={menu ? 0 : -1} style={{ ['--i' as string]: i }} onClick={(e) => jump(e, h)}><small>0{i + 1}</small>{l}</a>)}
        </nav>
        <div className="menu__foot">
          <a href={`mailto:${EMAIL}`} tabIndex={menu ? 0 : -1}>{EMAIL}</a>
          <a href={GITHUB} target="_blank" rel="noopener" tabIndex={menu ? 0 : -1}>GitHub</a>
        </div>
      </div>
    </>
  )
}

// phones: the three things a recruiter wants are always one thumb away
export function MobileBar({ onResume }: { onResume: () => void }) {
  return (
    <div className="mbar" role="group" aria-label="Quick actions">
      <a href={`mailto:${EMAIL}?subject=Hi%20Julien`}><Icon n="mail" />Email</a>
      <button onClick={onResume}><Icon n="file" />Resume</button>
      <a href={GITHUB} target="_blank" rel="noopener"><Icon n="code" />GitHub</a>
    </div>
  )
}

export function ResumeViewer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', k); box.current?.focus()
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="res" role="dialog" aria-modal="true" aria-label="Resume" onClick={onClose}>
      <div className="res__box" ref={box} tabIndex={-1} onClick={(e) => e.stopPropagation()} data-lenis-prevent>
        <header className="res__bar">
          <b>Resume</b>
          <a className="btn btn--s btn--blue" href="/resume.pdf" download="Julien-McClanahan-Resume.pdf"><Icon n="down" />Download</a>
          <a className="btn btn--s" href="/resume.pdf" target="_blank" rel="noopener">Open in a tab</a>
          <button className="res__x" onClick={onClose} aria-label="Close resume"><Icon n="x" /></button>
        </header>
        <object className="res__doc" data="/resume.pdf#view=FitH" type="application/pdf" aria-label="Resume PDF">
          <p className="res__none">Your browser will not show the PDF here. <a href="/resume.pdf" target="_blank" rel="noopener">Open it in a tab</a>.</p>
        </object>
      </div>
    </div>
  )
}
