import { Component, Suspense, lazy, useCallback, useEffect, useState, type ReactNode } from 'react'
import { Automations } from './components/Automations'
import { ContactBot } from './components/ContactBot'
import { Cursor } from './components/Cursor'
import { CasePage } from './poster/Case'
import { Dust } from './poster/Dust'
import { About, Compare, Contact, Demo, Head3D, Hero, How, Offer, Path, Ticker, Tools, Work } from './poster/Home'
import { MobileBar, Nav, ResumeViewer } from './poster/Parts'
import { usePoster } from './poster/fx'
import { useStore } from './store'

const Scene = lazy(() => import('./three/Scene'))

// if the 3D layer throws, the page carries on without it
class Safe extends Component<{ children: ReactNode }, { dead: boolean }> {
  state = { dead: false }
  static getDerivedStateFromError() { return { dead: true } }
  componentDidCatch() { useStore.getState().setWebgl(false) }
  render() { return this.state.dead ? null : this.props.children }
}

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false }
}
const readRoute = () => (location.hash.startsWith('#/case/') ? location.hash.slice(7) : '')

export default function App() {
  const webgl = useStore((s) => s.webgl)
  const [route, setRoute] = useState(readRoute)
  const [resume, setResume] = useState(false)
  const [glWanted, setGlWanted] = useState(false)
  const gl = useStore((s) => s.gl)
  usePoster(route)

  useEffect(() => {
    document.body.classList.add('is-born')
    useStore.getState().setReady(true)
    if (!hasWebGL()) useStore.getState().setWebgl(false)
    const h = () => setRoute(readRoute())
    window.addEventListener('hashchange', h)
    console.log('%cHi. The source is at github.com/savannah-io/julien-portfolio', 'font:700 14px system-ui;color:#1740ff')
    return () => window.removeEventListener('hashchange', h)
  }, [])
  // the 3D code is fetched the first time its panel comes near, never before
  useEffect(() => { if (gl) setGlWanted(true) }, [gl])
  useEffect(() => { document.documentElement.classList.toggle('gl-on', webgl && glWanted) }, [webgl, glWanted])
  const openResume = useCallback(() => setResume(true), [])
  const closeResume = useCallback(() => setResume(false), [])

  return (
    <>
      <div className="boot" aria-hidden="true"><b>JM</b></div>
      {webgl && glWanted && <Safe><Suspense fallback={null}><Scene /></Suspense></Safe>}
      <Cursor />
      <Nav onResume={openResume} />
      <main>
        <Hero onResume={openResume} />
        <Ticker />
        <Offer />
        <Work />
        <Demo />
        <Compare />
        <Automations />
        <Path />
        <Tools />
        <How />
        <About />
        <Head3D />
        <Contact onResume={openResume} />
      </main>
      <Dust paused={!!route || resume} />
      <MobileBar onResume={openResume} />
      <ContactBot />
      {route && <CasePage slug={route} />}
      <ResumeViewer open={resume} onClose={closeResume} />
    </>
  )
}
