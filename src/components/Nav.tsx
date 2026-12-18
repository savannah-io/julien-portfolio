import { useEffect, useState } from 'react'
import { scrollTo } from '../lib/useScrollFx'

const LINKS = [['#work', 'What I do'], ['#build', 'Client work'], ['#automations', 'Automations'], ['#experience', 'Experience'], ['#stack', 'Stack'], ['#contact', 'Contact']]
const NUMS: Record<string, string> = { '#work': '02', '#build': '03', '#automations': '04', '#experience': '05', '#stack': '06', '#contact': '08' }

export function Nav() {
  const [time, setTime] = useState('')
  const [cur, setCur] = useState('')
  const [menu, setMenu] = useState(false)
  useEffect(() => {
    const f = () => setTime(new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' }).format(new Date()))
    f(); const id = setInterval(f, 10000); return () => clearInterval(id)
  }, [])
  // the scroll spy marks the active desktop link; on a phone the links are hidden, so mirror that class into the menu button
  useEffect(() => {
    const links = document.querySelector('.nav__links')
    if (!links) return
    const read = () => { const on = links.querySelector<HTMLAnchorElement>('a.is-on'); setCur(on ? on.getAttribute('href') || '' : '') }
    const mo = new MutationObserver(read); mo.observe(links, { attributes: true, subtree: true, attributeFilter: ['class'] }); read()
    return () => mo.disconnect()
  }, [])
  useEffect(() => { document.body.classList.toggle('has-menu', menu) }, [menu])
  const go = (e: React.MouseEvent<HTMLAnchorElement>, h: string) => { e.preventDefault(); setMenu(false); scrollTo(h) }
  const label = LINKS.find(([h]) => h === cur)?.[1]
  return (
    <>
      <div className="nav__prog" />
      <header className="nav">
        <a className="nav__brand" href="#top" onClick={(e) => go(e, '#top')}><i />Julien<span className="nav__last">&nbsp;McClanahan</span></a>
        <nav className="nav__links" aria-label="Sections">
          {LINKS.map(([h, l]) => <a key={h} href={h} onClick={(e) => go(e, h)}>{l}</a>)}
        </nav>
        <div className="nav__time">Statesboro, GA <b>{time}</b></div>
        <div className="nav__cta">
          <a className="nav__btn" href="mailto:j.cmcclanahan1@gmail.com?subject=Hi%20Julien">Email</a>
          <a className="nav__btn nav__btn--fill" href="/resume.pdf" target="_blank" rel="noopener">Resume</a>
        </div>
        <button className="nav__menu" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-controls="chapters" aria-label="Chapters">
          {label ? <><b>{NUMS[cur]}</b> {label}</> : 'Menu'}<i>{menu ? '×' : '☰'}</i>
        </button>
      </header>
      <div className={`sheet ${menu ? 'is-open' : ''}`} id="chapters" aria-hidden={!menu}>
        <div className="sheet__lbl mono">Jump to</div>
        {LINKS.map(([h, l]) => <a key={h} href={h} className={h === cur ? 'is-on' : ''} onClick={(e) => go(e, h)}><b>{NUMS[h]}</b>{l}</a>)}
        <a href="#top" onClick={(e) => go(e, '#top')}><b>00</b>Top</a>
      </div>
    </>
  )
}
