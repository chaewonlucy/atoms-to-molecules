import { useMemo, useState } from 'react'
import {
  elementBySymbol, geometryLinks, homeItems, isomersOf, molarMass, moleculeById, molecules, secretFor, t, termById, type Molecule, type UiKey,
} from '../lib/content'
import { ATOM_COLOR } from '../lib/colors'
import { emptyPlaces, dotDrawing, extraBonds, levelReason, midSentence } from '../lib/atoms'
import { useStore } from '../lib/store'
import { AtomShells, BondCount, FullShells, SharedDots } from '../components/Atom'
import { AtomBall, B, DeepSwitch, Fact, Formula, Icon, KnowButton, Page, Roman, Speak, T, Tabs, useLabel } from '../components/ui'
import { SecretParts } from '../components/Reading'
import Model3D, { bondCounts, structureSource } from '../components/Model3D'
import { Hint } from './Elements'

// Kept while the app is open, so coming back from a molecule keeps the search.
const memory = { q: '', el: 'all', level: 'all' }
const fold = (s: string) => s.toLowerCase().normalize('NFKC').replace(/[\s()-]/g, '')
const SYMBOLS = ['H', 'C', 'N', 'O', 'P', 'S', 'Cl', 'Br']

export function MoleculeList() {
  const [q, setQ] = useState(memory.q)
  const [el, setEl] = useState(memory.el)
  const [level, setLevel] = useState(memory.level)
  Object.assign(memory, { q, el, level })
  const label = useLabel()
  const found = useMemo(() => {
    const f = fold(q)
    return molecules.filter((m) => (level === 'all' || m.level === Number(level)) && (el === 'all' || el in m.atoms)
      && (!f || [m.full.en, m.full.ko, m.formula, m.display].some((x) => fold(x).includes(f))))
  }, [q, el, level])
  return (
    <Page title={t('mol.title')}>
      <label className="grid max-w-xl gap-2 font-bold">
        <T k="common.search" />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={label(t('mol.searchHint'))} className="min-h-12 w-full rounded-[0.9rem] border-[1.5px] border-[#8a9bb3] bg-white px-4 text-lg font-medium placeholder:text-soft" />
      </label>
      <Tabs label={t('quiz.stage')} value={level} onChange={setLevel} items={[{ id: 'all', label: t('common.all') }, ...[1, 2, 3, 4, 5].map((n) => ({ id: String(n), label: t('common.level', { n }) }))]} />
      <div>
        <h2 className="text-lg"><T k="mol.filter" /></h2>
        <div className="mt-2"><Tabs label={t('mol.filter')} value={el} onChange={setEl} items={[{ id: 'all', label: t('common.all') }, ...SYMBOLS.map((s) => ({ id: s, label: { en: `${s} · ${elementBySymbol.get(s)!.name.en}`, ko: `${s} · ${elementBySymbol.get(s)!.name.ko}` } }))]} /></div>
      </div>
      <section className="rounded-2xl border-[1.5px] border-[#9db7e6] bg-[#eaf1ff] p-4"><h2 className="text-lg"><T k="lv.intro" /></h2><p className="mt-1"><T k="lv.introText" /></p></section>
      <p className="font-bold" aria-live="polite"><T k={found.length ? 'mol.count' : 'mol.empty'} vars={{ n: found.length }} /></p>
      {[1, 2, 3, 4, 5].map((n) => {
        const list = found.filter((m) => m.level === n)
        return list.length > 0 && (
          <section key={n}>
            <h2 className="text-2xl"><LevelName n={n} /></h2>
            <p className="mb-3 mt-1 max-w-prose text-soft"><T k={`lv.${n}.rule` as UiKey} /></p>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">{list.map((m) => <MoleculeCard key={m.id} m={m} />)}</div>
          </section>
        )
      })}
    </Page>
  )
}

function MoleculeCard({ m }: { m: Molecule }) {
  const known = useStore((s) => s.known.molecules.includes(m.id))
  return (
    <a href={`#/molecules/${m.id}`} data-molecule={m.id} className="card flex min-h-36 flex-col justify-between gap-3 !p-4 hover:border-navy">
      <span className="flex items-start justify-between gap-2">
        <Formula f={m.display} className="text-2xl font-extrabold text-navy" />
        {known && <span className="text-good"><Icon name="check" /></span>}
      </span>
      <span className="text-lg font-bold leading-tight [overflow-wrap:anywhere]"><B v={m.name} /></span>
      <span className="flex flex-wrap gap-1">{Object.keys(m.atoms).map((s) => <AtomBall key={s} color={ATOM_COLOR[s]} size={26}>{s}</AtomBall>)}</span>
    </a>
  )
}

/** "Level 1: The simplest molecules" */
const LevelName = ({ n }: { n: number }) => {
  const level = t('common.level', { n }), name = t(`lv.${n}` as UiKey)
  return <B v={{ en: `${level.en}: ${name.en}`, ko: `${level.ko}: ${name.ko}` }} />
}

