import { t, type UiKey } from '../lib/content'
import { Page, T, useLabel } from '../components/ui'
import photo from '../assets/teacher-chae.jpg'

const POINTS: UiKey[] = ['teacher.point1', 'teacher.point2', 'teacher.point3', 'teacher.point4']
const SECTIONS: { title: UiKey; text: UiKey; more?: UiKey }[] = [
  { title: 'teacher.why', text: 'teacher.whyText', more: 'teacher.whyText2' },
  { title: 'teacher.studied', text: 'teacher.studiedText' },
  { title: 'teacher.taught', text: 'teacher.taughtText' },
  { title: 'teacher.us', text: 'teacher.usText', more: 'teacher.usText2' },
  { title: 'teacher.korea', text: 'teacher.koreaText' },
  { title: 'teacher.made', text: 'teacher.madeText' },
]

/** Titles on this page stay in English in every language mode, at Chae's request. */
const Title = ({ k }: { k: UiKey }) => <span lang="en">{t(k).en}</span>

export default function Teacher() {
  const label = useLabel()
  return (
    <Page title={{ en: t('teacher.title').en, ko: t('teacher.title').en }} back="#/">
      <section className="card grid max-w-3xl gap-5 text-lg">
        <div className="grid items-center gap-5 sm:grid-cols-[15rem_minmax(0,1fr)]">
          <img src={photo} alt={label(t('teacher.photoAlt'))} width={960} height={540} className="h-auto w-full max-w-60 justify-self-center rounded-2xl" />
          <div className="grid gap-3">
            <p className="text-xl font-bold"><Title k="teacher.tagline" /></p>
            <ul className="grid gap-1">
              {POINTS.map((k) => <li key={k} className="flex gap-2"><span aria-hidden="true" className="shrink-0">•</span><span><T k={k} /></span></li>)}
            </ul>
          </div>
        </div>
        <p><T k="teacher.intro" /></p>
        <div className="grid gap-2 rounded-2xl bg-page p-4">
          <h2 className="text-xl"><Title k="teacher.motto" /></h2>
          <p className="text-xl font-bold"><T k="teacher.mottoQuote" /></p>
          <p><T k="teacher.mottoText" /></p>
        </div>
        {SECTIONS.map((c) => (
          <div key={c.title} className="grid gap-1">
            <h2 className="text-xl"><Title k={c.title} /></h2>
            <p><T k={c.text} /></p>
            {c.more && <p className="mt-2"><T k={c.more} /></p>}
          </div>
        ))}
        <div className="grid gap-1">
          <h2 className="text-xl"><Title k="teacher.feedback" /></h2>
          <p><T k="teacher.feedbackText" /></p>
        </div>
        <a className="btn justify-self-start" href="https://www.instagram.com/dailykoreanclass/" target="_blank" rel="noopener noreferrer" translate="no">Instagram: @dailykoreanclass</a>
      </section>
    </Page>
  )
}
