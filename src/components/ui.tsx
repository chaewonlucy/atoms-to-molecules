import type { ReactNode } from 'react'
import { t, type Bi, type UiKey } from '../lib/content'
import { useStore, setKnown, update, type Topic } from '../lib/store'
import { romanize } from '../lib/hangul'
import { speak, useVoiceStatus } from '../lib/speech'

/** Shows a text in the chosen language mode. */
export function B({ v, className = '' }: { v: Bi; className?: string }) {
  const lang = useStore((s) => s.lang)
  if (lang !== 'both') return <span lang={lang} className={className}>{v[lang]}</span>
  if (v.en === v.ko) return <span className={className}>{v.en}</span>
  return (
    <span className={`bi ${className}`}>
      <span lang="en">{v.en}</span>
      <span lang="ko" className="sub">{v.ko}</span>
    </span>
  )
}
export const T = ({ k, vars, className }: { k: UiKey; vars?: Parameters<typeof t>[1]; className?: string }) => <B v={t(k, vars)} className={className} />

/** Plain text for screen readers and placeholders. */
export function useLabel() {
  const lang = useStore((s) => s.lang)
  return (v: Bi) => (lang === 'both' ? (v.en === v.ko ? v.en : `${v.en} / ${v.ko}`) : v[lang])
}

const PATHS = {
  sound: <><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z" fill="currentColor" /><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" /></>,
  back: <path d="M15 5l-7 7 7 7" />,
  next: <path d="M9 5l7 7-7 7" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  home: <path d="M4 11.5L12 5l8 6.5V20h-5.5v-5h-5v5H4z" />,
  elements: <><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" fill="currentColor" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></>,
  atom: <><circle cx="12" cy="12" r="3" fill="currentColor" /><circle cx="12" cy="12" r="8.5" /><circle cx="18" cy="6" r="1.6" fill="currentColor" /><circle cx="6" cy="18" r="1.6" fill="currentColor" /></>,
  molecules: <><path d="M12 14L6.5 8M12 14l5.5-6" /><circle cx="12" cy="15.5" r="4.5" fill="currentColor" /><circle cx="6" cy="7" r="2.8" /><circle cx="18" cy="7" r="2.8" /></>,
  korean: <path d="M2 6.5h8v11M15 6.5v11h7M35 6.5h-7.5v11H35" />,
  roots: <><path d="M12 20v-6M12 14c-4 0-6-2.5-6-6M12 14c4 0 6-2.5 6-6M12 14V6" /><circle cx="6" cy="6" r="2" /><circle cx="12" cy="4.5" r="1.8" /><circle cx="18" cy="6" r="2" /></>,
  geometry: <><path d="M4 19L12 5l8 14z" /><path d="M9 19a5 5 0 0 0-2.2-4.5" /></>,
  quiz: <><circle cx="12" cy="12" r="8.5" /><path d="M9.5 9.7a2.6 2.6 0 1 1 3.8 2.3c-.9.5-1.3 1-1.3 2M12 16.8v.2" /></>,
  review: <><path d="M5 12a7 7 0 1 0 2.2-5" /><path d="M4.5 4.5v4h4" /></>,
  teacher: <><circle cx="12" cy="8" r="4" /><path d="M4.5 20a7.5 7.5 0 0 1 15 0" /></>,
  warn: <><path d="M12 4l9 16H3z" /><path d="M12 10v4.5M12 17.2v.2" /></>,
  reset: <><path d="M5 12a7 7 0 1 0 2.2-5" /><path d="M4.5 4.5v4h4" /></>,
}
export type IconName = keyof typeof PATHS
// ㄱㄴㄷ needs a wider box than the square icons.
const WIDE: Partial<Record<IconName, number>> = { korean: 37 }
export const Icon = ({ name, size = 22 }: { name: IconName; size?: number }) => (
  <svg aria-hidden="true" width={(size * (WIDE[name] ?? 24)) / 24} height={size} viewBox={`0 0 ${WIDE[name] ?? 24} 24`} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">{PATHS[name]}</svg>
)

/** Speaker button. With pair, a second button reads slowly. */
export function Speak({ ko, pair = false }: { ko: string; pair?: boolean }) {
  const label = useLabel()
  const plain = ko.replace(/[[\]]/g, '')
  return (
    <span className="inline-flex shrink-0 gap-2">
      <button type="button" className="btn !px-3 text-navy" aria-label={`${label(t('common.listen'))}: ${plain}`} onClick={(e) => { e.stopPropagation(); speak(ko, pair ? false : undefined) }}>
        <Icon name="sound" size={24} />
      </button>
      {pair && (
        <button type="button" className="btn !px-3 text-sm text-navy" aria-label={`${label(t('common.slow'))}: ${plain}`} onClick={(e) => { e.stopPropagation(); speak(ko, true) }}>
          <T k="common.slow" />
        </button>
      )}
    </span>
  )
}

