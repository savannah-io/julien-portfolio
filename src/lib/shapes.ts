// Procedural point-cloud targets. One Float32Array (N*3) per shape, all in world units.
// 0 nebula sphere · 1 rising columns · 2 double helix · 3 lattice · 4 text

export const SHAPES = 5

const rnd = (() => {
  // deterministic so every reload assembles the same cloud
  let s = 1337
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
})()

export function sphere(n: number, r = 1.7): Float32Array {
  const out = new Float32Array(n * 3)
  const g = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2
    const rad = Math.sqrt(1 - y * y)
    const th = g * i
    const shell = r * (0.92 + rnd() * 0.16)
    out[i * 3] = Math.cos(th) * rad * shell
    out[i * 3 + 1] = y * shell
    out[i * 3 + 2] = Math.sin(th) * rad * shell
  }
  return out
}

export function columns(n: number): Float32Array {
  const out = new Float32Array(n * 3)
  const cols = 14, rows = 9
  const w = 5.2, d = 3.2
  for (let i = 0; i < n; i++) {
    const c = Math.floor(rnd() * cols)
    const r = Math.floor(rnd() * rows)
    const x = (c / (cols - 1) - 0.5) * w
    const z = (r / (rows - 1) - 0.5) * d
    // height grows left→right with a wave, like a chart that keeps climbing
    const h = 0.25 + (c / (cols - 1)) * 2.2 + Math.sin(c * 0.9 + r * 0.6) * 0.35
    const y = -1.3 + rnd() * h
    out[i * 3] = x + (rnd() - 0.5) * 0.16
    out[i * 3 + 1] = y
    out[i * 3 + 2] = z + (rnd() - 0.5) * 0.16
  }
  return out
}

export function helix(n: number): Float32Array {
  const out = new Float32Array(n * 3)
  const turns = 3.2, height = 5.2, r = 1.25
  for (let i = 0; i < n; i++) {
    const t = rnd()
    const strand = i % 2
    const a = t * Math.PI * 2 * turns + strand * Math.PI
    const y = (t - 0.5) * height
    const bridge = rnd() < 0.18
    if (bridge) {
      // rungs between the strands
      const k = rnd()
      const a0 = t * Math.PI * 2 * turns
      out[i * 3] = Math.cos(a0) * r * (1 - 2 * k)
      out[i * 3 + 1] = y
      out[i * 3 + 2] = Math.sin(a0) * r * (1 - 2 * k)
    } else {
      const jitter = 0.07
      out[i * 3] = Math.cos(a) * r + (rnd() - 0.5) * jitter
      out[i * 3 + 1] = y + (rnd() - 0.5) * jitter
      out[i * 3 + 2] = Math.sin(a) * r + (rnd() - 0.5) * jitter
    }
  }
  return out
}

export function lattice(n: number): Float32Array {
  const out = new Float32Array(n * 3)
  const g = 11, s = 3.6
  for (let i = 0; i < n; i++) {
    const axis = Math.floor(rnd() * 3)
    const a = Math.floor(rnd() * g), b = Math.floor(rnd() * g)
    const t = rnd()
    const u = (a / (g - 1) - 0.5) * s
    const v = (b / (g - 1) - 0.5) * s
    const w = (t - 0.5) * s
    if (axis === 0) { out[i * 3] = w; out[i * 3 + 1] = u; out[i * 3 + 2] = v }
    else if (axis === 1) { out[i * 3] = u; out[i * 3 + 1] = w; out[i * 3 + 2] = v }
    else { out[i * 3] = u; out[i * 3 + 1] = v; out[i * 3 + 2] = w }
  }
  return out
}

export function text(n: number, lines: string[], font = "800 150px 'Bricolage Grotesque'"): Float32Array {
  const out = new Float32Array(n * 3)
  const cv = document.createElement('canvas')
  cv.width = 1400; cv.height = 180 * lines.length + 40
  const ctx = cv.getContext('2d')!
  ctx.fillStyle = '#fff'
  ctx.font = font
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  lines.forEach((l, i) => ctx.fillText(l, cv.width / 2, 110 + i * 180))
  const img = ctx.getImageData(0, 0, cv.width, cv.height).data
  const pts: number[] = []
  for (let y = 0; y < cv.height; y += 2)
    for (let x = 0; x < cv.width; x += 2)
      if (img[(y * cv.width + x) * 4 + 3] > 120) pts.push(x, y)
  const count = pts.length / 2
  const scale = 6.2 / cv.width
  for (let i = 0; i < n; i++) {
    const k = Math.floor(rnd() * count)
    const px = pts[k * 2], py = pts[k * 2 + 1]
    out[i * 3] = (px - cv.width / 2) * scale + (rnd() - 0.5) * 0.02
    out[i * 3 + 1] = -(py - cv.height / 2) * scale + (rnd() - 0.5) * 0.02
    out[i * 3 + 2] = (rnd() - 0.5) * 0.25
  }
  return out
}

export function scatter(n: number, r = 9): Float32Array {
  const out = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    const u = rnd(), v = rnd()
    const th = u * Math.PI * 2, ph = Math.acos(2 * v - 1)
    const rr = r * (0.6 + rnd() * 0.8)
    out[i * 3] = rr * Math.sin(ph) * Math.cos(th)
    out[i * 3 + 1] = rr * Math.sin(ph) * Math.sin(th)
    out[i * 3 + 2] = rr * Math.cos(ph)
  }
  return out
}

import type { Face } from './face'

export function buildAll(n: number, face: Face | null) {
  // the hero shape is the baked head when it loaded and has enough points; otherwise the nebula
  const useFace = !!face && face.n >= n
  const head = useFace ? face!.pos.slice(0, n * 3) : sphere(n)
  const nrm = useFace ? face!.nrm.slice(0, n * 3) : new Float32Array(n * 3)
  const cls = useFace ? face!.cls.slice(0, n) : new Float32Array(n)
  return {
    face: useFace,
    nrm,
    cls,
    targets: [head, columns(n), helix(n), lattice(n), head], // the closing chapter brings the head back; the sign is its own cloud
    scatter: scatter(n),
    rand: Float32Array.from({ length: n }, () => rnd()),
    size: Float32Array.from({ length: n }, () => 0.6 + Math.pow(rnd(), 3) * 2.4),
  }
}
