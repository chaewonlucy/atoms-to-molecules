import { useState } from 'react'
import { elementByNumber, elementBySymbol, elements, moleculeById, secrets, t, wordById, type UiKey } from '../lib/content'
import { useStore } from '../lib/store'
import { AtomBall, B, DeepSwitch, Formula, Page, Roman, Speak, T, Tabs, useLabel } from '../components/ui'
import { SecretParts } from '../components/Reading'
import { AtomFacts, AtomShells, BondCount, SharedDots } from '../components/Atom'
import { HowMany } from './Molecules'
import { ElementTabs } from './Elements'

const PARTS = [{ id: 'proton', sign: '+', color: '#b3271f', where: 'nucleus' }, { id: 'neutron', sign: '0', color: '#4a5876', where: 'nucleus' }, { id: 'electron', sign: '−', color: '#2b62d9', where: 'shell' }] as const
const secret = (id: string) => secrets.find((s) => s.id === id)!
// Kept while the app is open, so coming back keeps the choice.
const memory = { n: 8, mol: 'water' }

export default function Atoms() {
  const [n, setN] = useState(memory.n)
  const [mol, setMol] = useState(memory.mol)
  Object.assign(memory, { n, mol })
  const deep = useStore((s) => s.deep)
  const label = useLabel()
  const e = elementByNumber.get(n)!, m = moleculeById.get(mol)!
  return (
    <Page title={t('atom.title')} hint={t('atom.hint')} side={<ElementTabs here="atoms" />}>
      <section>
        <h2 className="mb-3 text-2xl"><T k="atom.parts" /></h2>
        <div className="grid gap-4 md:grid-cols-3">
          {PARTS.map((p) => {
            const w = wordById.get(p.id)!
            return (
              <article key={p.id} className="card grid content-start gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <AtomBall color={p.color} size={48}>{p.sign}</AtomBall>
                  <h3 className="flex-1 basis-28 text-2xl"><B v={w.word} /></h3>
                  <Speak ko={w.word.ko} en={w.word.en} />
                </div>
                <Roman ko={w.word.ko} />
                <p className="font-bold"><T k={`atom.charge.${p.id}` as UiKey} /></p>
                <p className="text-soft"><T k={`atom.where.${p.where}`} /></p>
                <p className="text-lg"><T k={`atom.job.${p.id}` as UiKey} /></p>
                <SecretParts s={secret(p.id)} />
              </article>
            )
          })}
        </div>
      </section>

      <section className="card grid gap-4">
        <h2 className="text-2xl"><T k="atom.explore" /></h2>
        <p className="text-soft"><T k="atom.exploreHint" /></p>
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-10" role="group" aria-label={label(t('atom.explore'))}>
          {elements.slice(0, 20).map((x) => <button key={x.n} type="button" className="btn !px-1" aria-pressed={x.n === n} aria-label={`${x.n} ${label(x.name)}`} onClick={() => setN(x.n)}>{x.symbol}</button>)}
        </div>
        <div className="grid items-center gap-5 md:grid-cols-2">
          <div><AtomShells e={e} className="w-full max-w-80" /><p className="mt-2 text-center text-sm text-soft"><T k="shell.legend" /></p></div>
          <div className="grid gap-3">
            <a href={`#/elements/${e.n}`} className="justify-self-start text-3xl font-extrabold text-navy underline underline-offset-4" aria-live="polite"><B v={e.full} /></a>
            <AtomFacts e={e} />
          </div>
        </div>
      </section>

      <section className="card grid gap-3 text-lg">
        <h2 className="text-2xl"><T k="shell.title" /></h2>
        <p><T k="shell.rule1" /></p><p><T k="shell.rule2" /></p><p><T k="shell.rule3" /></p>
        <p className="text-base text-soft"><T k="shell.note" /></p>
        <DeepSwitch />
        {deep && <p><T k="shell.deep" /></p>}
      </section>

      <section>
        <h2 className="mb-2 text-2xl"><T k="shell.why" /></h2>
        <p className="mb-4 max-w-prose text-lg"><T k="shell.whyText" /></p>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {['H', 'Cl', 'O', 'N', 'C', 'Ne'].map((s) => {
            const x = elementBySymbol.get(s)!
            return <article key={s} className="card !p-3"><AtomShells e={x} className="w-full max-w-44" /><p className="mt-2 font-bold"><BondCount e={x} /></p></article>
          })}
        </div>
        <p className="mt-3 text-soft"><T k="shell.limit" /></p>
      </section>

      <section className="card grid gap-4">
        <h2 className="text-2xl"><T k="shell.try" /></h2>
        <p className="text-soft"><T k="shell.tryHint" /></p>
        <Tabs label={t('shell.try')} value={mol} onChange={setMol} items={['hydrogen', 'oxygen', 'nitrogen', 'hydrogen-chloride', 'water', 'ammonia', 'methane', 'carbon-dioxide'].map((id) => ({ id, label: moleculeById.get(id)!.name }))} />
        <SharedDots id={mol} label={label(m.name)} />
        <div className="grid gap-3 text-lg" aria-live="polite">
          <p className="text-2xl font-extrabold"><B v={m.name} /> <Formula f={m.display} className="text-navy" /></p>
          <HowMany m={m} />
        </div>
        <p className="text-sm text-soft"><T k="join.figure" /></p>
        <a className="btn justify-self-start" href={`#/molecules/${mol}`}><T k="shell.toMolecule" /></a>
      </section>

      <section className="grid gap-4">
        <h2 className="text-2xl"><T k="shell.words" /></h2>
        <div className="grid gap-4 md:grid-cols-2">
          {['nucleus', 'covalent-bond'].map((id) => {
            const s = secret(id)
            return (
              <article key={id} className="card grid content-start gap-3">
                <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="text-2xl"><B v={s.word} /></h3><Speak ko={s.word.ko} en={s.word.en} /></div>
                <p><B v={s.text} /></p>
                <SecretParts s={s} />
              </article>
            )
          })}
        </div>
        <div className="rounded-2xl border-[1.5px] border-[#9fd3b7] bg-[#ecf9f1] p-4"><p className="font-bold"><T k="geo.parent" /></p><p className="mt-1"><T k="shell.parent" /></p></div>
      </section>
    </Page>
  )
}
