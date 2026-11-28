// Baked head scan: tools/bake_face.py writes public/face.bin as
//   u32 count · int16 xyz ×count (÷8192 → world units) · int8 normal xyz ×count · u8 class ×count · u8 luminance ×count
// class: 0 skin · 1 beanie · 2 dark (glasses)
import { live } from '../store'

export type Face = { n: number; pos: Float32Array; nrm: Float32Array; cls: Float32Array }

export async function loadFace(url = '/face.bin'): Promise<Face | null> {
  try {
    const res = await fetch(url)
    if (!res.ok) return null
    const buf = await readWithProgress(res)
    const n = new DataView(buf).getUint32(0, true)
    if (!n || buf.byteLength < 4 + n * 10) return null
    const q = new Int16Array(buf, 4, n * 3)
    const n8 = new Int8Array(buf, 4 + n * 6, n * 3)
    const c8 = new Uint8Array(buf, 4 + n * 9, n)
    const pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), cls = new Float32Array(n)
    for (let i = 0; i < n * 3; i++) { pos[i] = q[i] / 8192; nrm[i] = n8[i] / 127 }
    for (let i = 0; i < n; i++) cls[i] = c8[i]
    return { n, pos, nrm, cls }
  } catch {
    return null
  }
}

// read the body in chunks and publish 0..1 to live.progress, so the preloader can show the real download
async function readWithProgress(res: Response): Promise<ArrayBuffer> {
  const total = Number(res.headers.get('content-length')) || 0
  if (!res.body || !total) return res.arrayBuffer()
  const reader = res.body.getReader()
  const out = new Uint8Array(total)
  let got = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    if (got + value.length > total) return res.arrayBuffer() // content-length lied (compressed proxy): fall back
    out.set(value, got); got += value.length
    live.progress = got / total
  }
  live.progress = 1
  return out.buffer
}
