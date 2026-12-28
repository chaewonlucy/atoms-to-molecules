import { useEffect, useRef, useState, type ReactNode } from 'react'
import { CATEGORIES, elementByNumber, elementGroups, elements, moleculesWith, secretFor, t, type Bi, type Category, type Element, type ElementGroup, type UiKey } from '../lib/content'
import { CATEGORY_STYLE, FLAME_COLOR } from '../lib/colors'
import { go } from '../lib/route'
import { useStore } from '../lib/store'
import { B, DeepSwitch, Fact, Formula, Icon, KnowButton, Page, Roman, Speak, T, useLabel } from '../components/ui'
import { SecretParts, WordParts } from '../components/Reading'
import { AtomFacts, AtomShells } from '../components/Atom'

const SIZES = [44, 58, 74, 92]
// Lanthanides and actinides sit in two rows of their own under the table.
const place = (e: Element) =>
  e.category === 'lanthanide' ? { row: 9, col: e.n - 57 + 3 } : e.category === 'actinide' ? { row: 10, col: e.n - 89 + 3 } : { row: e.period, col: e.group! }

export function ElementTabs({ here }: { here: 'table' | 'cards' | 'atoms' }) {
  return (
    <div className="flex flex-wrap gap-2">
      <a href="#/elements" className="btn" aria-current={here === 'table' ? 'page' : undefined}><T k="table.title" /></a>
      <a href="#/cards" className="btn" aria-current={here === 'cards' ? 'page' : undefined}><T k="table.cards" /></a>
      <a href="#/atoms" className="btn" aria-current={here === 'atoms' ? 'page' : undefined}><T k="atom.tab" /></a>
    </div>
  )
}

export default function Elements({ open, group }: { open: number | null; group?: string }) {
  const lang = useStore((s) => s.lang)
  const [cat, setCat] = useState<Category | null>(null)
  const openGroup = elementGroups.get(group as Category)
  // The table keeps showing the group whose page was opened last.
  if (openGroup && cat !== openGroup.id) setCat(openGroup.id)
  const chosen = cat && elementGroups.get(cat)
  const [zoom, setZoom] = useState(() => (window.innerWidth >= 1150 ? 1 : window.innerWidth >= 700 ? 1 : 0))
  const label = useLabel()
  const size = SIZES[zoom]
  const names = size >= 58
  const tall = names ? size + 12 : size
  const fit = (name: string, max: number, width: number) => Math.min(max, (size - 6) / (name.length * width))
  return (
    <Page title={t('table.title')} hint={t('table.help')} side={<ElementTabs here="table" />}>
      <section>
        <h2 className="text-lg"><T k="table.filter" /></h2>
        <div className="tabs mt-2 lg:flex-wrap">
          <button type="button" className="btn" aria-pressed={!cat} onClick={() => setCat(null)}><T k="common.all" /></button>
          {CATEGORIES.map((c) => {
            const s = CATEGORY_STYLE[c]
            return (
              <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(cat === c ? null : c)}
                className="row flex min-h-12 items-center gap-2 rounded-[0.9rem] border-[1.5px] px-3 py-1 text-left text-[0.95rem] font-bold leading-tight"
                style={{ background: s.bg, borderColor: s.edge, boxShadow: cat === c ? `0 0 0 3px ${s.edge}` : undefined }}>
                <span aria-hidden="true" className="rounded-md bg-white px-1.5 py-0.5 text-xs" style={{ color: s.edge }}>{s.code}</span><T k={`cat.${c}`} />
              </button>
            )
          })}
        </div>
        <div aria-live="polite">{chosen && <GroupIntro g={chosen} />}</div>
      </section>
      <div className="flex items-center gap-2" role="group" aria-label={label(t('table.zoomLabel'))}>
        <button type="button" className="btn" disabled={zoom === 0} onClick={() => setZoom(zoom - 1)}><Icon name="minus" /><T k="table.zoomOut" /></button>
        <button type="button" className="btn" disabled={zoom === SIZES.length - 1} onClick={() => setZoom(zoom + 1)}><Icon name="plus" /><T k="table.zoomIn" /></button>
      </div>
      <div className="-mx-4 overflow-x-auto px-4 pb-3" tabIndex={0} role="region" aria-label={label(t('table.title'))}>
        <div className="mx-auto grid w-max gap-[3px]" style={{ gridTemplateColumns: `repeat(18, ${size}px)`, gridTemplateRows: `repeat(7, ${tall}px) 14px repeat(2, ${tall}px)` }}>
          {[{ row: 6, text: '57–71', c: 'lanthanide' as const }, { row: 7, text: '89–103', c: 'actinide' as const }].map((g) => (
            <div key={g.row} aria-hidden="true" className="grid place-items-center rounded-lg border-2 border-dashed text-center text-xs font-bold leading-tight" style={{ gridRow: g.row, gridColumn: 3, borderColor: CATEGORY_STYLE[g.c].edge, color: CATEGORY_STYLE[g.c].edge }}>{g.text}</div>
          ))}
          {elements.map((e) => {
            const { row, col } = place(e), s = CATEGORY_STYLE[e.category]
            return (
              <button key={e.n} type="button" onClick={() => go(`/elements/${e.n}`)} data-element={e.n}
                aria-label={`${e.n} ${e.symbol}, ${label(e.name)}, ${label(t(`cat.${e.category}`))}`}
                className="relative flex flex-col items-center justify-center overflow-hidden rounded-lg border-[1.5px] leading-none focus-visible:z-10"
                style={{ gridRow: row, gridColumn: col, background: s.bg, borderColor: s.edge, opacity: cat && cat !== e.category ? 0.22 : 1 }}>
                <span aria-hidden="true" className="absolute left-1 top-0.5 text-[10px] font-semibold">{e.n}</span>
                {size >= 58 && <span aria-hidden="true" className="absolute right-1 top-0.5 text-[10px] font-bold" style={{ color: s.edge }}>{s.code}</span>}
                <span aria-hidden="true" className="font-extrabold" style={{ fontSize: size * (names ? 0.32 : 0.4), marginTop: 8 }}>{e.symbol}</span>
                {names && lang !== 'ko' && <span aria-hidden="true" className="mt-0.5 font-medium" style={{ fontSize: fit(e.name.en, 12, 0.58) }}>{e.name.en}</span>}
                {names && lang !== 'en' && <span aria-hidden="true" lang="ko" className="mt-0.5 whitespace-nowrap" style={{ fontSize: fit(e.name.ko, lang === 'ko' ? 14 : 12, 0.92) }}>{e.name.ko}</span>}
              </button>
            )
          })}
        </div>
      </div>
      {open !== null && elementByNumber.has(open) && <ElementPanel e={elementByNumber.get(open)!} />}
      {openGroup && <GroupPanel g={openGroup} />}
    </Page>
  )
}

