import { useMemo, useState } from 'react'
import { elementBySymbol, t, unitById, type UiKey } from '../lib/content'
import { ATOM_COLOR } from '../lib/colors'
import { buildQuiz, poolSize, shuffle, STAGES, type Question, type Range, type Setup, type Visual } from '../lib/quiz'
import { addScore, setKnown, setMissed, type Subject } from '../lib/store'
import { speak, useVoiceStatus } from '../lib/speech'
import { AtomBall, B, Formula, Icon, Page, Speak, Switch, T, Tabs, useLabel } from '../components/ui'
import Model3D from '../components/Model3D'

const RANGES: Range[] = ['mix', 'elements', 'molecules', 'korean', 'geometry']

export default function Quiz({ range, stage }: { range?: string; stage?: string }) {
  const unit = range === 'geometry' && stage ? unitById.get(stage) : undefined
  const first = RANGES.includes(range as Range) ? (range as Range) : 'mix'
  const [setup, setSetup] = useState<Setup>({ range: first, stage: unit ? unit.id : STAGES[first][0].id, count: unit ? 'all' : 10, deep: false })
  const [run, setRun] = useState<Question[] | null>(null)
  const sound = useVoiceStatus() !== 'none'
  const size = useMemo(() => poolSize(setup, sound), [setup, sound])
  if (run) return <QuizRun questions={run} onQuit={() => setRun(null)} again={() => setRun(buildQuiz(setup, sound))} />

  const stages = [...(unit ? [{ id: unit.id, label: unit.title }] : []), ...STAGES[setup.range]].filter((s) => setup.range === 'geometry' || s.id !== unit?.id)
  return (
    <Page title={t('quiz.title')} back={unit ? `#/geometry/${unit.id}` : undefined}>
      <div className="card grid gap-6">
        <section><h2 className="mb-2 text-xl"><T k="quiz.range" /></h2><Tabs label={t('quiz.range')} value={setup.range} onChange={(r) => setSetup({ ...setup, range: r, stage: STAGES[r][0].id })} items={RANGES.map((r) => ({ id: r, label: t(`quiz.r.${r}`) }))} /></section>
        <section><h2 className="mb-2 text-xl"><T k="quiz.stage" /></h2><Tabs label={t('quiz.stage')} value={setup.stage} onChange={(s) => setSetup({ ...setup, stage: s })} items={stages} /></section>
        <section><h2 className="mb-2 text-xl"><T k="quiz.count" /></h2><Tabs label={t('quiz.count')} value={String(setup.count)} onChange={(c) => setSetup({ ...setup, count: c === 'all' ? 'all' : (Number(c) as 10 | 20) })} items={[{ id: '10', label: { en: '10', ko: '10' } }, { id: '20', label: { en: '20', ko: '20' } }, { id: 'all', label: { en: `${t('common.all').en} (${size})`, ko: `${t('common.all').ko} (${size})` } }]} /></section>
        {['elements', 'molecules', 'mix'].includes(setup.range) && <Switch on={setup.deep} onChange={(deep) => setSetup({ ...setup, deep })}><T k="quiz.deep" /></Switch>}
        <button type="button" className="btn btn-main !min-h-16 text-xl" onClick={() => setRun(buildQuiz(setup, sound))}><T k="quiz.start" /></button>
      </div>
    </Page>
  )
}

const SUBJECTS: { id: Subject; k: UiKey }[] = [{ id: 'science', k: 'quiz.science' }, { id: 'korean', k: 'quiz.koreanScore' }, { id: 'math', k: 'quiz.math' }]