/** Says how the empty places decide the number of atoms or bonds. */
export function HowMany({ m }: { m: Molecule }) {
  const heavy = Object.keys(m.atoms).filter((s) => s !== 'H')
  const main = elementBySymbol.get(heavy[0] ?? 'H')!, n = emptyPlaces(main)!
  if (Object.keys(m.atoms).length === 1 && m.total === 2) return <p><T k={n === 1 ? 'join.pair1' : 'join.pair'} vars={{ name: midSentence(main.name), n }} /></p>
  if (heavy.length === 1 && m.atoms[heavy[0]] === 1) return <p><T k={n === 1 ? 'join.hydride1' : 'join.hydride'} vars={{ name: main.name, n }} /></p>
  return <p><T k="join.other" /></p>
}

function HowTheyJoin({ m }: { m: Molecule }) {
  const label = useLabel()
  const symbols = Object.keys(m.atoms), extra = extraBonds(m.id), drawn = dotDrawing(m.id) !== null
  return (
    <section className="card grid gap-4 text-lg" data-join={m.id}>
      <h2 className="text-xl"><T k="join.title" /></h2>
      <div className="grid gap-2">
        <h3><T k="join.step1" /></h3>
        {symbols.map((s) => <div key={s} className="flex items-center gap-3"><AtomShells e={elementBySymbol.get(s)!} className="w-24 shrink-0 !mx-0" /><p className="flex-1"><BondCount e={elementBySymbol.get(s)!} /></p></div>)}
        <p className="text-sm text-soft"><T k="shell.legend" /></p>
      </div>
      <div className="grid gap-2">
        <h3><T k="join.step2" /></h3>
        <HowMany m={m} />
        {drawn ? <><SharedDots id={m.id} label={label(m.name)} /><p className="text-sm text-soft"><T k="join.figure" /></p></> : <p><T k="join.big" /></p>}
      </div>
      <div className="grid gap-2">
        <h3><T k="join.step3" /></h3>
        <FullShells symbols={symbols.filter((s) => !extra.some((x) => x.symbol === s))} />
        {extra.map((x) => <p key={x.symbol}><T k="join.more" vars={{ name: elementBySymbol.get(x.symbol)!.name, n: x.bonds, o: x.empty }} /></p>)}
        {m.id === 'ozone' && <p><T k="join.ozone" /></p>}
      </div>
      <a href="#/atoms" className="btn justify-self-start"><T k="atom.open" /></a>
    </section>
  )
}

const BONDS = ['single', 'double', 'triple'] as const
const BondIcon = ({ n }: { n: number }) => (
  <svg aria-hidden="true" width="44" height="24" viewBox="0 0 44 24" className="shrink-0">{Array.from({ length: n }, (_, i) => <rect key={i} x="2" y={12 - 2.5 + (i - (n - 1) / 2) * 8} width="40" height="5" rx="2.5" fill="#5b6b7f" />)}</svg>
)