const Config = ({ text }: { text: string }) => (
  <span translate="no">{text.split(' ').map((p, i) => {
    const m = /^(\d[spdf])(\d+)$/.exec(p)
    return <span key={i}>{i > 0 && ' '}{m ? <>{m[1]}<sup className="text-[0.7em]">{m[2]}</sup></> : p}</span>
  })}</span>
)

/** Full-screen on phones, a window on larger screens. Prev and next stay inside the panel. */
function Panel({ id, label, close, prev, next, children }: { id: string | number; label: string; close: string; prev: string | null; next: string | null; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); return () => d.close() }, [])
  useEffect(() => { ref.current!.querySelector('[data-scroll]')!.scrollTop = 0 }, [id])
  return (
    <dialog ref={ref} onCancel={(ev) => { ev.preventDefault(); go(close) }} onClick={(ev) => { if (ev.target === ref.current) go(close) }} aria-label={label}
      className="m-auto h-dvh max-h-none w-full max-w-none overflow-hidden bg-white p-0 text-ink backdrop:bg-ink/60 sm:h-[min(92dvh,56rem)] sm:max-w-2xl sm:rounded-[1.75rem]">
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-2 border-b-[1.5px] border-line p-3">
          <button type="button" className="btn !px-3" disabled={!prev} onClick={() => prev && go(prev)}><Icon name="back" /><T k="common.prev" /></button>
          <button type="button" className="btn !px-3" disabled={!next} onClick={() => next && go(next)}><T k="common.next" /><Icon name="next" /></button>
          <button type="button" className="btn ml-auto !px-3" onClick={() => go(close)}><Icon name="close" /><T k="common.close" /></button>
        </div>
        <div data-scroll className="grid flex-1 content-start gap-5 overflow-y-auto p-5">{children}</div>
      </div>
    </dialog>
  )
}