export function QuizRun({ questions, onQuit, again, review = false }: { questions: Question[]; onQuit: () => void; again?: () => void; review?: boolean }) {
  const [at, setAt] = useState(0)
  const [log, setLog] = useState<{ subject: Subject; right: boolean }[]>([])
  const q = questions[at]
  const answered = (right: boolean) => {
    setLog((l) => [...l, { subject: q.subject, right }])
    addScore(q.subject, right)
    if (right && q.learn) setKnown(q.learn.topic, q.learn.id, true)
    if (!right) setMissed(q, true); else if (review) setMissed(q, false)
  }
  if (!q) return (
    <Page title={t('quiz.done')}>
      <div className="card grid gap-4">
        <h2 className="text-xl"><T k="quiz.firstTry" /></h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {SUBJECTS.map((s) => { const l = log.filter((x) => x.subject === s.id); return <div key={s.id} data-score={s.id} className="rounded-2xl bg-page p-4"><T k={s.k} className="font-bold" /><p className="mt-1 text-3xl font-extrabold tabular-nums">{l.length ? `${l.filter((x) => x.right).length} / ${l.length}` : <span className="text-base font-medium text-soft"><T k="quiz.notAsked" /></span>}</p></div> })}
        </div>
        <div className="flex flex-wrap gap-3">
          {again && <button type="button" className="btn btn-main" onClick={() => { again(); setAt(0); setLog([]) }}><T k="quiz.again" /></button>}
          <button type="button" className="btn" onClick={onQuit}><T k="common.back" /></button>
          {!review && <a className="btn" href="#/review"><T k="quiz.goReview" /></a>}
        </div>
      </div>
    </Page>
  )
  return (
    <div className="mx-auto grid max-w-2xl grid-cols-[minmax(0,1fr)] gap-4">
      <div className="flex items-center justify-between gap-3"><b><T k="quiz.progress" vars={{ i: at + 1, n: questions.length }} /></b><button type="button" className="btn" onClick={onQuit}><Icon name="close" /><T k="quiz.quit" /></button></div>
      <div aria-hidden="true" className="h-3 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-good" style={{ width: `${(at / questions.length) * 100}%` }} /></div>
      <Ask key={`${at}-${q.type}-${q.id}`} q={q} onFirst={answered} onNext={() => { setAt(at + 1); window.scrollTo(0, 0) }} last={at === questions.length - 1} />
    </div>
  )
}

function Ask({ q, onFirst, onNext, last }: { q: Question; onFirst: (right: boolean) => void; onNext: () => void; last: boolean }) {
  const [state, setState] = useState<'open' | 'retry' | 'done'>('open')
  const [missedOnce, setMissedOnce] = useState(false)
  // Only the first try counts for the score. After that, keep trying until it is right.
  const attempt = (right: boolean) => {
    if (state === 'done') return
    if (state === 'open') onFirst(right)
    if (!right) setMissedOnce(true)
    setState(right ? 'done' : 'retry')
  }
  const done = state === 'done'
  return (
    <div className="card grid grid-cols-[minmax(0,1fr)] gap-5" data-question={q.type} data-qid={q.id}>
      <h1 className="text-2xl"><B v={q.prompt} /></h1>
      {q.visual && <Look v={q.visual} filled={done && q.kind === 'choice' ? q.answer : null} />}
      {q.kind === 'choice' && <Choice q={q} done={done} attempt={attempt} />}
      {q.kind === 'build' && <Build q={q} done={done} attempt={attempt} />}
      {q.kind === 'blocks' && <Blocks q={q} done={done} attempt={attempt} />}
      {q.kind === 'match' && <Match q={q} done={done} attempt={attempt} />}
      <div aria-live="polite">
        {state === 'retry' && <p className="rounded-2xl bg-[#fff0dc] p-4 text-lg font-bold"><T k="quiz.almost" /></p>}
        {done && (
          <div className="grid gap-3 rounded-2xl bg-[#dff6e8] p-4">
            <p className="text-lg font-bold"><T k={missedOnce ? 'quiz.rightRetry' : 'quiz.right'} /></p>
            <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-lg"><B v={q.explain} /></p>{q.say && <Speak {...q.say} />}</div>
          </div>
        )}
      </div>
      {done && <button type="button" autoFocus className="btn btn-main !min-h-14 text-lg" onClick={onNext}><T k={last ? 'quiz.finish' : 'quiz.nextQ'} /></button>}
    </div>
  )
}

