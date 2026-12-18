import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { live, useStore } from '../store'

gsap.registerPlugin(ScrollTrigger)

export let lenis: Lenis | null = null
export const fine = typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches

export function go(target: string) {
  const el = document.querySelector<HTMLElement>(target)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { duration: 1.4 })
  else el.scrollIntoView({ behavior: 'smooth' })
}

// one tiny synth for the optional sound toggle: no audio files
let ac: AudioContext | null = null
export const sound = { on: false }
export function blip(f = 520, len = 0.07) {
  if (!sound.on) return
  try {
    ac = ac || new AudioContext()
    const o = ac.createOscillator(), g = ac.createGain()
    o.type = 'triangle'; o.frequency.value = f
    g.gain.setValueAtTime(0.06, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + len)
    o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + len)
  } catch { /* no audio: stay silent */ }
}

export function confetti(x: number, y: number) {
  if (useStore.getState().reduced) return
  const c = document.createElement('canvas')
  c.className = 'confetti'; c.width = innerWidth; c.height = innerHeight
  document.body.appendChild(c)
  const g = c.getContext('2d')!
  const cols = ['#1740ff', '#e9ff4f', '#0b0d14', '#ffffff', '#7d95ff']
  const ps = Array.from({ length: 90 }, () => ({ x, y, vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 15 - 4, s: 5 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.5, c: cols[(Math.random() * cols.length) | 0], round: Math.random() > 0.6 }))
  let t = 0
  const f = () => {
    g.clearRect(0, 0, c.width, c.height)
    ps.forEach((p) => {
      p.vy += 0.45; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr
      g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c
      if (p.round) { g.beginPath(); g.arc(0, 0, p.s / 2, 0, 7); g.fill() } else g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2)
      g.restore()
    })
    if (++t < 130) requestAnimationFrame(f); else c.remove()
  }
  f()
}