/** Shown above the table while one group is chosen. */
function GroupIntro({ g }: { g: ElementGroup }) {
  const s = CATEGORY_STYLE[g.id]
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border-2 p-4" style={{ background: s.bg, borderColor: s.edge }}>
      <div className="min-w-0 flex-1 basis-64">
        <h3 className="text-xl"><T k={`cat.${g.id}`} /></h3>
        <p className="mt-1 text-lg"><B v={g.summary} /></p>
      </div>
      <a href={`#/elements/group/${g.id}`} className="btn btn-main"><T k="grp.see" /><Icon name="next" /></a>
    </div>
  )
}

const Points = ({ items }: { items: Bi[] }) => (
  <ul className="mt-2 grid gap-2">{items.map((v) => <li key={v.en} className="rounded-2xl border-[1.5px] border-line px-4 py-3 text-lg"><B v={v} /></li>)}</ul>
)

function GroupPanel({ g }: { g: ElementGroup }) {
  const deep = useStore((s) => s.deep)
  const label = useLabel()
  const s = CATEGORY_STYLE[g.id], name = t(`cat.${g.id}`), at = CATEGORIES.indexOf(g.id)
  const to = (c: Category | undefined) => (c ? `/elements/group/${c}` : null)
  const flames = g.showFlames ? g.members.filter((e) => e.flame) : []
  return (
    <Panel id={g.id} label={label(name)} close="/elements" prev={to(CATEGORIES[at - 1])} next={to(CATEGORIES[at + 1])}>
      <div className="flex flex-wrap items-center gap-4 rounded-3xl border-2 p-4" style={{ background: s.bg, borderColor: s.edge }}>
        <div className="min-w-0 flex-1 basis-48"><h2 className="text-3xl"><B v={name} /></h2><Roman ko={name.ko} /></div>
        <Speak ko={name.ko} en={name.en} />
        <p className="w-full text-xl font-bold"><B v={g.summary} /></p>
      </div>
      <section><h3 className="text-xl"><T k="grp.traits" /></h3><Points items={g.traits} /></section>
      <section><h3 className="text-xl"><T k="grp.watch" /></h3><Points items={g.watch} /></section>
      <dl className="grid grid-cols-2 gap-3">
        <Fact k="grp.count"><T k="grp.countN" vars={{ n: g.members.length }} /></Fact>
        <Fact k="grp.state"><B v={g.state} /></Fact>
        <div className="col-span-2"><Fact k="grp.place"><B v={g.place} /></Fact></div>
      </dl>
      {flames.length > 0 && (
        <section>
          <h3 className="text-xl"><T k="grp.flames" /></h3>
          <dl className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {flames.map((e) => <div key={e.n} className="rounded-2xl bg-page px-4 py-3"><dt className="font-bold"><B v={e.name} /></dt><dd className="mt-1"><Flame id={e.flame} /></dd></div>)}
          </dl>
        </section>
      )}
      <section>
        <h3 className="text-xl"><T k="grp.name" /></h3>
        <div className="mt-2 grid gap-3">
          {g.parts.length > 0 && <WordParts parts={g.parts.map((p) => ({ ko: p.ko, hanja: p.hanja, en: p.meaning.en }))} />}
          <p className="text-lg"><B v={g.name} /></p>
          {g.familiar && (
            <div className="rounded-2xl bg-page px-4 py-3">
              <p className="text-sm text-soft"><T k="grp.familiar" /></p>
              <p className="mt-1 text-lg"><b lang="ko">{g.familiar.ko}</b> <span lang="zh-Hant" className="text-soft">{g.familiar.hanja}</span></p>
              <p><B v={g.familiar.meaning} /></p>
            </div>
          )}
          {g.oldKo && <div className="rounded-2xl bg-page px-4 py-3"><p className="text-sm text-soft"><T k="grp.old" /></p><p lang="ko" className="mt-1 text-lg font-bold">{g.oldKo}</p></div>}
        </div>
      </section>
      <DeepSwitch />
      {deep && <><Points items={g.deep} /><a href="#/atoms" className="btn justify-self-start"><T k="atom.open" /></a></>}
      <section>
        <h3 className="text-xl"><T k="grp.members" /></h3>
        <div className="mt-2 flex flex-wrap gap-2">{g.members.map((e) => <a key={e.n} href={`#/elements/${e.n}`} className="btn"><b>{e.symbol}</b><B v={e.name} /></a>)}</div>
      </section>
    </Panel>
  )
}

