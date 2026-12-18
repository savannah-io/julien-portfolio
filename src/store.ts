import { create } from 'zustand'

type S = {
  ready: boolean
  setReady: (v: boolean) => void
  webgl: boolean
  setWebgl: (v: boolean) => void
  morph: number           // 0..4 driven by scroll
  setMorph: (v: number) => void
  reduced: boolean
  mobile: boolean
  setMobile: (v: boolean) => void
  gl: boolean // the 3D canvas draws only while its panel is near the screen
  setGl: (v: boolean) => void
}

export const useStore = create<S>((set) => ({
  ready: false,
  setReady: (ready) => set({ ready }),
  webgl: true,
  setWebgl: (webgl) => set({ webgl }),
  morph: 0,
  setMorph: (morph) => set({ morph }),
  reduced: typeof window !== 'undefined' && (window.matchMedia('(prefers-reduced-motion: reduce)').matches || location.hash.includes('nolenis')),
  // headless snapshots (#all) and live headless tests (#desk) have no fine pointer, so the pointer test is skipped there
  mobile: typeof window !== 'undefined' && (window.matchMedia('(max-width: 760px)').matches || (!location.hash.startsWith('#all') && !location.hash.includes('desk') && !window.matchMedia('(pointer: fine)').matches)),
  setMobile: (mobile) => set({ mobile }),
  gl: false,
  setGl: (gl) => set({ gl }),
}))

// a phone turned sideways is still a phone: keep the pointer test, follow the width
if (typeof window !== 'undefined') {
  const mq = window.matchMedia('(max-width: 760px)')
  const coarse = !location.hash.startsWith('#all') && !location.hash.includes('desk') && !window.matchMedia('(pointer: fine)').matches
  mq.addEventListener?.('change', (e) => useStore.getState().setMobile(e.matches || coarse))
}

// imperative channel for per-frame values (never through React state)
export const snap = typeof location !== 'undefined' && location.hash.startsWith('#all')
export const snapY = snap ? Number(location.hash.split(',')[1] || 0) : 0
export const flags = new Set(snap ? location.hash.split(',').slice(2) : [])

export const live = {
  morph: 0,
  assemble: snap ? 1 : 0,
  px: 0, py: 0, pointerOn: 0,
  scroll: 0,
  // the head on screen (px), its weight (1 = fully the head) and the point count, for the bolts and the tag
  headX: 0, headY: 0, headR: 0, head: 0, count: 0,
  progress: 0,             // 0..1 head download, for the preloader
  intro: 0,                // 0..1 intro timeline: blast, then gather (the sea fades in on the gather)
  headWX: 0, headWY: 0, headWS: 1, // head group in world units, for the sign that shoots out of it
  stage: 0,                // which head stage is active: 0 hero, 1 story
  turn: 0,
  hide: 0,                 // 1 while the text-only process chapter is on screen                 // story turntable 0..1 → one full revolution of the head
  bg: [11 / 255, 29 / 255, 168 / 255] as [number, number, number], // current chapter ground colour (sRGB 0..1)
}

if (snap) (window as unknown as { __live: typeof live }).__live = live
