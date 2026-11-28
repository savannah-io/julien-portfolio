import { useEffect, useState } from 'react'
import { scrollTo } from '../lib/useScrollFx'

const LINKS = [['#work', 'Work'], ['#build', 'Build'], ['#automations', 'Automations'], ['#experience', 'Experience'], ['#stack', 'Stack'], ['#contact', 'Contact']]

export function Nav() {
  const [time, setTime] = useState('')
  useEffect(() => {
    const f = () => setTime(new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' }).format(new Date()))
    f(); const id = setInterval(f, 10000); return () => clearInterval(id)
  }, [])
  const go = (e: React.MouseEvent<HTMLAnchorElement>, h: string) => { e.preventDefault(); scrollTo(h) }
  return (
    <>
      <div className="nav__prog" />
      <header className="nav">
        <a className="nav__brand" href="#top" onClick={(e) => go(e, '#top')}><i />JULIEN McCLANAHAN</a>
        <nav className="nav__links" aria-label="Sections">
          {LINKS.map(([h, l]) => <a key={h} href={h} onClick={(e) => go(e, h)}>{l}</a>)}
        </nav>
        <div className="nav__time">Statesboro, GA <b>{time}</b></div>
      </header>
    </>
  )
}
