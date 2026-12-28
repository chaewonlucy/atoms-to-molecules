import { useEffect, useRef } from 'react'
import { t, type UiKey } from './lib/content'
import { useRoute } from './lib/route'
import { useStore, update, type LangMode } from './lib/store'
import { dismissVoiceWarning, stopSpeaking, useVoiceWarning } from './lib/speech'
import { Icon, Page, T, useLabel, type IconName } from './components/ui'
import Home from './screens/Home'
import Elements from './screens/Elements'
import Atoms from './screens/Atoms'
import Cards from './screens/Cards'
import { MoleculeList, MoleculeDetail } from './screens/Molecules'
import Korean from './screens/Korean'
import { RootDetail } from './screens/Roots'
import { Formulas, GeometryList, GeometryUnit } from './screens/Geometry'
import Quiz from './screens/Quiz'
import Review from './screens/Review'
import About from './screens/About'
import Teacher from './screens/Teacher'

const NAV: { path: string; icon: IconName; match: string[] }[] = [
  { path: 'elements', icon: 'elements', match: ['elements', 'cards', 'atoms'] },
  { path: 'molecules', icon: 'molecules', match: ['molecules'] },
  { path: 'korean', icon: 'korean', match: ['korean'] },
  { path: 'geometry', icon: 'geometry', match: ['geometry'] },
  { path: 'quiz', icon: 'quiz', match: ['quiz'] },
  { path: 'review', icon: 'review', match: ['review'] },
  { path: 'teacher', icon: 'teacher', match: ['teacher'] },
]
// Language names are always written in their own language.
const LANGS: { id: LangMode; label: string }[] = [{ id: 'en', label: 'English' }, { id: 'both', label: 'English + 한국어' }, { id: 'ko', label: '한국어' }]

function Screen({ route }: { route: string[] }) {
  const [a, b, c] = route
  switch (a) {
    case undefined: return <Home />
    case 'elements': return <Elements open={b && b !== 'group' ? Number(b) : null} group={b === 'group' ? c : undefined} />
    case 'atoms': return <Atoms />
    case 'cards': return <Cards key={b} trickyFirst={b === 'tricky'} />
    case 'molecules': return b ? <MoleculeDetail key={b} id={b} /> : <MoleculeList />
    case 'korean': return b === 'roots' && c ? <RootDetail key={c} char={c} /> : <Korean tab={b} focus={c} />
    case 'geometry': return b === 'formulas' ? <Formulas /> : b ? <GeometryUnit key={b} id={b} focus={c} /> : <GeometryList />
    case 'quiz': return <Quiz key={`${b}/${c}`} range={b} stage={c} />
    case 'review': return <Review />
    case 'teacher': return <Teacher />
    case 'about': return <About />
    default: return <Page title={t('notFound.title')} back="#/">{null}</Page>
  }
}

export default function App() {
  const route = useRoute()
  const lang = useStore((s) => s.lang)
  const warn = useVoiceWarning()
  const label = useLabel()
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)
  // Opening an element panel keeps the periodic table where it is.
  const place = route[0] === 'elements' ? 'elements' : route.join('/')

  useEffect(() => { document.documentElement.lang = lang === 'ko' ? 'ko' : 'en' }, [lang])
  useEffect(() => {
    if (first.current) { first.current = false; return }
    stopSpeaking(); dismissVoiceWarning(); window.scrollTo(0, 0); main.current?.focus({ preventScroll: true })
  }, [place])

  useEffect(() => {
    if (!warn) return
    const timer = setTimeout(dismissVoiceWarning, 8000)
    return () => clearTimeout(timer)
  }, [warn])

  return (
    <div className="pb-28 lg:pb-10">
      <a href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus() }} className="btn sr-only !fixed left-2 top-2 z-50 focus:not-sr-only"><T k="app.skip" /></a>
      <header className="bg-navy text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
          <a href="#/" className="row flex min-h-12 items-center gap-3 text-xl font-extrabold leading-tight">
            <svg aria-hidden="true" width="40" height="40" viewBox="0 0 64 64" className="shrink-0"><path d="M32 37 17 23M32 37l15-14" stroke="#fff" strokeWidth="6" /><circle cx="32" cy="41" r="15" fill="#E0312B" /><circle cx="15" cy="21" r="10" fill="#fff" /><circle cx="49" cy="21" r="10" fill="#fff" /></svg>
            <T k="app.name" />
          </a>
          <div role="group" aria-label={label(t('lang.label'))} className="flex rounded-2xl bg-white/15 p-1">
            {LANGS.map((l) => (
              <button key={l.id} type="button" aria-pressed={lang === l.id} onClick={() => update(() => ({ lang: l.id }))}
                className={`min-h-11 rounded-xl px-3 text-[0.95rem] font-bold focus-visible:outline-sun sm:px-4 ${lang === l.id ? 'bg-white text-navy' : 'text-white'}`}>{l.label}</button>
            ))}
          </div>
        </div>
      </header>
      <nav aria-label={label(t('nav.home'))} className="fixed inset-x-0 bottom-0 z-30 border-t-[1.5px] border-line bg-white pb-[env(safe-area-inset-bottom)] lg:static lg:border-b-[1.5px] lg:border-t-0">
        <div className="mx-auto flex max-w-6xl lg:gap-2 lg:px-4 lg:py-2">
          {NAV.map((n) => {
            const on = n.match.includes(route[0])
            return (
              <a key={n.path} href={`#/${n.path}`} aria-current={on ? 'page' : undefined}
                className={`flex min-h-16 flex-auto flex-col items-center justify-center gap-0.5 px-0.5 text-center text-[0.62rem] min-[375px]:text-[0.75rem] font-bold leading-tight lg:min-h-12 lg:flex-none lg:flex-row lg:gap-2 lg:rounded-xl lg:px-4 lg:text-base ${on ? 'bg-navy text-white' : 'text-ink'}`}>
                <Icon name={n.icon} /><T k={`nav.${n.path}` as UiKey} />
              </a>
            )
          })}
        </div>
      </nav>
      <main id="main" ref={main} tabIndex={-1} className="mx-auto max-w-6xl px-4 py-6 outline-none">
        <Screen route={route} />
      </main>
      {warn && (
        <div role="alert" className="fixed inset-x-3 bottom-24 z-50 mx-auto flex max-w-xl items-center gap-3 rounded-2xl bg-ink p-4 text-white lg:bottom-6">
          <T k={warn === 'en' ? 'voice.noneEn' : 'voice.none'} className="flex-1" />
          <button type="button" className="btn !px-3" aria-label={label(t('common.close'))} onClick={dismissVoiceWarning}><Icon name="close" /></button>
        </div>
      )}
    </div>
  )
}