function Look({ v, filled }: { v: Visual; filled: string | null }) {
  switch (v.kind) {
    case 'big': return <p className="py-3 text-center text-6xl font-extrabold text-navy">{v.text}</p>
    case 'name': return <p className="py-3 text-center text-4xl font-extrabold text-navy"><B v={v.name} /></p>
    case 'formula': return <p className="py-3 text-center text-6xl font-extrabold text-navy"><Formula f={v.formula} /></p>
    case 'model': return <Model3D id={v.id} hideName height="h-64" />
    case 'audio': return <div className="flex justify-center gap-3 py-3"><button type="button" className="btn btn-main !min-h-20 !px-8 text-xl" onClick={() => speak(v.ko)}><Icon name="sound" size={34} /><T k="quiz.play" /></button></div>
    case 'sentence': return <div className="grid gap-3 py-2"><p lang="ko" className="text-2xl font-bold leading-relaxed">{v.before}<span className="mx-1 inline-block min-w-20 border-b-4 border-navy text-center text-navy">{filled ?? '\u00a0'}</span>{v.after}</p><EnglishHint text={v.en} show={filled !== null} /></div>
  }
}
/** The English sentence contains the answer, so it stays hidden until the learner asks for it or gets it right. */
function EnglishHint({ text, show }: { text: string; show: boolean }) {
  const [open, setOpen] = useState(false)
  if (open || show) return <p lang="en" className="text-lg text-soft">{text}</p>
  return <button type="button" data-hint className="btn justify-self-start" onClick={() => setOpen(true)}><T k="quiz.showEnglish" /></button>
}
interface Play<K extends Question['kind']> { q: Extract<Question, { kind: K }>; done: boolean; attempt: (right: boolean) => void }

function Choice({ q, done, attempt }: Play<'choice'>) {
  const [wrong, setWrong] = useState<string[]>([])
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {q.options.map((o) => {
        const right = done && o.key === q.answer, no = wrong.includes(o.key)
        return (
          <button key={o.key} type="button" data-key={o.key} disabled={done || no} lang={o.korean ? 'ko' : undefined}
            onClick={() => { if (o.key !== q.answer) setWrong([...wrong, o.key]); attempt(o.key === q.answer) }}
            className={`btn !min-h-16 text-lg ${right ? '!border-good !bg-[#dff6e8] !opacity-100' : ''}`}>{right && <Icon name="check" />}{no && <Icon name="close" />}<B v={o.label} /></button>
        )
      })}
    </div>
  )
}

function Build({ q, done, attempt }: Play<'build'>) {
  const [n, setN] = useState<Record<string, number>>({})
  const [hint, setHint] = useState(false)
  const label = useLabel()
  const add = (s: string, d: number) => setN({ ...n, [s]: Math.max(0, Math.min(20, (n[s] ?? 0) + d)) })
  const total = Object.values(n).reduce((a, b) => a + b, 0)
  return (
    <div className="grid gap-4">
      <p><T k="quiz.buildHint" /></p>
      <div className="flex min-h-20 flex-wrap items-center justify-center gap-1.5 rounded-2xl bg-sky p-3">{q.tray.flatMap((s) => Array.from({ length: n[s] ?? 0 }, (_, i) => <AtomBall key={s + i} color={ATOM_COLOR[s]} size={s === 'H' ? 36 : 46}>{s}</AtomBall>))}</div>
      <div className="grid gap-2 sm:grid-cols-2">
        {q.tray.map((s) => { const name = elementBySymbol.get(s)!.name; return (
          <div key={s} className="flex items-center gap-2 rounded-2xl border-[1.5px] border-line p-2">
            <AtomBall color={ATOM_COLOR[s]} size={40}>{s}</AtomBall><span className="min-w-0 flex-1 font-bold leading-tight"><B v={name} /></span>
            <button type="button" className="btn !px-2" disabled={done || !n[s]} aria-label={label(t('quiz.removeAtom', { atom: name }))} onClick={() => add(s, -1)}><Icon name="minus" /></button>
            <b className="w-6 text-center text-xl tabular-nums" aria-live="polite">{n[s] ?? 0}</b>
            <button type="button" className="btn !px-2" data-add={s} disabled={done} aria-label={label(t('quiz.addAtom', { atom: name }))} onClick={() => add(s, 1)}><Icon name="plus" /></button>
          </div>
        ) })}
      </div>
      {!done && <div className="flex flex-wrap items-center gap-3"><button type="button" className="btn btn-main" data-check disabled={!total} onClick={() => attempt(q.tray.every((s) => (n[s] ?? 0) === (q.target[s] ?? 0)))}><T k="quiz.check" /></button>
        {hint ? <Formula f={q.formula} className="text-3xl font-extrabold" /> : <button type="button" className="btn" onClick={() => setHint(true)}><T k="quiz.showFormula" /></button>}</div>}
    </div>
  )
}

