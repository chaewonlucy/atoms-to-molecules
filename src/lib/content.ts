// Joins the facts in src/data with the texts in src/locales. Screens only read from here.
import elementData from '../data/elements.json'
import moleculeData from '../data/molecules.json'
import koreanData from '../data/korean.json'
import geometryData from '../data/geometry.json'
import hanjaData from '../data/hanja.json'
import groupData from '../data/groups.json'
import enUi from '../locales/en/ui.json'
import koUi from '../locales/ko/ui.json'
import enElements from '../locales/en/elements.json'
import koElements from '../locales/ko/elements.json'
import enMolecules from '../locales/en/molecules.json'
import koMolecules from '../locales/ko/molecules.json'
import enKorean from '../locales/en/korean.json'
import koKorean from '../locales/ko/korean.json'
import enGeometry from '../locales/en/geometry.json'
import koGeometry from '../locales/ko/geometry.json'
import enHanja from '../locales/en/hanja.json'
import koHanja from '../locales/ko/hanja.json'
import enGroups from '../locales/en/groups.json'
import koGroups from '../locales/ko/groups.json'
import { fill } from './josa'

export interface Bi { en: string; ko: string }
export type UiKey = keyof typeof enUi
type Vars = Record<string, string | number | Bi>

const side = (vars: Vars | undefined, lang: 'en' | 'ko') =>
  vars && Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, typeof v === 'object' ? v[lang] : v]))

/** Looks up a screen text in both languages. */
export const t = (key: UiKey, vars?: Vars): Bi => ({ en: fill(enUi[key], side(vars, 'en')), ko: fill(koUi[key], side(vars, 'ko')) })
export const same = (s: string | number): Bi => ({ en: String(s), ko: String(s) })

const pair = <T extends Record<string, unknown>>(en: Record<string, T>, ko: Record<string, T>, id: string | number, field: keyof T): Bi =>
  ({ en: String(en[id][field]), ko: String(ko[id][field]) })
const pairs = (en: string[], ko: string[]): Bi[] => en.map((e, i) => ({ en: e, ko: ko[i] }))
const withAlt = (n: Bi, a: Bi): Bi => ({ en: a.en ? `${n.en} (${a.en})` : n.en, ko: a.ko ? `${n.ko} (${a.ko})` : n.ko })

export const CATEGORIES = ['alkali', 'alkaline', 'transition', 'otherMetal', 'metalloid', 'nonmetal', 'halogen', 'noble', 'lanthanide', 'actinide'] as const
export type Category = (typeof CATEGORIES)[number]

export interface Element {
  n: number; symbol: string; category: Category; predicted: boolean; period: number; group: number | null; flame: string | null
  mass: string; massNumberOnly: boolean; config: string; valence: number | null; en: number | null
  name: Bi; alt: Bi; full: Bi; uses: Bi[]
}
type Row = Record<string, Record<string, string>>
export const elements: Element[] = elementData.map((e) => {
  const get = (f: string) => pair(enElements as Row, koElements as Row, e.n, f)
  const name = get('name'), alt = get('alt')
  return { ...e, category: e.category as Category, predicted: 'predicted' in e && !!e.predicted, name, alt, full: withAlt(name, alt), uses: [get('use1'), get('use2')] }
})
export const elementByNumber = new Map(elements.map((e) => [e.n, e]))
export const elementBySymbol = new Map(elements.map((e) => [e.symbol, e]))

interface GroupText { place: string; state: string; summary: string; traits: string[]; watch: string[]; deep: string[]; name: string; parts: string[]; familiar?: string }
/** What the elements of one category have in common. */
export const elementGroups = new Map(groupData.map((g) => {
  const e = (enGroups as Record<string, GroupText>)[g.id], k = (koGroups as Record<string, GroupText>)[g.id]
  const one = (f: 'place' | 'state' | 'summary' | 'name'): Bi => ({ en: e[f], ko: k[f] })
  return [g.id as Category, {
    id: g.id as Category, showFlames: g.showFlames, oldKo: g.oldKo, members: elements.filter((x) => x.category === g.id),
    place: one('place'), state: one('state'), summary: one('summary'), name: one('name'),
    traits: pairs(e.traits, k.traits), watch: pairs(e.watch, k.watch), deep: pairs(e.deep, k.deep),
    parts: g.parts.map((p, i) => ({ ...p, meaning: { en: e.parts[i], ko: k.parts[i] } })),
    familiar: g.familiar && e.familiar && k.familiar ? { ...g.familiar, meaning: { en: e.familiar, ko: k.familiar } } : null,
  }]
}))
export type ElementGroup = NonNullable<ReturnType<typeof elementGroups.get>>

