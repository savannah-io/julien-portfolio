import { createElement, type ReactNode } from 'react'

// Splits a string into word masks. *two words* → italic serif accent. " / " → hard line break.
export function Reveal({ text, as = 'span', className = '', delay = 0 }: { text: string; as?: keyof JSX.IntrinsicElements; className?: string; delay?: number }) {
  const parts: ReactNode[] = []
  let i = 0
  text.split(' / ').forEach((line, li, arr) => {
    // tokens: [word, emphasised?]
    const toks: [string, boolean][] = []
    line.split(/(\*[^*]+\*)/).forEach((seg) => {
      if (!seg) return
      const em = seg.startsWith('*') && seg.endsWith('*')
      const body = em ? seg.slice(1, -1) : seg
      body.trim().split(/\s+/).filter(Boolean).forEach((w) => toks.push([w, em]))
    })
    toks.forEach(([w, em]) => {
      parts.push(
        <span className="w" key={`${li}-${i}`} style={{ ['--i' as string]: i + delay }}>
          <span>{em ? <em>{w}</em> : w}</span>
        </span>,
      )
      parts.push(' ')
      i++
    })
    if (li < arr.length - 1) parts.push(<br key={`br${li}`} />)
  })
  return createElement(as, { className: `rv ${className}`.trim() }, parts)
}
