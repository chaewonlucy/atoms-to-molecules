import { lessonWords, rootByChar, rootGroups, rootWords, soundsLike, t, type Root, type RootWord, type UiKey } from '../lib/content'
import { useStore } from '../lib/store'
import { B, Icon, KnowButton, Page, Roman, RomanSwitch, Speak, T, VoiceNotice } from '../components/ui'
import { WordParts } from '../components/Reading'

const Tile = ({ r }: { r: Root }) => {
  const known = useStore((s) => s.known.roots.includes(r.char))
  return (
    <a href={`#/korean/roots/${r.char}`} className="card relative grid content-start gap-1 !p-4 text-center hover:border-navy">
      {known && <span className="absolute right-2 top-2 text-good"><Icon name="check" /></span>}
      <span><span lang="ko" className="text-4xl font-extrabold">{r.readings[0]}</span> <span lang="zh-Hant" className="text-xl text-soft">{r.char}</span></span>
      <span className="font-bold leading-tight"><B v={r.meaning} /></span>
      <span lang="ko" className="mt-1 text-sm text-soft">{r.words.slice(0, 2).map((w) => w.ko).join(', ')}</span>
    </a>
  )
}

/** Two example words next to a short explanation. mark highlights the syllable to compare in each word. */
const Compare = ({ k, text, words, mark = [] }: { k: UiKey; text: UiKey; words: string[]; mark?: string[] }) => (
  <section className="card grid content-start gap-3">
    <h2 className="text-xl"><T k={k} /></h2>
    <div className="flex flex-wrap gap-3">
      {words.map((ko, i) => {
        const w = rootWords.find((x) => x.ko === ko)!
        return (
          <div key={ko} className="grid content-start gap-2 rounded-2xl bg-page p-3">
            <p className="text-xl font-extrabold"><span lang="ko">{w.ko}</span> <span lang="en" className="text-base font-bold text-soft">{w.meaning.en}</span></p>
            <WordParts here={mark[i]} parts={w.parts.map((p) => ({ ko: p.ko, hanja: p.hanja, en: p.meaning.en }))} />
          </div>
        )
      })}
    </div>
    <p className="text-lg"><T k={text} /></p>
  </section>
)

/** All word families, grouped by theme. Shown inside the Korean page. */
export const RootList = () => (
  <>
    <p className="card text-lg"><T k="root.how" /></p>
    <div className="grid gap-4 lg:grid-cols-2">
      <Compare k="root.sameSound" text="root.sameSoundText" words={['수영', '수학']} mark={['水', '數']} />
      <Compare k="root.sameMeaning" text="root.sameMeaningText" words={['도로', '신체']} />
    </div>
    {rootGroups.map((g) => (
      <section key={g.id}>
        <h2 className="mb-3 text-2xl"><T k={`root.group.${g.id}` as UiKey} /></h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">{g.roots.map((r) => <Tile key={r.char} r={r} />)}</div>
      </section>
    ))}
  </>
)

export function RootDetail({ char }: { char: string }) {
  const r = rootByChar.get(char)
  if (!r) return <Page title={t('notFound.title')} back="#/korean/roots">{null}</Page>
  const twins = soundsLike(r), more = lessonWords(char)
  return (
    <Page title={t('ko.roots')} back="#/korean/roots" side={<RomanSwitch />}>
      <VoiceNotice />
      <section className="card flex flex-wrap items-center gap-x-6 gap-y-4 !bg-[#fff8e1]">
        <span lang="ko" className="text-7xl font-extrabold">{r.readings.join(' · ')}</span>
        <span lang="zh-Hant" className="text-6xl text-soft">{r.char}</span>
        <span className="text-3xl font-extrabold"><B v={r.meaning} /></span>
        <span className="ml-auto flex flex-wrap gap-2"><Speak ko={r.readings[0]} /><KnowButton topic="roots" id={r.char} /></span>
      </section>
      {more.length > 0 && (
        <section className="card grid gap-3">
          <h2 className="text-xl"><T k="root.lessons" /></h2>
          <div className="flex flex-wrap gap-2">{more.map((m) => <a key={m.href} href={m.href} className="btn"><B v={m.name} /></a>)}</div>
        </section>
      )}
      <section>
        <h2 className="mb-3 text-2xl"><T k="root.words" vars={{ s: r.readings[0] }} /></h2>
        <div className="grid gap-4 md:grid-cols-2">{r.words.map((w) => <Example key={w.ko} w={w} here={char} />)}</div>
      </section>
      {twins.length > 0 && (
        <section className="card grid gap-3">
          <h2 className="text-xl"><T k="root.twins" /></h2>
          <p><T k="root.twinsHint" /></p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">{twins.map((x) => <Tile key={x.char} r={x} />)}</div>
        </section>
      )}
    </Page>
  )
}

const Example = ({ w, here }: { w: RootWord; here: string }) => (
  <article className="card grid content-start gap-3">
    <div className="flex items-start justify-between gap-3">
      <h3 className="text-3xl"><span lang="ko">{w.ko}</span> <span lang="zh-Hant" className="text-xl font-medium text-soft">{w.hanja}</span></h3>
      <Speak ko={w.ko} />
    </div>
    <Roman ko={w.ko} />
    <p className="text-lg font-bold"><B v={w.meaning} /></p>
    <WordParts here={here} parts={w.parts.map((p) => ({ ko: p.ko, hanja: p.hanja, en: p.meaning.en }))} />
  </article>
)
