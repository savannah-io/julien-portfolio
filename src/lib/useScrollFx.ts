import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { live, snap, snapY, useStore } from '../store'

gsap.registerPlugin(ScrollTrigger)

export let lenis: Lenis | null = null

export function useScrollFx() {
  const ready = useStore((s) => s.ready)
  const reduced = useStore((s) => s.reduced)

  useEffect(() => {
    // every visit starts at the hero: the intro and the scroll cue assume the page is at the top
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    if (!snap) window.scrollTo(0, 0)
    if (!reduced) {
      lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.95 })
      if (!snap) lenis.stop() // held until the preloader lets go; snapshots scroll freely
      lenis.on('scroll', ScrollTrigger.update)
      const tick = (t: number) => lenis?.raf(t * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
      return () => { gsap.ticker.remove(tick); lenis?.destroy(); lenis = null }
    }
  }, [reduced])

  useEffect(() => {
    if (!ready) return
    const ctx = gsap.context(() => {
      // morph = sum of each shape section's approach progress (sections are sequential)
      const secs = Array.from(document.querySelectorAll<HTMLElement>('[data-shape]'))
      const progress = new Array(secs.length).fill(0)
      secs.forEach((el, i) => {
        ScrollTrigger.create({
          trigger: el, start: 'top 80%', end: 'top 20%', scrub: true,
          onUpdate: (self) => { progress[i] = self.progress; live.morph = progress.reduce((a, b) => a + b, 0) },
        })
      })
      // nav highlight
      document.querySelectorAll<HTMLElement>('section[id]').forEach((el) => {
        const link = document.querySelector<HTMLAnchorElement>(`.nav__links a[href="#${el.id}"]`)
        if (!link) return
        ScrollTrigger.create({ trigger: el, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => link.classList.toggle('is-on', s.isActive) })
      })
      // chapter grounds: the WebGL clear colour follows the section under the middle of the screen
      const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]
      document.querySelectorAll<HTMLElement>('[data-bg]').forEach((el) => {
        const c = hex(el.dataset.bg!)
        ScrollTrigger.create({ trigger: el, start: 'top 55%', end: 'bottom 55%', onToggle: (t) => { if (t.isActive) { live.bg = c; document.body.style.backgroundColor = el.dataset.bg!; document.documentElement.style.setProperty('--nav', c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11 < 0.5 ? '#ffffff' : '#101820'); document.documentElement.style.setProperty('--navbg', el.dataset.bg! + 'd9') } } })
      })
      // story: the head turns one full revolution while three lines take turns
      const lines = Array.from(document.querySelectorAll<HTMLElement>('.story__line'))
      const ticks = Array.from(document.querySelectorAll<HTMLElement>('.story__ticks i'))
      const story = document.querySelector<HTMLElement>('.story')
      if (story) ScrollTrigger.create({
        trigger: story, start: 'top top', end: 'bottom bottom', scrub: true,
        onUpdate: (self) => {
          const p = self.progress
          live.turn = p
          lines.forEach((el, i) => {
            const c = (i + 0.5) / lines.length
            let a = 1 - Math.abs(p - c) * lines.length * 1.9
            if (i === lines.length - 1) a = Math.min(1, (p - (i / lines.length)) * lines.length * 2.2)
            if (i === 0) a = Math.min(1, 1 - (p - c) * lines.length * 1.9)
            a = Math.max(0, Math.min(1, a))
            el.style.opacity = String(a)
            el.style.transform = `translateY(${(1 - a) * 28}px)`
            ticks[i]?.classList.toggle('is-on', p >= i / lines.length)
          })
        },
      })
      // the cloud leaves for the process chapter and returns for contact
      let hideIn = 0, hideOut = 0, bIn = 0, bOut = 0
      // the cloud leaves for the two text-and-screenshot chapters: the build (until experience) and the process (until contact)
      const setHide = () => { live.hide = Math.max(hideIn * (1 - hideOut), bIn * (1 - bOut)) }
      const bldEl = document.querySelector<HTMLElement>('.bld'), xpEl = document.querySelector<HTMLElement>('#experience')
      if (bldEl) ScrollTrigger.create({ trigger: bldEl, start: 'top 85%', end: 'top 35%', scrub: true, onUpdate: (t) => { bIn = t.progress; setHide() } })
      if (xpEl) ScrollTrigger.create({ trigger: xpEl, start: 'top 95%', end: 'top 45%', scrub: true, onUpdate: (t) => { bOut = t.progress; setHide() } })
      const procEl = document.querySelector<HTMLElement>('.proc'), ctcEl = document.querySelector<HTMLElement>('#contact')
      if (procEl) ScrollTrigger.create({ trigger: procEl, start: 'top 85%', end: 'top 35%', scrub: true, onUpdate: (t) => { hideIn = t.progress; setHide() } })
      if (ctcEl) ScrollTrigger.create({ trigger: ctcEl, start: 'top 95%', end: 'top 45%', scrub: true, onUpdate: (t) => { hideOut = t.progress; setHide() } })
      // process: a horizontal strip that scrolls sideways while pinned (desktop only)
      const proc = document.querySelector<HTMLElement>('.proc')
      const track = document.querySelector<HTMLElement>('.proc__track')
      const stripBar = document.querySelector<HTMLElement>('.proc__bar i')
      if (proc && track && window.innerWidth > 760) {
        // driven by hand (not a tween): the distance is re-measured on every refresh and the transform set per scroll tick
        let dist = 0
        const measure = () => { dist = Math.max(0, track.scrollWidth - window.innerWidth) }
        measure()
        ScrollTrigger.create({
          trigger: proc, start: 'top top', end: 'bottom bottom', scrub: true, onRefresh: measure,
          onUpdate: (s) => { track.style.transform = `translate3d(${-dist * s.progress}px,0,0)`; if (stripBar) stripBar.style.transform = `scaleX(${s.progress})` },
        })
      }
      // progress bar
      gsap.to('.nav__prog', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.3, onUpdate: (s) => { live.scroll = s.progress } } })
      // reveals
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: 0.15, rootMargin: '0px 0px -8% 0px' })
      document.querySelectorAll('.rv, .fade').forEach((el) => io.observe(el))
      if (snap) document.querySelectorAll('.rv, .fade').forEach((el) => el.classList.add('in'))
    })
    if (snap) {
      document.documentElement.classList.add('snap')
      {
        // headless snapshots: chromium paints from the document top whatever the scroll, so shift the content instead
        const vh = window.innerHeight
        const main = document.querySelector<HTMLElement>('main')!
        if (snapY) main.style.transform = `translateY(${-snapY}px)`
        const secs = Array.from(document.querySelectorAll<HTMLElement>('[data-shape]'))
        live.morph = secs.reduce((acc, el) => acc + Math.min(1, Math.max(0, (snapY + 0.8 * vh - el.offsetTop) / (0.6 * vh))), 0)
        document.querySelectorAll<HTMLElement>('.story__line').forEach((el, i) => { el.style.opacity = i === 0 ? '1' : '0' })
        const pe = document.querySelector<HTMLElement>('.proc'), ce = document.querySelector<HTMLElement>('#contact')
        if (pe && ce) {
          const a = Math.min(1, Math.max(0, (snapY + 0.85 * vh - pe.offsetTop) / (0.5 * vh)))
          const b = Math.min(1, Math.max(0, (snapY + 0.95 * vh - ce.offsetTop) / (0.5 * vh)))
          live.hide = a * (1 - b)
          const be = document.querySelector<HTMLElement>('.bld'), xe = document.querySelector<HTMLElement>('#experience')
          if (be && xe) {
            const ba = Math.min(1, Math.max(0, (snapY + 0.85 * vh - be.offsetTop) / (0.5 * vh)))
            const bb = Math.min(1, Math.max(0, (snapY + 0.95 * vh - xe.offsetTop) / (0.5 * vh)))
            live.hide = Math.max(live.hide, ba * (1 - bb))
          }
          const track = document.querySelector<HTMLElement>('.proc__track')
          if (track && window.innerWidth > 760) {
            const p = Math.min(1, Math.max(0, (snapY - pe.offsetTop) / (pe.offsetHeight - vh)))
            track.style.transform = `translate3d(${-(track.scrollWidth - window.innerWidth) * p}px,0,0)`
          }
        }
      }
    }
    const refresh = () => ScrollTrigger.refresh()
    const t = setTimeout(refresh, 300)
    document.fonts?.ready.then(refresh)
    window.addEventListener('load', refresh)
    return () => { ctx.revert(); clearTimeout(t); window.removeEventListener('load', refresh) }
  }, [ready])
}

export function scrollTo(target: string) {
  const el = document.querySelector(target)
  if (!el) return
  if (lenis) lenis.scrollTo(el as HTMLElement, { offset: 0, duration: 1.6 })
  else el.scrollIntoView({ behavior: 'smooth' })
}
