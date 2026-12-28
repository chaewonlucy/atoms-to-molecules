import { useMemo, useState } from 'react'
import { elements, t, type Element } from '../lib/content'
import { CATEGORY_STYLE } from '../lib/colors'
import { COURSES, shuffle } from '../lib/quiz'
import { setKnown, setTricky, useStore } from '../lib/store'
import { B, Icon, Page, Roman, RomanSwitch, Speak, Switch, T, Tabs, VoiceNotice } from '../components/ui'
import { ElementTabs, Flame } from './Elements'

type Mode = 'sym' | 'name' | 'enko' | 'mix'
const MODES: Mode[] = ['sym', 'name', 'enko', 'mix']

export default function Cards({ trickyFirst }: { trickyFirst: boolean }) {
  const [course, setCourse] = useState<string>(trickyFirst ? 'all' : 'basic')
  const [mode, setMode] = useState<Mode>('sym')
  const [only, setOnly] = useState(trickyFirst)
  const [order, setOrder] = useState<number[] | null>(null)
  const [at, setAt] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const tricky = useStore((s) => s.tricky)
  const known = useStore((s) => s.known.elements)

  const deck = useMemo(() => {
    const [a, b] = COURSES[course]
    const list = elements.filter((e) => e.n >= a && e.n <= b && (!only || tricky.includes(String(e.n))))
    if (!order) return list
    return [...list].sort((x, y) => order.indexOf(x.n) - order.indexOf(y.n))
  }, [course, only, tricky, order])
  const i = Math.min(at, Math.max(deck.length - 1, 0))
  const card = deck[i] as Element | undefined

  const reset = () => { setAt(0); setFlipped(false) }
  const move = (d: number) => { setFlipped(false); setAt((i + d + deck.length) % deck.length) }
  const mark = (isTricky: boolean) => {
    const id = String(card!.n)
    // In "only tricky" mode a known card leaves the deck, so the next one slides into its place.
    const leaves = only && !isTricky
    setTricky(id, isTricky); setKnown('elements', id, !isTricky); setFlipped(false)
    if (!leaves) setAt((i + 1) % deck.length); else if (i >= deck.length - 1) setAt(0)
  }
  return (
    <Page title={t('cards.title')} side={<ElementTabs here="cards" />}>
      <VoiceNotice />
      <Tabs label={t('cards.course')} value={course} onChange={(c) => { setCourse(c); reset() }}
        items={[{ id: 'basic', label: t('cards.basic') }, { id: 'c1', label: t('cards.c1') }, { id: 'c2', label: t('cards.c2') }, { id: 'c3', label: t('cards.c3') }, { id: 'all', label: t('common.all') }]} />
      <Tabs label={t('cards.mode')} value={mode} onChange={(m) => { setMode(m); setFlipped(false) }} items={MODES.map((m) => ({ id: m, label: t(`cards.m.${m}`) }))} />
      <div className="mx-auto grid w-full max-w-xl gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="button" className="btn" aria-pressed={!!order} onClick={() => { setOrder(shuffle(elements.map((e) => e.n))); reset() }}><T k="cards.shuffle" /></button>
          <Switch on={only} onChange={(v) => { setOnly(v); reset() }}><T k="cards.onlyTricky" /></Switch>
        </div>
        {card ? (
          <>
            <p className="text-center font-bold" aria-live="polite"><T k="cards.count" vars={{ i: i + 1, n: deck.length }} /></p>
            <Flip key={card.n} e={card} mode={mode === 'mix' ? (['sym', 'name', 'enko'] as const)[(card.n * 7 + (order?.indexOf(card.n) ?? 0)) % 3] : mode} flipped={flipped} setFlipped={setFlipped} />
            <div className="grid grid-cols-2 gap-3">
              <button type="button" className="btn !min-h-16 !border-[#d28a3c] !bg-[#fff0dc]" onClick={() => mark(true)}>{tricky.includes(String(card.n)) && <Icon name="check" />}<T k="cards.tricky" /></button>
              <button type="button" className="btn !min-h-16 !border-[#4aa777] !bg-[#dff6e8]" onClick={() => mark(false)}>{known.includes(String(card.n)) && <Icon name="check" />}<T k="common.know" /></button>
              <button type="button" className="btn" onClick={() => move(-1)}><Icon name="back" /><T k="common.prev" /></button>
              <button type="button" className="btn" onClick={() => move(1)}><T k="common.next" /><Icon name="next" /></button>
            </div>
          </>
        ) : <p className="card text-lg"><T k="cards.noTricky" /></p>}
        <RomanSwitch />
      </div>
    </Page>
  )
}

function Flip({ e, mode, flipped, setFlipped }: { e: Element; mode: 'sym' | 'name' | 'enko'; flipped: boolean; setFlipped: (v: boolean) => void }) {
  const s = CATEGORY_STYLE[e.category]
  const face = 'flip-face absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-[1.75rem] border-2 p-5 text-center'
  return (
    <div className="flip" data-card={e.n}>
      <div className={`flip-in relative h-[23rem] ${flipped ? 'on' : ''}`}>
        <button type="button" className={face} style={{ background: s.bg, borderColor: s.edge }} inert={flipped} onClick={() => setFlipped(true)}>
          <span className={`font-extrabold ${mode === 'sym' ? 'text-8xl' : 'text-5xl'}`}>{mode === 'sym' ? e.symbol : mode === 'name' ? <B v={e.name} /> : <span lang="en">{e.name.en}</span>}</span>
          <span className="text-base"><T k="cards.flip" /></span>
        </button>
        <div className={`${face} flip-back bg-white`} style={{ borderColor: s.edge }} inert={!flipped} onClick={() => setFlipped(false)}>
          <span className="text-2xl font-extrabold text-soft">{e.n} · {e.symbol}</span>
          <span className="text-5xl font-extrabold leading-tight" lang="en">{e.full.en}</span>
          <span className="text-2xl font-bold" lang="ko">{e.full.ko}</span>
          <Roman ko={e.name.ko} />
          <Speak ko={e.name.ko} en={e.name.en} />
          <span className="text-left font-bold"><Flame id={e.flame} /></span>
          <a href={`#/elements/${e.n}`} className="min-h-11 content-center font-bold text-navy underline" onClick={(ev) => ev.stopPropagation()}><T k="cards.more" /></a>
        </div>
      </div>
    </div>
  )
}