function ElementPanel({ e }: { e: Element }) {
  const deep = useStore((s) => s.deep)
  const label = useLabel()
  const s = CATEGORY_STYLE[e.category]
  const mols = moleculesWith(e.symbol)
  const secret = secretFor(e.name.ko)
  return (
    <Panel id={e.n} label={label(e.name)} close="/elements" prev={e.n > 1 ? `/elements/${e.n - 1}` : null} next={e.n < 118 ? `/elements/${e.n + 1}` : null}>
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative grid h-28 w-28 shrink-0 place-items-center rounded-3xl border-2 text-5xl font-extrabold" style={{ background: s.bg, borderColor: s.edge }}>
          <span className="absolute left-3 top-1.5 text-base">{e.n}</span>{e.symbol}
        </div>
        <div className="min-w-0 flex-1 basis-48">
          <h2 className="text-3xl"><B v={e.full} /></h2><Roman ko={e.name.ko} />
        </div>
        <Speak ko={e.name.ko} en={e.name.en} />
      </div>
      <dl className="grid grid-cols-2 gap-3">
        <Fact k="el.number">{e.n}</Fact>
        <Fact k="el.category"><a href={`#/elements/group/${e.category}`} className="row inline-flex min-h-11 items-center gap-1 text-navy underline"><T k={`cat.${e.category}`} /><Icon name="next" size={18} /></a>{e.predicted && <span className="mt-1 block text-sm font-normal text-soft"><T k="table.predicted" /></span>}</Fact>
        <Fact k="el.period">{e.period}</Fact>
        <Fact k="el.group">{e.group ?? <T k="el.noGroup" />}</Fact>
      </dl>
      <section>
        <h3 className="text-xl"><T k="atom.panel" /></h3>
        <div className="mt-2 grid items-center gap-4 sm:grid-cols-2"><AtomShells e={e} /><AtomFacts e={e} /></div>
        <a href="#/atoms" className="btn mt-3"><T k="atom.open" /></a>
      </section>
      <dl><Fact k="el.flame"><Flame id={e.flame} /></Fact></dl>
      <section>
        <h3 className="text-xl"><T k={e.n >= 99 ? 'el.about' : 'el.uses'} /></h3>
        <ul className="mt-2 grid gap-2">{e.uses.map((u) => <li key={u.en} className="rounded-2xl border-[1.5px] border-line px-4 py-3 text-lg"><B v={u} /></li>)}</ul>
      </section>
      <section>
        <h3 className="text-xl"><T k="el.molecules" /></h3>
        {mols.length ? (
          <div className="mt-2 flex flex-wrap gap-2">{mols.map((m) => <a key={m.id} href={`#/molecules/${m.id}`} className="btn"><B v={m.name} /><Formula f={m.display} className="text-soft" /></a>)}</div>
        ) : <p className="mt-2"><T k="el.noMolecules" /></p>}
      </section>
      <DeepSwitch />
      {secret && <SecretParts s={secret} />}
      {deep && (
        <dl className="grid gap-3">
          <Fact k="el.config"><Config text={e.config} /><Hint k="el.configHint" /></Fact>
          <Fact k="el.valence">{e.valence ?? <T k="common.noData" />}<Hint k={e.valence ? 'el.valenceHint' : 'el.valenceOther'} /></Fact>
          <Fact k="el.mass">{e.massNumberOnly ? <T k="el.massNumber" vars={{ n: e.mass }} /> : e.mass}</Fact>
          <Fact k="el.electronegativity">{e.en ?? <T k="common.noData" />}<Hint k="el.enHint" /></Fact>
        </dl>
      )}
      <div className="flex flex-wrap gap-2">
        <KnowButton topic="elements" id={String(e.n)} />
      </div>
    </Panel>
  )
}
export const Hint = ({ k }: { k: UiKey }) => <span className="mt-1 block text-base font-normal text-soft"><T k={k} /></span>
export const Flame = ({ id }: { id: string | null }) => id ? (
  <span className="row flex items-center gap-3">
    <svg aria-hidden="true" width="26" height="34" viewBox="0 0 26 34" className="shrink-0"><path d="M13 1c2 7 11 11 11 20a11 11 0 0 1-22 0c0-5 3-7 4-11 2 2 3 4 3 6 3-4 5-9 4-15z" fill={FLAME_COLOR[id]} stroke="#14213d" strokeWidth="1.2" /></svg>
    <T k={`flame.${id}` as UiKey} />
  </span>
) : <T k="flame.none" />
