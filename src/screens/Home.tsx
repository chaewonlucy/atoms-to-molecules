import { elements, molecules, roots, t, terms, words, type UiKey } from '../lib/content'
import { useStore, type Topic } from '../lib/store'
import { Icon, T, type IconName } from '../components/ui'

// A patchwork of colored panels, one per activity.
const PATCHES: { to: string; k: UiKey; hint: UiKey; icon: IconName; cls: string }[] = [
  { to: 'elements', k: 'nav.elements', hint: 'home.elementsHint', icon: 'elements', cls: 'bg-[#ffc93c] md:col-span-3' },
  { to: 'atoms', k: 'atom.title', hint: 'home.atomsHint', icon: 'atom', cls: 'bg-[#c5e59b] md:col-span-3' },
  { to: 'molecules', k: 'nav.molecules', hint: 'home.moleculesHint', icon: 'molecules', cls: 'bg-[#ffb3a6] md:col-span-3' },
  { to: 'korean/l1', k: 'home.korean', hint: 'home.koreanHint', icon: 'korean', cls: 'bg-[#a9e3c3] md:col-span-3' },
  { to: 'korean/roots', k: 'ko.roots', hint: 'home.rootsHint', icon: 'roots', cls: 'bg-[#ffe39a] md:col-span-3' },
  { to: 'geometry', k: 'nav.geometry', hint: 'home.geometryHint', icon: 'geometry', cls: 'bg-[#cdbcfb] md:col-span-3' },
  { to: 'quiz', k: 'nav.quiz', hint: 'home.quizHint', icon: 'quiz', cls: 'bg-[#a8d1ff] md:col-span-3' },
  { to: 'review', k: 'nav.review', hint: 'home.reviewHint', icon: 'review', cls: 'bg-[#f9c4e0] md:col-span-3' },
  { to: 'teacher', k: 'teacher.title', hint: 'home.teacherHint', icon: 'teacher', cls: 'bg-[#a5dfe3] col-span-2 md:col-span-6' },
]
const BARS: { topic: Topic; k: UiKey; total: number; color: string }[] = [
  { topic: 'elements', k: 'progress.elements', total: elements.length, color: '#b98500' },
  { topic: 'molecules', k: 'progress.molecules', total: molecules.length, color: '#c8412b' },
  { topic: 'words', k: 'progress.words', total: words.length, color: '#17804b' },
  { topic: 'roots', k: 'ko.roots', total: roots.length, color: '#a86400' },
  { topic: 'terms', k: 'progress.terms', total: terms.length, color: '#6b46c9' },
]

export default function Home() {
  const known = useStore((s) => s.known)
  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-3xl md:text-5xl"><T k="home.start" /></h1>
        <p className="mt-3 text-lg text-soft"><T k="app.tagline" /></p>
      </div>
      <div className="grid grid-cols-2 gap-1.5 overflow-hidden rounded-[1.75rem] md:grid-cols-6">
        {PATCHES.map((p) => (
          <a key={p.to} href={`#/${p.to}`} className={`flex min-h-40 flex-col justify-between gap-3 p-4 hover:brightness-95 focus-visible:-outline-offset-4 md:min-h-44 md:p-6 ${p.cls}`}>
            <Icon name={p.icon} size={38} />
            <span>
              <span className="block text-2xl font-extrabold leading-tight md:text-3xl"><T k={p.k} /></span>
              <span className="mt-2 block text-[0.95rem] leading-snug"><T k={p.hint} /></span>
            </span>
          </a>
        ))}
      </div>
      <section className="card">
        <h2 className="text-2xl"><T k="home.progress" /></h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          {BARS.map((b) => {
            const n = known[b.topic].length
            return (
              <div key={b.topic}>
                <div className="flex items-end justify-between gap-3 font-bold"><T k={b.k} /><span className="tabular-nums">{n} / {b.total}</span></div>
                <div className="mt-2 h-4 overflow-hidden rounded-full bg-page" role="progressbar" aria-label={t(b.k).en} aria-valuenow={n} aria-valuemin={0} aria-valuemax={b.total}>
                  <div className="h-full rounded-full" style={{ width: `${(n / b.total) * 100}%`, background: b.color }} />
                </div>
              </div>
            )
          })}
        </div>
        <p className="mt-4 text-soft"><T k="home.progressNote" /></p>
      </section>
      <a href="#/about" className="btn justify-self-start"><T k="home.about" /></a>
    </div>
  )
}