export function usePoster(route: string) {
  const reduced = useStore((s) => s.reduced)

  // smooth scroll
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    if (reduced) return
    lenis = new Lenis({ lerp: 0.12, smoothWheel: true })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t: number) => lenis?.raf(t * 1000)
    gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0)
    return () => { gsap.ticker.remove(tick); lenis?.destroy(); lenis = null }
  }, [reduced])

  // a case page is its own scroller: hold the home page still underneath
  useEffect(() => {
    document.documentElement.classList.toggle('in-case', !!route)
    if (route) lenis?.stop(); else lenis?.start()
  }, [route])

  useEffect(() => {
    const wide = window.innerWidth > 900
    const ctx = gsap.context(() => {
      // reveals: words, fades, image masks
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })
      document.querySelectorAll('.rv, .fade, .mask, .pop, .draw').forEach((el) => io.observe(el))

      // page progress + which section the nav marks
      gsap.to('.nav__prog', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.3 } })
      document.querySelectorAll<HTMLElement>('main > section[id]').forEach((el) => {
        ScrollTrigger.create({
          trigger: el, start: 'top 45%', end: 'bottom 45%',
          onToggle: (s) => {
            document.querySelector(`.nav__links a[href="#${el.id}"]`)?.classList.toggle('is-on', s.isActive)
            if (s.isActive) document.documentElement.dataset.tone = el.dataset.tone || 'light'
          },
        })
      })

      // colour wipes: each coloured page arrives behind a slash that flattens as it lands
      document.querySelectorAll<HTMLElement>('.wipe').forEach((el) => {
        ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'top 20%', scrub: true, onUpdate: (s) => el.style.setProperty('--k', String(1 - s.progress)) })
      })

      // parallax drift on anything marked with a speed
      document.querySelectorAll<HTMLElement>('[data-drift]').forEach((el) => {
        if (reduced) return
        gsap.fromTo(el, { yPercent: Number(el.dataset.drift) }, { yPercent: -Number(el.dataset.drift), ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } })
      })

      // the work gallery travels sideways while pinned (desktop); on phones it is a native swipe strip
      const hz = document.querySelector<HTMLElement>('.hz'), track = document.querySelector<HTMLElement>('.hz__track'), bar = document.querySelector<HTMLElement>('.hz__bar i')
      if (hz && track && wide && !reduced) {
        let dist = 0
        const cards = Array.from(track.querySelectorAll<HTMLElement>('.card'))
        const measure = () => { dist = Math.max(0, track.scrollWidth - window.innerWidth); hz.style.height = `${window.innerHeight + dist}px` }
        measure()
        ScrollTrigger.create({
          trigger: hz, start: 'top top', end: 'bottom bottom', scrub: true, onRefreshInit: measure,
          onUpdate: (s) => {
            const x = -dist * s.progress
            track.style.transform = `translate3d(${x}px,0,0)`
            if (bar) bar.style.transform = `scaleX(${s.progress})`
            const mid = window.innerWidth / 2
            cards.forEach((c) => {
              const r = c.offsetLeft + x + c.offsetWidth / 2
              const k = Math.min(1, Math.abs(r - mid) / window.innerWidth)
              c.style.setProperty('--near', String(1 - k))
            })
          },
        })
      }

      // the pinned device demo: the real page scrolls inside the frames as you scroll
      const demo = document.querySelector<HTMLElement>('.demo')
      if (demo) {
        const beats = Array.from(demo.querySelectorAll<HTMLElement>('.demo__beat'))
        const dots = Array.from(demo.querySelectorAll<HTMLElement>('.demo__dots i'))
        ScrollTrigger.create({
          trigger: demo, start: 'top top', end: 'bottom bottom', scrub: true,
          onUpdate: (s) => {
            demo.style.setProperty('--p', String(s.progress))
            const i = Math.min(beats.length - 1, Math.floor(s.progress * beats.length))
            beats.forEach((b, k) => b.classList.toggle('is-on', k === i))
            dots.forEach((d, k) => d.classList.toggle('is-on', k <= i))
          },
        })
      }

      // the career line draws itself
      const path = document.querySelector<SVGPathElement>('.path__line path.live')
      const pathBox = document.querySelector<HTMLElement>('.path__list')
      if (path && pathBox) {
        const len = path.getTotalLength()
        path.style.strokeDasharray = String(len); path.style.strokeDashoffset = String(len)
        const stops = Array.from(pathBox.querySelectorAll<HTMLElement>('.stop'))
        ScrollTrigger.create({
          trigger: pathBox, start: 'top 70%', end: 'bottom 60%', scrub: true,
          onUpdate: (s) => { path.style.strokeDashoffset = String(len * (1 - s.progress)); stops.forEach((el, i) => el.classList.toggle('is-on', s.progress >= i / stops.length - 0.02)) },
        })
      }

      // counters count once
      const cio = new IntersectionObserver((es) => es.forEach((e) => {
        if (!e.isIntersecting) return
        cio.unobserve(e.target)
        const el = e.target as HTMLElement, to = Number(el.dataset.count)
        if (reduced) { el.textContent = String(to); return }
        const o = { v: 0 }
        gsap.to(o, { v: to, duration: 1.4, ease: 'power3.out', onUpdate: () => { el.textContent = String(Math.round(o.v)) } })
      }), { threshold: 0.6 })
      document.querySelectorAll('[data-count]').forEach((el) => cio.observe(el))

      // the 3D head only draws while its panel is near
      const hp = document.querySelector<HTMLElement>('.head3d')
      if (hp) ScrollTrigger.create({ trigger: hp, start: 'top 160%', end: 'bottom -60%', onToggle: (s) => { useStore.getState().setGl(s.isActive); if (s.isActive) live.assemble = Math.max(live.assemble, 1) } })
    })

    // pointer: hero letters lean toward it, collage and tilt cards follow it, buttons pull to it
    const hero = document.querySelector<HTMLElement>('.hero')
    const ks = Array.from(document.querySelectorAll<HTMLElement>('.hero__name i'))
    let raf = 0, mx = -9999, my = -9999
    const paint = () => {
      raf = 0
      ks.forEach((k) => {
        const r = k.getBoundingClientRect()
        const d = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2))
        const f = Math.max(0, 1 - d / 320)
        k.style.fontVariationSettings = `'wght' ${Math.round(900 - f * f * 620)}`
        k.style.transform = `translateY(${-f * f * 14}px)`
      })
    }
    const onMove = (e: PointerEvent) => {
      live.px = (e.clientX / innerWidth) * 2 - 1; live.py = -((e.clientY / innerHeight) * 2 - 1); live.pointerOn = 1
      document.documentElement.style.setProperty('--mx', String(live.px)); document.documentElement.style.setProperty('--my', String(-live.py))
      if (hero && !reduced && fine && window.scrollY < innerHeight) { mx = e.clientX; my = e.clientY; if (!raf) raf = requestAnimationFrame(paint) }
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    // phones: tilt drives the same variables (where the browser allows it without a prompt)
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return
      const x = Math.max(-1, Math.min(1, e.gamma / 28)), y = Math.max(-1, Math.min(1, (e.beta - 45) / 28))
      document.documentElement.style.setProperty('--mx', String(x)); document.documentElement.style.setProperty('--my', String(y))
    }
    if (!fine && !reduced) window.addEventListener('deviceorientation', onTilt, { passive: true })

    const mags = Array.from(document.querySelectorAll<HTMLElement>('[data-mag]'))
    const offs: (() => void)[] = []
    if (fine && !reduced) mags.forEach((el) => {
      const mv = (e: PointerEvent) => { const r = el.getBoundingClientRect(); gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.28, y: (e.clientY - r.top - r.height / 2) * 0.4, duration: 0.35, ease: 'power3.out' }) }
      const out = () => gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1,0.45)' })
      const inn = () => blip(660, 0.05)
      el.addEventListener('pointermove', mv); el.addEventListener('pointerleave', out); el.addEventListener('pointerenter', inn)
      offs.push(() => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerleave', out); el.removeEventListener('pointerenter', inn) })
    })

    const refresh = () => ScrollTrigger.refresh()
    const t = setTimeout(refresh, 400)
    document.fonts?.ready.then(refresh)
    window.addEventListener('load', refresh)
    return () => { ctx.revert(); clearTimeout(t); window.removeEventListener('load', refresh); window.removeEventListener('pointermove', onMove); window.removeEventListener('deviceorientation', onTilt); offs.forEach((f) => f()) }
  }, [reduced])
}
