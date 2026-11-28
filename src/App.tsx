import { Suspense, lazy, useEffect } from 'react'
import { Nav } from './components/Nav'
import { Preloader } from './components/Preloader'
import { Cursor } from './components/Cursor'
import { Beams } from './components/Beams'
import { HeadTag } from './components/HeadTag'
import { ScrollCue } from './components/ScrollCue'
import { Automations } from './components/Automations'
import { ContactBot } from './components/ContactBot'
import { Hero, Story, Marquee, Work, Build, Walkthroughs, Experience, Stack, Process, Contact } from './components/Sections'
import { useScrollFx } from './lib/useScrollFx'
import { useStore } from './store'

const Scene = lazy(() => import('./three/Scene'))

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false }
}

export default function App() {
  const webgl = useStore((s) => s.webgl)
  const setWebgl = useStore((s) => s.setWebgl)
  const setReady = useStore((s) => s.setReady)
  useScrollFx()

  useEffect(() => {
    if (!hasWebGL()) { setWebgl(false); document.documentElement.classList.add('nowebgl'); document.body.classList.add('is-born'); setReady(true) }
  }, [setWebgl, setReady])

  return (
    <>
      {webgl && <Suspense fallback={null}><Scene /></Suspense>}
      <div className="bgfx" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <Preloader />
      <Beams />
      <HeadTag />
      <ScrollCue />
      <ContactBot />
      <Cursor />
      <Nav />
      <main>
        <Hero />
        <Story />
        <Marquee />
        <Work />
        <Build />
        <Automations />
        <Walkthroughs />
        <Experience />
        <Stack />
        <Process />
        <Contact />
      </main>
    </>
  )
}
