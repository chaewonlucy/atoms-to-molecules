import { useEffect } from 'react'
import { formulas, geometryLinks, moleculeById, t, termById, unitById, units, type Bi, type Term } from '../lib/content'
import { useStore } from '../lib/store'
import { B, Icon, KnowButton, Page, Roman, RomanSwitch, Speak, T, VoiceNotice } from '../components/ui'
import { WordParts } from '../components/Reading'
import Figure from '../components/Figure'
import TermFigure from '../components/TermFigure'

const grade = (band: string) => (/^[\d–-]+$/.test(band) ? t('geo.grade', { n: band }) : t('geo.gradeHigh'))

export function GeometryList() {
  const known = useStore((s) => s.known.terms)
  return (
    <Page title={t('geo.title')} hint={t('geo.hint')} side={<a className="btn btn-main" href="#/geometry/formulas"><T k="geo.formulas" /></a>}>
      {[1, 2, 3, 4].map((level) => (
        <section key={level}>
          <h2 className="mb-3 text-2xl"><T k="common.level" vars={{ n: level }} /></h2>
          <div className="grid gap-3 md:grid-cols-3">
            {units.filter((u) => u.level === level).map((u) => (
              <a key={u.id} href={`#/geometry/${u.id}`} className="card flex flex-col justify-between gap-4 hover:border-navy">
                <span className="text-xl font-extrabold leading-tight"><B v={u.title} /></span>
                <span className="flex items-end justify-between gap-2 text-soft"><B v={grade(u.gradeBand)} /><span className="tabular-nums">{u.termIds.filter((x) => known.includes(x)).length} / {u.termIds.length}</span></span>
              </a>
            ))}
          </div>
        </section>
      ))}
    </Page>
  )
}

export function GeometryUnit({ id, focus }: { id: string; focus?: string }) {
  const u = unitById.get(id)
  useEffect(() => { if (focus) document.getElementById(`term-${focus}`)?.scrollIntoView({ block: 'center' }) }, [focus])
  if (!u) return <Page title={t('notFound.title')} back="#/geometry">{null}</Page>
  return (
    <Page title={u.title} back="#/geometry" side={<a className="btn btn-main" href={`#/quiz/geometry/${id}`}><T k="geo.quiz" /></a>}>
      <VoiceNotice />
      <section className="card">
        <h2 className="text-xl"><T k="geo.goals" /></h2>
        <ul className="mt-2 grid gap-2 text-lg">{u.goals.map((g) => <li key={g.en} className="row flex gap-2"><span className="mt-1 text-good"><Icon name="check" /></span><B v={g} /></li>)}</ul>
      </section>
      <div className="grid gap-4 lg:grid-cols-2">
        {u.lessons.map((l) => (
          <article key={l.id} className="card grid content-start gap-3">
            <h2 className="text-2xl"><B v={l.title} /></h2>
            {l.figure && <Figure id={l.figure} />}
            {l.formula && <Rule v={l.formula} />}
            {l.body.map((p) => <p key={p.en} className="text-lg"><B v={p} /></p>)}
          </article>
        ))}
      </div>
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl"><T k="geo.words" /></h2><RomanSwitch /></div>
        <div className="grid gap-4 md:grid-cols-2">{u.termIds.map((x) => <TermCard key={x} term={termById.get(x)!} on={x === focus} />)}</div>
      </section>
    </Page>
  )
}

/** A formula, set apart from the text. */
const Rule = ({ v }: { v: Bi }) => <p className="rounded-2xl border-[1.5px] border-[#b9a5f3] bg-[#f3eeff] p-3 text-xl font-extrabold"><B v={v} /></p>

/** Every area and volume rule in one place. */
export const Formulas = () => (
  <Page title={t('geo.formulas')} hint={t('geo.formulasHint')} back="#/geometry">
    <div className="grid gap-4 lg:grid-cols-2">
      {formulas.map((l) => (
        <article key={l.id} data-formula={l.id} className="card grid content-start gap-3">
          <h2 className="text-2xl"><B v={l.title} /></h2>
          {l.figure && <Figure id={l.figure} />}
          <Rule v={l.formula} />
          <a className="btn justify-self-start" href={`#/geometry/${l.unitId}`}><T k="geo.toLesson" /></a>
        </article>
      ))}
    </div>
  </Page>
)

function TermCard({ term, on }: { term: Term; on: boolean }) {
  const mols = [...geometryLinks.values()].filter((l) => l.termIds.includes(term.id)).map((l) => moleculeById.get(l.moleculeId)!)
  return (
    <article id={`term-${term.id}`} className={`card grid content-start gap-3 ${on ? '!border-navy' : ''}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-2xl"><span lang="en" className="block">{term.word.en}</span><span lang="ko" className="block text-xl text-navy">{term.word.ko}</span></h3>
        <Speak ko={term.word.ko} en={term.word.en} />
      </div>
      <Roman ko={term.word.ko} />
      <TermFigure term={term} />
      <p className="text-lg"><B v={term.definition} /></p>
      <p className="rounded-2xl bg-page p-3"><B v={term.example} /></p>
      {term.wordParts.length > 0 && <div><p className="mb-2 font-bold"><T k="common.wordSecret" /></p><WordParts parts={term.wordParts} /></div>}
      {term.parentNote && <div className="rounded-2xl border-[1.5px] border-[#9fd3b7] bg-[#ecf9f1] p-3"><p className="font-bold"><T k="geo.parent" /></p><p className="mt-1"><B v={term.parentNote} /></p></div>}
      {mols.length > 0 && <div><p className="mb-2 font-bold"><T k="geo.fromMolecules" /></p><div className="flex flex-wrap gap-2">{mols.map((m) => <a key={m.id} href={`#/molecules/${m.id}`} className="btn"><B v={m.name} /></a>)}</div></div>}
      <div><KnowButton topic="terms" id={term.id} /></div>
    </article>
  )
}