export type Polarity = 'polar' | 'non' | 'near'
export interface Molecule {
  id: string; level: number; formula: string; display: string; atoms: Record<string, number>; hazards: string[]
  resonance: boolean; shape: string; polarity: Polarity; cid: number; groups: string[]
  name: Bi; alt: Bi; full: Bi; desc: Bi; total: number
}
export const molecules: Molecule[] = moleculeData.map((m) => {
  const get = (f: string) => pair(enMolecules as Row, koMolecules as Row, m.id, f)
  const name = get('name'), alt = get('alt')
  const atoms = Object.fromEntries(Object.entries(m.atoms).filter((x): x is [string, number] => typeof x[1] === 'number'))
  return { ...m, atoms, polarity: m.polarity as Polarity, name, alt, full: withAlt(name, alt), desc: get('desc'), total: Object.values(atoms).reduce((a, b) => a + b, 0) }
})
export const moleculeById = new Map(molecules.map((m) => [m.id, m]))
export const moleculesWith = (symbol: string) => molecules.filter((m) => symbol in m.atoms)
export const isomersOf = (m: Molecule) => molecules.filter((x) => x.formula === m.formula && x.id !== m.id)
export const molarMass = (m: Molecule) =>
  Object.entries(m.atoms).reduce((sum, [s, c]) => sum + Number(elementBySymbol.get(s)!.mass) * c, 0).toFixed(2)

export interface Word { id: string; hanja: string | null; word: Bi; meaning: Bi; example: Bi }
export const words: Word[] = koreanData.glossary.map((w) => {
  const get = (f: string) => pair(enKorean.glossary as Row, koKorean.glossary as Row, w.id, f)
  return { ...w, word: get('word'), meaning: get('meaning'), example: get('example') }
})
export const wordById = new Map(words.map((w) => [w.id, w]))

/** Korean text marks tappable words like [물]; glosses holds their English meanings in the same order. */
export interface Reading { id: string; en: string; ko: string; glosses: Bi[] }
interface Glossed { text: string; glosses: string[] }
const reading = (en: Record<string, Glossed>, ko: Record<string, Glossed>, id: string): Reading =>
  ({ id, en: en[id].text, ko: ko[id].text, glosses: pairs(en[id].glosses, ko[id].glosses) })
export const sentences = koreanData.sentences.map((s) => ({ ...s, ...reading(enKorean.sentences, koKorean.sentences, s.id) }))
export const stories = koreanData.stories.map((s) => reading(enKorean.stories, koKorean.stories, s.id))

export const secrets = koreanData.secrets.map((s) => {
  const en = (enKorean.secrets as Record<string, { word: string; parts: string[]; text: string }>)[s.id]
  const ko = (koKorean.secrets as Record<string, { word: string; parts: string[]; text: string }>)[s.id]
  return { id: s.id, word: { en: en.word, ko: ko.word }, text: { en: en.text, ko: ko.text }, parts: s.parts.map((p, i) => ({ ...p, meaning: { en: en.parts[i], ko: ko.parts[i] } })) }
})
export type Secret = (typeof secrets)[number]
export const secretFor = (korean: string) => secrets.find((s) => s.word.ko === korean)
export const homeItems = koreanData.home.map((h) => ({
  ...h, text: pair(enKorean.home as Row, koKorean.home as Row, h.id, 'text'), more: pair(enKorean.home as Row, koKorean.home as Row, h.id, 'more'),
}))
/** "e:26", "m:water" or "w:atom" -> its name in both languages. */
export function wordFor(ref: string): { ref: string; name: Bi; href: string | null } {
  const [kind, id] = ref.split(/:(.*)/)
  if (kind === 'e') return { ref, name: elementByNumber.get(Number(id))!.name, href: `#/elements/${id}` }
  if (kind === 'm') return { ref, name: moleculeById.get(id)!.name, href: `#/molecules/${id}` }
  return { ref, name: wordById.get(id)!.word, href: null }
}
export const wordSets = koreanData.wordSets.map((s) => ({ id: s.id, items: s.items.map(wordFor) }))

