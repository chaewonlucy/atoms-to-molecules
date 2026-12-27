import { t, type UiKey } from '../lib/content'
import { Page, T } from '../components/ui'

const SECTIONS: { title: UiKey; text: UiKey }[] = [
  { title: 'teacher.why', text: 'teacher.whyText' },
  { title: 'teacher.studied', text: 'teacher.studiedText' },
  { title: 'teacher.taught', text: 'teacher.taughtText' },
  { title: 'teacher.us', text: 'teacher.usText' },
  { title: 'teacher.korea', text: 'teacher.koreaText' },
]
export default function Teacher() {
  return (
    <Page title={t('teacher.title')} back="#/">
      <section className="card grid max-w-3xl gap-5 text-lg">
        <p><T k="teacher.intro" /></p>
        <div className="grid gap-2 rounded-2xl bg-page p-4">
          <h2 className="text-xl"><T k="teacher.motto" /></h2>
          <p className="text-xl font-bold"><T k="teacher.mottoQuote" /></p>
          <p><T k="teacher.mottoText" /></p>
        </div>
        {SECTIONS.map((c) => (
          <div key={c.title} className="grid gap-1">
            <h2 className="text-xl"><T k={c.title} /></h2>
            <p><T k={c.text} /></p>
          </div>
        ))}
        <div className="grid gap-1">
          <h2 className="text-xl"><T k="teacher.feedback" /></h2>
          <p><T k="teacher.feedbackText" /></p>
        </div>
        <a className="btn justify-self-start" href="https://www.instagram.com/dailykoreanclass/" target="_blank" rel="noopener noreferrer" translate="no">Instagram: @dailykoreanclass</a>
      </section>
    </Page>
  )
}
