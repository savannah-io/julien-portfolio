import vert from '../three/shaders/particles.vert?raw'

// The opening lines of the shader that draws the head on this page, read from the real source file.
const LINES = vert.split('\n').filter((l) => l.trim()).slice(0, 22)

export function CodeShot() {
  return (
    <figure className="code fade">
      <div className="code__bar" aria-hidden="true"><i /><i /><i /><span>src/three/shaders/particles.vert</span></div>
      <pre className="code__pre" tabIndex={0} aria-label="Excerpt of the vertex shader for the particle head"><code>
        {LINES.map((l, i) => {
          const at = l.indexOf('//')
          const code = at >= 0 ? l.slice(0, at) : l, note = at >= 0 ? l.slice(at) : ''
          const [kw, ...rest] = code.split(' ')
          return <span className="code__ln" key={i}><i>{i + 1}</i><b>{kw}</b> {rest.join(' ')}{note && <em>{note}</em>}{'\n'}</span>
        })}
      </code></pre>
      <figcaption>Not a screenshot: this is the live source of the shader that draws the head at the top of this page. 105,000 points, each one moved on the graphics card.</figcaption>
    </figure>
  )
}
