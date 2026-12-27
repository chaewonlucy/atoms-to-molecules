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
        {SECTIONS.map((c) => (
          <div key={c.title} className="grid gap-1">
            <h2 className="text-xl"><T k={c.title} /></h2>
            <p><T k={c.text} /></p>
          </div>
        ))}
        <a className="btn justify-self-start" href="https://www.instagram.com/dailykoreanclass/" target="_blank" rel="noopener noreferrer" translate="no">Instagram: @dailykoreanclass</a>
      </section>
    </Page>
  )
}
