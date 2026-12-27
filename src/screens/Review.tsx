import { useState } from 'react'
import { t, type UiKey } from '../lib/content'
import { makeQuestion, shuffle, type Question } from '../lib/quiz'
import { resetRecord, useStore, type Subject } from '../lib/store'
import { B, Page, T } from '../components/ui'
import { QuizRun } from './Quiz'

const SUBJECTS: { id: Subject; k: UiKey }[] = [{ id: 'science', k: 'quiz.science' }, { id: 'korean', k: 'quiz.koreanScore' }, { id: 'math', k: 'quiz.math' }]

export default function Review() {
  const missed = useStore((s) => s.missed), scores = useStore((s) => s.scores), tricky = useStore((s) => s.tricky)
  const [run, setRun] = useState<Question[] | null>(null)
  const [asking, setAsking] = useState(false)
  if (run) return <QuizRun review questions={run} onQuit={() => setRun(null)} />
  const ready = missed.map(makeQuestion).filter((q): q is Question => !!q)
  return (
    <Page title={t('review.title')} hint={t('review.hint')}>
      <section className="card grid gap-4">
        {ready.length ? (
          <>
            <button type="button" className="btn btn-main !min-h-16 text-xl" onClick={() => setRun(shuffle(ready))}><T k="review.start" vars={{ n: ready.length }} /></button>
            <ul className="grid gap-2">{ready.map((q) => <li key={q.type + q.id} className="rounded-2xl bg-page px-4 py-3"><B v={q.prompt} />{q.visual?.kind === 'big' && <b className="ml-2 text-xl">{q.visual.text}</b>}{q.visual?.kind === 'name' && <b className="mt-1 block"><B v={q.visual.name} /></b>}</li>)}</ul>
          </>
        ) : <p className="text-lg"><T k="review.empty" /></p>}
      </section>
      <section className="card">
        <h2 className="text-xl"><T k="review.score" /></h2><p className="mt-1 text-soft"><T k="quiz.firstTry" /></p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">{SUBJECTS.map((s) => <div key={s.id} data-score={s.id} className="rounded-2xl bg-page p-4"><T k={s.k} className="font-bold" /><p className="mt-1 text-3xl font-extrabold tabular-nums">{scores[s.id].total ? `${scores[s.id].right} / ${scores[s.id].total}` : <span className="text-base font-medium text-soft"><T k="review.noScore" /></span>}</p></div>)}</div>
      </section>
      <section className="card flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-xl"><T k="review.tricky" /></h2><p className="mt-1"><T k="review.trickyCount" vars={{ n: tricky.length }} /></p></div>
        {tricky.length > 0 && <a className="btn" href="#/cards/tricky"><T k="review.openCards" /></a>}
      </section>
      {asking ? (
        <section className="card grid gap-3"><p className="text-lg font-bold"><T k="review.resetAsk" /></p><div className="flex gap-3"><button type="button" className="btn" onClick={() => setAsking(false)}><T k="review.resetNo" /></button><button type="button" className="btn !border-warn text-warn" onClick={() => { resetRecord(); setAsking(false) }}><T k="review.resetYes" /></button></div></section>
      ) : <button type="button" className="btn justify-self-start" onClick={() => setAsking(true)}><T k="review.reset" /></button>}
    </Page>
  )
}
