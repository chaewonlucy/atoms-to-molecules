import { useState } from 'react'
import { rootByChar, t, type Reading, type Secret } from '../lib/content'
import { T, useLabel } from './ui'

/** Korean text with tappable words. Tapping one shows its English meaning. */
export function GlossText({ r, className = 'text-2xl' }: { r: Reading; className?: string }) {
  const [open, setOpen] = useState<number | null>(null)
  let i = -1
  return (
    <div>
      <p lang="ko" className={`font-bold leading-loose ${className}`}>
        {r.ko.split(/(\[[^\]]+\])/).map((part, n) => {
          if (!part.startsWith('[')) return part
          const at = ++i
          return (
            <button key={n} type="button" aria-expanded={open === at} onClick={() => setOpen(open === at ? null : at)}
              className={`-my-1 inline-block min-h-11 min-w-9 rounded-lg px-1 underline decoration-[#2b62d9] decoration-dotted decoration-2 underline-offset-6 ${open === at ? 'bg-sun' : ''}`}>{part.slice(1, -1)}</button>
          )
        })}
      </p>
      <p aria-live="polite" className="min-h-8 text-lg">{open !== null && <><b lang="ko">{r.glosses[open].ko}</b> <span aria-hidden="true">=</span> <span lang="en">{r.glosses[open].en}</span></>}</p>
    </div>
  )
}

/** The parts of a Sino-Korean word: 수(水, water) + 소(素, element). A part with a word family opens it. */
export function WordParts({ parts, here }: { parts: { ko: string; hanja: string | null; en: string }[]; here?: string }) {
  const label = useLabel()
  return (
    <div className="flex flex-wrap items-stretch gap-2">
      {parts.map((p, i) => {
        const linked = p.hanja && p.hanja !== here && rootByChar.has(p.hanja)
        const box = `block min-w-20 rounded-2xl border-[1.5px] px-4 py-2 text-center ${p.hanja && p.hanja === here ? 'border-[#d2a63a] bg-sun' : 'border-[#e5c56a] bg-[#fff8e1]'}`
        const inside = <>
          <span lang="ko" className={`block text-2xl font-extrabold ${linked ? 'text-navy underline decoration-dotted decoration-2 underline-offset-4' : ''}`}>{p.ko}</span>
          {p.hanja && <span lang="zh-Hant" className="block text-xl text-soft">{p.hanja}</span>}
          <span lang="en" className="block text-sm font-bold">{p.en}</span>
        </>
        return (
          <div key={i} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true" className="text-2xl font-bold text-soft">+</span>}
            {linked ? <a href={`#/korean/roots/${p.hanja}`} aria-label={`${p.ko}, ${p.en}. ${label(t('root.open'))}`} className={`${box} hover:border-navy`}>{inside}</a> : <div className={box}>{inside}</div>}
          </div>
        )
      })}
    </div>
  )
}

/** Shown with an element or molecule: what the pieces of its Korean name mean. */
export const SecretParts = ({ s }: { s: Secret }) => (
  <div className="grid gap-2">
    <a href={`#/korean/secret/${s.id}`} className="row flex min-h-11 items-center justify-self-start font-bold text-navy underline"><T k="common.wordSecret" /></a>
    <WordParts parts={s.parts.map((p) => ({ ko: p.ko, hanja: p.hanja, en: p.meaning.en }))} />
  </div>
)