function Blocks({ q, done, attempt }: Play<'blocks'>) {
  const [used, setUsed] = useState<number[]>([])
  const tile = 'btn !min-h-16 !min-w-16 !border-[#e5c56a] !bg-[#fff8e1] text-3xl !font-extrabold'
  const size = [...q.answer].length
  return (
    <div className="grid gap-4" lang="ko">
      <div className="flex min-h-22 flex-wrap items-center justify-center gap-2 rounded-2xl bg-sky p-3">
        {Array.from({ length: size }, (_, i) => used[i] === undefined ? <span key={i} aria-hidden="true" className="h-16 w-16 rounded-2xl border-2 border-dashed border-[#8a9bb3]" /> : <button key={i} type="button" disabled={done} className={`${tile} disabled:!opacity-100`} onClick={() => setUsed(used.filter((_, j) => j !== i))}>{q.blocks[used[i]]}</button>)}
      </div>
      {!done && <>
        <div className="flex flex-wrap justify-center gap-2">{q.blocks.map((b, i) => <button key={i} type="button" data-block={b} className={tile} disabled={used.includes(i) || used.length >= size} onClick={() => setUsed([...used, i])}>{b}</button>)}</div>
        <div className="flex gap-3"><button type="button" data-check className="btn btn-main" disabled={used.length !== size} onClick={() => { const right = used.map((i) => q.blocks[i]).join('') === q.answer; attempt(right); if (!right) setUsed([]) }}><T k="quiz.check" /></button><button type="button" className="btn" disabled={!used.length} onClick={() => setUsed([])}><T k="quiz.clear" /></button></div>
      </>}
    </div>
  )
}

function Match({ q, done, attempt }: Play<'match'>) {
  const [right] = useState(() => shuffle(q.pairs))
  const [pickd, setPickd] = useState<string | null>(null)
  const [made, setMade] = useState<string[]>([])
  const tap = (id: string) => {
    if (!pickd) return
    setPickd(null)
    if (id !== pickd) { attempt(false); return }
    const all = [...made, id]
    setMade(all)
    if (all.length === q.pairs.length) attempt(true)
  }
  const num = (id: string) => made.includes(id) && <span className="rounded-full bg-good px-2 text-sm text-white">{made.indexOf(id) + 1}</span>
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="grid gap-3">{q.pairs.map((p) => <button key={p.id} type="button" lang="en" data-en={p.id} className="btn !min-h-16 text-lg" aria-pressed={pickd === p.id} disabled={done || made.includes(p.id)} onClick={() => setPickd(p.id)}>{num(p.id)}{p.en}</button>)}</div>
      <div className="grid gap-3">{right.map((p) => <button key={p.id} type="button" lang="ko" data-ko={p.id} className="btn !min-h-16 text-lg" disabled={done || made.includes(p.id) || !pickd} onClick={() => tap(p.id)}>{num(p.id)}{p.ko}</button>)}</div>
    </div>
  )
}
