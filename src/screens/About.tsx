import { t, type UiKey } from '../lib/content'
import { Page, T } from '../components/ui'

const FACTS: UiKey[] = ['about.names', 'about.flame', 'about.hanja', 'about.models']
export default function About() {
  return (
    <Page title={t('about.title')} back="#/">
      <section className="card grid max-w-3xl gap-4 text-lg">
        <p><T k="about.privacy" /></p>
        <p><T k="about.safety" /></p>
        <h2 className="mt-2 text-xl"><T k="about.sources" /></h2>
        <ul className="grid gap-3">{FACTS.map((k) => <li key={k}><T k={k} /></li>)}</ul>
      </section>
      <section className="card grid max-w-3xl gap-3 text-lg">
        <h2 className="text-xl"><T k="about.maker" /></h2>
        <p><T k="about.makerText" /></p>
        <a className="btn justify-self-start" href="https://www.instagram.com/dailykoreanclass/" target="_blank" rel="noopener noreferrer" translate="no">Instagram: @dailykoreanclass</a>
      </section>
    </Page>
  )
}