export function Roman({ ko }: { ko: string }) {
  const on = useStore((s) => s.roman)
  return on ? <span className="block text-base font-medium text-soft" lang="ko-Latn">{romanize(ko.replace(/[[\]]/g, ''))}</span> : null
}

export function Switch({ on, onChange, children }: { on: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="row flex min-h-12 items-center gap-3 rounded-xl py-1 pr-2 text-left font-bold">
      <span aria-hidden="true" className={`relative h-8 w-14 shrink-0 rounded-full border-2 transition-colors ${on ? 'border-navy bg-navy' : 'border-[#7d8da6] bg-white'}`}>
        <span className={`absolute top-1 h-5 w-5 rounded-full transition-all ${on ? 'left-7 bg-white' : 'left-1 bg-[#7d8da6]'}`} />
      </span>
      {children}
    </button>
  )
}
export function DeepSwitch() {
  const on = useStore((s) => s.deep)
  return <Switch on={on} onChange={(deep) => update(() => ({ deep }))}><B v={{ en: `${t('deep.title').en}: ${t('deep.hint').en}`, ko: `${t('deep.title').ko}: ${t('deep.hint').ko}` }} /></Switch>
}
export function RomanSwitch() {
  const on = useStore((s) => s.roman)
  return <Switch on={on} onChange={(roman) => update(() => ({ roman }))}><T k="roman.toggle" /></Switch>
}

export function KnowButton({ topic, id }: { topic: Topic; id: string }) {
  const on = useStore((s) => s.known[topic].includes(id))
  return (
    <button type="button" className="btn" aria-pressed={on} onClick={() => setKnown(topic, id, !on)}>
      {on && <Icon name="check" />}<T k={on ? 'common.known' : 'common.know'} />
    </button>
  )
}

export function VoiceNotice() {
  const status = useVoiceStatus()
  return status === 'none' ? <p role="status" className="row flex gap-3 rounded-2xl border-[1.5px] border-[#e0b45a] bg-[#fff6dd] p-4"><Icon name="sound" /><T k="voice.none" /></p> : null
}

export const Page = ({ title, hint, back, children, side }: { title: Bi; hint?: Bi; back?: string; children: ReactNode; side?: ReactNode }) => (
  <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
      {back && <a href={back} className="btn !px-3"><Icon name="back" /><T k="common.back" /></a>}
      <h1 className="text-3xl md:text-4xl"><B v={title} /></h1>
      {side && <div className="ml-auto">{side}</div>}
    </div>
    {hint && <p className="max-w-prose text-soft"><B v={hint} /></p>}
    {children}
  </div>
)

/** H2O -> H₂O. Works for condensed formulas such as CO(NH2)2 too. */
export const Formula = ({ f, className }: { f: string; className?: string }) => (
  <span className={className} translate="no">{f.split(/(\d+)/).map((p, i) => (/^\d+$/.test(p) ? <sub key={i} className="text-[0.65em]">{p}</sub> : p))}</span>
)

export function Tabs<K extends string>({ items, value, onChange, label }: { items: { id: K; label: Bi }[]; value: K; onChange: (id: K) => void; label: Bi }) {
  const l = useLabel()
  return (
    <div className="tabs" role="group" aria-label={l(label)}>
      {items.map((x) => <button key={x.id} type="button" className="btn" aria-pressed={x.id === value} onClick={() => onChange(x.id)}><B v={x.label} /></button>)}
    </div>
  )
}

export const Fact = ({ k, children }: { k: UiKey; children: ReactNode }) => (
  <div className="rounded-2xl bg-page px-4 py-3">
    <dt className="text-sm text-soft"><T k={k} /></dt>
    <dd className="mt-1 text-lg font-bold">{children}</dd>
  </div>
)

export const AtomBall = ({ color, size = 28, children }: { color: string; size?: number; children?: ReactNode }) => (
  <span aria-hidden="true" className="inline-grid shrink-0 place-items-center rounded-full border-2 border-[#5b6b7f] font-bold" style={{ width: size, height: size, fontSize: size * 0.42, background: color, color: color === '#FFFFFF' || color === '#F5C80F' ? '#14213d' : '#fff' }}>{children}</span>
)