export function MoleculeDetail({ id }: { id: string }) {
  const deep = useStore((s) => s.deep)
  const m = moleculeById.get(id)
  if (!m) return <Page title={t('notFound.title')} back="#/molecules">{null}</Page>
  const i = molecules.indexOf(m), prev = molecules[i - 1], next = molecules[i + 1]
  const bonds = bondCounts(id), sigma = bonds[0] + bonds[1] + bonds[2], pi = bonds[1] + 2 * bonds[2]
  const isomers = isomersOf(m), secret = secretFor(m.name.ko), geo = geometryLinks.get(id)
  const home = homeItems.filter((h) => h.type === 'molecule' && h.ref === id)
  return (
    <Page title={m.full} back="#/molecules" side={<Speak ko={m.name.ko} en={m.name.en} />}>
      <Roman ko={m.name.ko} />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
        <div className="grid gap-4 lg:sticky lg:top-4">
          <Model3D id={id} />
          {m.resonance && <p className="rounded-2xl border-[1.5px] border-[#9db7e6] bg-[#eaf1ff] p-4"><T k="mol.resonance" /></p>}
        </div>
        <div className="grid gap-5">
          <p className="text-xl"><B v={m.desc} /></p>
          <section className="rounded-2xl border-[1.5px] border-[#9db7e6] bg-[#eaf1ff] p-4">
            <h2 className="text-lg"><T k="lv.why" vars={{ n: m.level }} /></h2>
            <p className="mt-1 text-lg"><B v={levelReason(m).text} /></p>
            <p className="mt-2 text-soft"><LevelName n={m.level} />{' '}<T k={`lv.${m.level}.rule` as UiKey} /></p>
          </section>
          {m.hazards.length > 0 && (
            <section className="rounded-[1.25rem] border-2 border-[#e08a3e] bg-[#fff3e4] p-4">
              <h2 className="flex items-center gap-2 text-xl text-warn"><Icon name="warn" size={28} /><T k="mol.safety" /></h2>
              <ul className="mt-2 grid gap-1 font-bold">{m.hazards.map((h) => <li key={h}><T k={`hz.${h}` as UiKey} /></li>)}</ul>
              <p className="mt-2"><T k="mol.safetyRule" /></p>
            </section>
          )}
          <dl className="grid gap-3 min-[420px]:grid-cols-2">
            <Fact k="mol.formula"><Formula f={m.display} className="text-3xl" /></Fact>
            <Fact k="mol.atoms"><T k="mol.atomsTotal" vars={{ n: m.total }} /></Fact>
          </dl>
          <HowTheyJoin m={m} />
          <section className="card">
            <h2 className="text-xl"><T k="mol.build" /></h2>
            <p className="mt-1 text-soft"><T k="mol.buildHint" /></p>
            <ul className="mt-3 grid gap-2">
              {Object.entries(m.atoms).map(([s, n]) => (
                <li key={s} className="flex items-center gap-3 text-lg">
                  <AtomBall color={ATOM_COLOR[s]} size={44}>{s}</AtomBall>
                  <span className="flex-1 font-bold"><B v={{ en: `${elementBySymbol.get(s)!.name.en} (${t(`atomColor.${s}` as UiKey).en})`, ko: `${elementBySymbol.get(s)!.name.ko} (${t(`atomColor.${s}` as UiKey).ko})` }} /></span>
                  <b className="text-2xl tabular-nums">× {n}</b>
                </li>
              ))}
              {BONDS.map((b, k) => bonds[k] > 0 && (
                <li key={b} className="flex items-center gap-3 text-lg"><BondIcon n={k + 1} /><span className="flex-1 font-bold"><T k={`mol.${b}`} /></span><b className="text-2xl tabular-nums">× {bonds[k]}</b></li>
              ))}
            </ul>
            <p className="mt-3 text-soft"><T k="mol.covalent" /></p>
          </section>
          <section>
            <h2 className="text-xl"><T k="mol.elements" /></h2>
            <div className="mt-2 flex flex-wrap gap-2">{Object.keys(m.atoms).map((s) => <a key={s} href={`#/elements/${elementBySymbol.get(s)!.n}`} className="btn"><AtomBall color={ATOM_COLOR[s]} size={30}>{s}</AtomBall><B v={elementBySymbol.get(s)!.name} /></a>)}</div>
          </section>
          {geo && (
            <section className="rounded-[1.25rem] border-[1.5px] border-[#c3b1f5] bg-[#f4efff] p-4">
              <h2 className="row flex items-center gap-2 text-xl"><Icon name="geometry" /><T k="mol.geometry" /></h2>
              <p className="mt-2 text-lg"><B v={geo.text} /></p>
              <p className="mt-2 text-soft"><B v={geo.accuracy} /></p>
              <div className="mt-3 flex flex-wrap gap-2">{geo.termIds.map((x) => { const term = termById.get(x)!; return <a key={x} className="btn" href={`#/geometry/${term.unitId}/${x}`}><B v={term.word} /></a> })}</div>
            </section>
          )}
          {home.map((h) => <p key={h.id} className="card text-lg"><B v={h.text} /></p>)}
          <DeepSwitch />
          {secret && <SecretParts s={secret} />}
          {deep && (
            <dl className="grid gap-3">
              <Fact k="mol.molarMass">{molarMass(m)} g/mol<Hint k="mol.molarHint" /></Fact>
              <Fact k="mol.sigmaPi"><T k="mol.sigmaPiValue" vars={{ s: sigma, p: pi }} /><Hint k="mol.sigmaHint" /></Fact>
              <Fact k="mol.shape"><T k={`shape.${m.shape}` as UiKey} /></Fact>
              <Fact k="mol.polarity"><T k={`polar.${m.polarity}`} /></Fact>
              {m.groups.length > 0 && <Fact k="mol.groups"><span className="grid gap-1">{m.groups.map((g) => <T key={g} k={`group.${g}` as UiKey} />)}</span></Fact>}
              {isomers.length > 0 && <Fact k="mol.isomers"><Hint k="mol.isomersHint" /><span className="mt-2 flex flex-wrap gap-2">{isomers.map((x) => <a key={x.id} className="btn" href={`#/molecules/${x.id}`}><B v={x.name} /></a>)}</span></Fact>}
            </dl>
          )}
          <p className="text-sm text-soft"><T k={`mol.src.${structureSource(id)}` as UiKey} /></p>
          <div className="flex flex-wrap gap-2">
            <KnowButton topic="molecules" id={id} />
          </div>
          <div className="flex justify-between gap-3">
            {prev ? <a className="btn" href={`#/molecules/${prev.id}`}><Icon name="back" /><B v={prev.name} /></a> : <span />}
            {next && <a className="btn" href={`#/molecules/${next.id}`}><B v={next.name} /><Icon name="next" /></a>}
          </div>
        </div>
      </div>
    </Page>
  )
}