interface GeometryText {
  units: Record<string, { title: string; goals: string[] }>
  lessons: Record<string, { title: string; body: string[]; formula?: string }>
  terms: Record<string, { word: string; definition: string; example: string; parentNote?: string }>
  quiz: Record<string, { question: string; choices: string[]; explanation: string }>
  links: Record<string, { text: string; accuracy: string }>
}
const gEn: GeometryText = enGeometry
const gKo: GeometryText = koGeometry
export const terms = geometryData.terms.map((x) => {
  const e = gEn.terms[x.id], k = gKo.terms[x.id]
  return {
    id: x.id, unitId: x.unitId, hanja: x.hanja as string | null, wordParts: x.wordParts as { ko: string; hanja: string | null; en: string }[],
    word: { en: e.word, ko: k.word }, definition: { en: e.definition, ko: k.definition }, example: { en: e.example, ko: k.example },
    parentNote: e.parentNote && k.parentNote ? { en: e.parentNote, ko: k.parentNote } : null,
  }
})
export type Term = (typeof terms)[number]
export const termById = new Map(terms.map((x) => [x.id, x]))
export const units = geometryData.units.map((u) => ({
  id: u.id, level: u.level, gradeBand: u.gradeBand, termIds: u.termIds,
  title: { en: gEn.units[u.id].title, ko: gKo.units[u.id].title },
  goals: pairs(gEn.units[u.id].goals, gKo.units[u.id].goals),
  lessons: u.lessons.map((l) => ({
    ...l, formula: gEn.lessons[l.id].formula && gKo.lessons[l.id].formula ? { en: gEn.lessons[l.id].formula!, ko: gKo.lessons[l.id].formula! } : null,
    title: { en: gEn.lessons[l.id].title, ko: gKo.lessons[l.id].title }, body: pairs(gEn.lessons[l.id].body, gKo.lessons[l.id].body),
  })),
}))
export const unitById = new Map(units.map((u) => [u.id, u]))
export const geometryQuiz = geometryData.quiz.map((q) => ({
  ...q, question: { en: gEn.quiz[q.id].question, ko: gKo.quiz[q.id].question },
  choices: pairs(gEn.quiz[q.id].choices, gKo.quiz[q.id].choices),
  explanation: { en: gEn.quiz[q.id].explanation, ko: gKo.quiz[q.id].explanation },
}))
export const geometryLinks = new Map(geometryData.links.map((l) => [l.moleculeId, {
  ...l, text: { en: gEn.links[l.moleculeId].text, ko: gKo.links[l.moleculeId].text },
  accuracy: { en: gEn.links[l.moleculeId].accuracy, ko: gKo.links[l.moleculeId].accuracy },
}]))

// ---------- word families: common words that share one Hanja ----------
// Families go by Hanja, not by sound: 수 in 수소 is 水 (water), 수 in 수학 is 數 (number).
const charMeaning = (c: string): Bi => ({ en: (enHanja.chars as Record<string, string>)[c], ko: (koHanja.chars as Record<string, string>)[c] })
export interface RootPart { ko: string; hanja: string; meaning: Bi }
const partsOf = (ko: string, hanja: string): RootPart[] => [...hanja].map((c, i) => ({ ko: [...ko][i], hanja: c, meaning: charMeaning(c) }))
export const rootWords = hanjaData.words.map((w) => ({
  ko: w.ko, hanja: w.hanja, parts: partsOf(w.ko, w.hanja),
  meaning: { en: (enHanja.words as Record<string, string>)[w.ko], ko: (koHanja.words as Record<string, string>)[w.ko] },
}))
export type RootWord = (typeof rootWords)[number]
export interface Root { char: string; readings: string[]; meaning: Bi; words: RootWord[] }
const rootOf = (char: string): Root => {
  const list = rootWords.filter((w) => w.hanja.includes(char))
  return { char, meaning: charMeaning(char), words: list, readings: [...new Set(list.flatMap((w) => w.parts.filter((p) => p.hanja === char).map((p) => p.ko)))] }
}
export const rootGroups = hanjaData.groups.map((g) => ({ id: g.id, roots: g.chars.map(rootOf) }))
export const roots = rootGroups.flatMap((g) => g.roots)
export const rootByChar = new Map(roots.map((r) => [r.char, r]))
/** Families that sound the same but are written with a different Hanja and mean something else. */
export const soundsLike = (r: Root) => roots.filter((x) => x.char !== r.char && x.readings.some((s) => r.readings.includes(s)))
export const glossaryParts = (w: Word): RootPart[] => (w.hanja && [...w.hanja].length === [...w.word.ko].length ? partsOf(w.word.ko, w.hanja) : [])
/** Science and geometry words elsewhere in the app that use this Hanja. */
export function lessonWords(char: string): { name: Bi; href: string }[] {
  const out = new Map<string, { name: Bi; href: string }>()
  for (const s of secrets) if (s.parts.some((p) => p.hanja === char)) out.set(s.word.ko, { name: s.word, href: `#/korean/secret/${s.id}` })
  for (const w of words) if (w.hanja?.includes(char) && !out.has(w.word.ko)) out.set(w.word.ko, { name: w.word, href: `#/korean/glossary/${w.id}` })
  for (const x of terms) if (x.wordParts.some((p) => p.hanja === char) && !out.has(x.word.ko)) out.set(x.word.ko, { name: x.word, href: `#/geometry/${x.unitId}/${x.id}` })
  return [...out.values()]
}
export const formulas = units.flatMap((u) => u.lessons.filter((l) => l.formula).map((l) => ({ ...l, formula: l.formula!, unitId: u.id })))
