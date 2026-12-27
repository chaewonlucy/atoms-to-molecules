// Splits content/geometry/*.json (inline {en, ko} pairs) into facts + one language file per language.
// Usage: npm run import:geometry
import { readFileSync, writeFileSync } from 'node:fs'
const read = (f) => JSON.parse(readFileSync(new URL(`../content/geometry/${f}.json`, import.meta.url), 'utf8'))
const write = (f, o) => writeFileSync(new URL(`../src/${f}.json`, import.meta.url), JSON.stringify(o, null, 1) + '\n')
const units = read('units'), terms = read('terms'), quiz = read('quiz'), links = read('molecule-links')

const text = (lang) => {
  const p = (x) => x[lang]
  const by = (list, fn, key = 'id') => Object.fromEntries(list.map((x) => [x[key], fn(x)]))
  const list = (x) => (Array.isArray(x) ? x : [x]).map(p)
  return {
    units: by(units, (u) => ({ title: p(u.title), goals: u.goals.map(p) })),
    lessons: by(units.flatMap((u) => u.lessons), (l) => ({ title: p(l.title), body: list(l.body), ...(l.formula ? { formula: p(l.formula) } : {}) })),
    // "word" keeps both spellings in their own language file; anything still marked "to-check" is left out until it is marked "checked".
    terms: by(terms, (t) => ({ word: t[lang], definition: p(t.definition), example: p(t.example), ...(t.parentNote && t.parentNoteReview !== 'to-check' ? { parentNote: p(t.parentNote) } : {}) })),
    quiz: by(quiz, (q) => ({ question: p(q.question), choices: q.choices.map(p), explanation: p(q.explanation) })),
    links: by(links, (l) => ({ text: p(l.text), accuracy: p(l.accuracy) }), 'moleculeId'),
  }
}
write('data/geometry', {
  units: units.map((u) => ({ id: u.id, level: u.level, gradeBand: u.gradeBand, termIds: u.termIds, lessons: u.lessons.map((l) => ({ id: l.id, figure: l.figure ?? null, termIds: l.termIds })) })),
  terms: terms.map((t) => ({ id: t.id, unitId: t.unitId, ...(t.hanjaReview === 'to-check' ? { hanja: null, wordParts: [] } : { hanja: t.hanja, wordParts: t.wordParts }) })),
  quiz: quiz.map((q) => ({ id: q.id, unitId: q.unitId, termId: q.termId, answerIndex: q.answerIndex })),
  links: links.map((l) => ({ moleculeId: l.moleculeId, termIds: l.termIds })),
})
write('locales/en/geometry', text('en'))
write('locales/ko/geometry', text('ko'))
console.log(`${units.length} units, ${terms.length} terms, ${quiz.length} quiz items, ${links.length} links`)
