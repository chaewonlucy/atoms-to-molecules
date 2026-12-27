import { useEffect, useState } from 'react'
import { glossaryParts, homeItems, elementByNumber, moleculeById, secrets, sentences, stories, t, wordSets, words, type Bi, type Reading, type UiKey } from '../lib/content'
import { letters } from '../lib/hangul'
import { go } from '../lib/route'
import { update, useStore } from '../lib/store'
import { B, KnowButton, Page, Roman, RomanSwitch, Speak, T, Tabs, VoiceNotice } from '../components/ui'
import { RootList } from './Roots'
import { GlossText, WordParts } from '../components/Reading'

const TABS = ['roots', 'l1', 'l2', 'l3', 'secret', 'home', 'glossary'] as const
type Tab = (typeof TABS)[number]

export default function Korean({ tab, focus }: { tab?: string; focus?: string }) {
  const here: Tab = TABS.includes(tab as Tab) ? (tab as Tab) : 'roots'
  const slow = useStore((s) => s.slow)
  useEffect(() => { if (focus) document.getElementById(`item-${focus}`)?.scrollIntoView({ block: 'center' }) }, [focus, here])
  return (
    <Page title={t('ko.title')}>
      <VoiceNotice />
      <Tabs label={t('ko.title')} value={here} onChange={(x) => go(`/korean/${x}`)} items={TABS.map((x) => ({ id: x, label: t(`ko.${x}`) }))} />
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <div className="flex items-center gap-2 font-bold"><T k="voice.speed" />
          <Tabs label={t('voice.speed')} value={slow ? 'slow' : 'normal'} onChange={(v) => update(() => ({ slow: v === 'slow' }))} items={[{ id: 'normal', label: t('voice.normal') }, { id: 'slow', label: t('common.slow') }]} />
        </div>
        <RomanSwitch />
      </div>
      <p className="text-lg"><T k={`ko.${here}Hint`} /></p>
      {here === 'l1' && wordSets.map((set) => (
        <section key={set.id}>
          <h2 className="mb-3 text-2xl"><T k={`ko.set.${set.id}` as UiKey} /></h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{set.items.map((w) => <WordCard key={w.ref} name={w.name} href={w.href} />)}</div>
        </section>
      ))}
      {here === 'l2' && <div className="grid gap-3 lg:grid-cols-2">{sentences.map((s) => <ReadingCard key={s.id} r={s} />)}</div>}
      {here === 'l3' && <div className="grid gap-4">{stories.map((s) => <ReadingCard key={s.id} r={s} long />)}</div>}
      {here === 'roots' && <RootList />}
      {here === 'secret' && (
        <div className="grid gap-4 lg:grid-cols-2">
          {secrets.map((s) => (
            <article key={s.id} id={`item-${s.id}`} className={`card grid content-start gap-3 ${focus === s.id ? '!border-navy' : ''}`}>
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-3xl"><span lang="ko">{s.word.ko}</span> <span lang="en" className="text-xl font-bold text-soft">{s.word.en}</span></h2>
                <Speak ko={s.word.ko} />
              </div>
              <Roman ko={s.word.ko} />
              <WordParts parts={s.parts.map((p) => ({ ko: p.ko, hanja: p.hanja, en: p.meaning.en }))} />
              <p className="text-lg"><B v={s.text} /></p>
            </article>
          ))}
        </div>
      )}
      {here === 'home' && (
        <div className="grid gap-4 md:grid-cols-2">
          {homeItems.map((h) => {
            const link = h.type === 'element' ? elementByNumber.get(Number(h.ref))! : moleculeById.get(h.ref)!
            return (
              <article key={h.id} className="card grid content-start gap-3">
                <div className="flex items-start justify-between gap-3"><h2 className="text-xl leading-snug"><B v={h.text} /></h2><Speak ko={h.text.ko} /></div>
                <Roman ko={h.text.ko} />
                <p className="text-lg"><B v={h.more} /></p>
                <a className="btn justify-self-start" href={`#/${h.type === 'element' ? 'elements' : 'molecules'}/${h.ref}`}><B v={link.name} /></a>
              </article>
            )
          })}
        </div>
      )}
      {here === 'glossary' && (
        <div className="grid gap-4 md:grid-cols-2">
          {words.map((w) => (
            <article key={w.id} id={`item-${w.id}`} className="card grid content-start gap-2">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-3xl"><span lang="ko">{w.word.ko}</span> {w.hanja && <span lang="zh-Hant" className="text-xl font-medium text-soft">{w.hanja}</span>}</h2>
                <Speak ko={w.word.ko} pair />
              </div>
              <Roman ko={w.word.ko} />
              <p className="text-lg"><b lang="en">{w.word.en}</b></p>
              <p><B v={w.meaning} /></p>
              {glossaryParts(w).length > 1 && <WordParts parts={glossaryParts(w).map((p) => ({ ko: p.ko, hanja: p.hanja, en: p.meaning.en }))} />}
              <div className="flex items-start justify-between gap-3 rounded-2xl bg-page p-3">
                <div><span className="text-sm text-soft"><T k="ko.example" /></span><p lang="ko" className="text-lg font-bold">{w.example.ko}</p><Roman ko={w.example.ko} /><p lang="en">{w.example.en}</p></div>
                <Speak ko={w.example.ko} />
              </div>
              <div><KnowButton topic="words" id={w.id} /></div>
            </article>
          ))}
        </div>
      )}
    </Page>
  )
}

function WordCard({ name, href }: { name: Bi; href: string | null }) {
  const [open, setOpen] = useState(false)
  return (
    <article className="card grid content-start gap-3 !p-4">
      <div className="flex flex-wrap gap-1.5" lang="ko">
        {[...name.ko].map((ch, i) => (
          <span key={i} className="min-w-13 rounded-xl border-[1.5px] border-[#e5c56a] bg-[#fff8e1] px-2 py-1 text-center">
            <span className="block text-3xl font-extrabold">{ch}</span>
            <span className="block text-sm text-soft">{letters(ch).join(' ')}</span>
          </span>
        ))}
      </div>
      <Roman ko={name.ko} />
      <Speak ko={name.ko} pair />
      <button type="button" className="btn" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <span lang="en">{name.en}</span> : <T k="common.showMeaning" />}</button>
      {open && href && <a href={href} className="min-h-11 content-center font-bold text-navy underline"><T k="cards.more" /></a>}
    </article>
  )
}

function ReadingCard({ r, long = false }: { r: Reading; long?: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <article className="card grid content-start gap-2">
      <GlossText r={r} className={long ? 'text-xl md:text-2xl' : 'text-xl md:text-2xl'} />
      <Roman ko={r.ko} />
      {open && <p lang="en" className="text-lg">{r.en}</p>}
      <div className="flex flex-wrap gap-2">
        <Speak ko={r.ko} pair />
        <button type="button" className="btn" aria-expanded={open} onClick={() => setOpen(!open)}><T k={open ? 'ko.hideEnglish' : 'ko.showEnglish'} /></button>
      </div>
    </article>
  )
}
