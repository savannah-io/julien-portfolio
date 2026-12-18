import { PORTRAIT, SNAPS } from '../photos'

// Renders only when real photos have been added to src/assets/photos (see the README in that folder).
export function Snapshots() {
  if (!PORTRAIT && !SNAPS.length) return null
  return (
    <section className="sec snap" id="about" data-bg="#f6f2ea" aria-label="About Julien">
      <div className="snap__grid">
        {PORTRAIT && <figure className="snap__main fade"><img src={PORTRAIT.url} alt="Julien McClanahan" loading="lazy" decoding="async" /></figure>}
        <div className="snap__txt fade">
          <h2 className="snap__h">Hello, I’m <em>Julien.</em></h2>
          <p className="lead">Marketing coordinator in Statesboro, Georgia. Three years at a remote agency, promoted twice. I also build websites for small businesses.</p>
        </div>
        {SNAPS.length > 0 && (
          <div className="snap__row">
            {SNAPS.map((p, i) => (
              <figure className="snap__it fade" key={p.key} style={{ ['--d' as string]: `${120 + i * 90}ms` }}>
                <img src={p.url} alt={p.caption} loading="lazy" decoding="async" />
                <figcaption>{p.caption}</figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
