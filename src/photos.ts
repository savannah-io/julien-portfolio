// Personal photos are picked up from src/assets/photos at build time. An empty folder means the About strip does not render.
const found = import.meta.glob('./assets/photos/*.{jpg,jpeg,png,webp,avif}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>

const name = (p: string) => p.split('/').pop()!.replace(/\.[a-z0-9]+$/i, '')
const caption = (n: string) => { const s = n.replace(/[-_]+/g, ' ').trim(); return s.charAt(0).toUpperCase() + s.slice(1) }

const all = Object.entries(found).map(([p, url]) => ({ key: name(p).toLowerCase(), url, caption: caption(name(p)) })).sort((a, b) => a.key.localeCompare(b.key))
export const PORTRAIT = all.find((p) => p.key === 'portrait') ?? null
export const SNAPS = all.filter((p) => p.key !== 'portrait').slice(0, 5)
