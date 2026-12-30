import {
  CATEGORIES, elementByNumber, elements, geometryQuiz, isomersOf, rootByChar, roots, rootWords, moleculeById, molecules, sentences, t, same, units, wordById, words,
  type Bi, type Element, type Molecule, type UiKey,
} from './content'
import type { SavedQuestion, Subject, Topic } from './store'

export type Range = 'elements' | 'molecules' | 'korean' | 'geometry' | 'mix'
export interface Setup { range: Range; stage: string; count: 10 | 20 | 'all'; deep: boolean }

export type Visual =
  | { kind: 'big'; text: string } | { kind: 'name'; name: Bi } | { kind: 'formula'; formula: string } | { kind: 'model'; id: string }
  | { kind: 'audio'; ko: string } | { kind: 'sentence'; en: string; before: string; after: string }
export interface Option { key: string; label: Bi; formula?: boolean; korean?: boolean }
interface Base { type: string; id: string; subject: Subject; prompt: Bi; visual?: Visual; explain: Bi; say?: { ko: string; en?: string }; learn?: { topic: Topic; id: string } }
export type Question = Base & (
  | { kind: 'choice'; options: Option[]; answer: string }
  | { kind: 'build'; target: Record<string, number>; tray: string[]; formula: string }
  | { kind: 'blocks'; answer: string; blocks: string[] }
  | { kind: 'match'; pairs: { id: string; en: string; ko: string }[] }
)

export function shuffle<T>(list: readonly T[], rnd = Math.random): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}
const pick = <T,>(list: readonly T[], n: number) => shuffle(list).slice(0, n)
const near = (e: Element, pool: Element[]) => pick(pool.filter((x) => x.n !== e.n).sort((a, b) => Math.abs(a.n - e.n) - Math.abs(b.n - e.n)).slice(0, 12), 3)

/** Wrong names for a symbol question. Some start with the symbol's letter, so the English first letter does not give the answer away. */
const wrongNames = (e: Element) => {
  const alike = elements.filter((x) => x.n !== e.n && x.name.en[0] === e.symbol[0]).sort((a, b) => Math.abs(a.n - e.n) - Math.abs(b.n - e.n)).slice(0, 2)
  return [...alike, ...near(e, elements.filter((x) => !alike.includes(x)))].slice(0, 3)
}

// ---------- one maker per question type ----------
const elName = (e: Element): Option => ({ key: String(e.n), label: e.name })
const elExplain = (e: Element) => t('ex.element', { sym: e.symbol, name: e.name, n: e.n })
const elLearn = (e: Element) => ({ topic: 'elements' as const, id: String(e.n) })
const molExplain = (m: Molecule) => t('ex.molecule', { name: m.name, f: m.display })
const molLearn = (m: Molecule) => ({ topic: 'molecules' as const, id: m.id })
const choice = (list: Option[]) => ({ kind: 'choice' as const, options: shuffle(list), answer: list[0].key })
const SHAPES = ['linear', 'bent', 'pyramidal', 'tetrahedral', 'planar']
const TRAY = ['H', 'C', 'O', 'N', 'S', 'Cl', 'Br', 'P']
const BUILD_MAX = 14

const el = (id: string) => elementByNumber.get(Number(id))
const mo = (id: string) => moleculeById.get(id)

const makers: Record<string, (id: string) => Question | null> = {
  sym2name: (id) => { const e = el(id); return e ? { type: 'sym2name', id, subject: 'science', prompt: t('quiz.sym2name'), visual: { kind: 'big', text: e.symbol }, explain: elExplain(e), say: e.name, learn: elLearn(e), ...choice([e, ...wrongNames(e)].map(elName)) } : null },
  name2sym: (id) => {
    const e = el(id); if (!e) return null
    const alike = elements.filter((x) => x.n !== e.n && x.symbol[0] === e.symbol[0])
    const wrong = pick(alike, 3); while (wrong.length < 3) { const x = near(e, elements).find((y) => !wrong.includes(y)); if (x) wrong.push(x) }
    return { type: 'name2sym', id, subject: 'science', prompt: t('quiz.name2sym'), visual: { kind: 'name', name: e.name }, explain: elExplain(e), say: e.name, learn: elLearn(e), ...choice([e, ...wrong].map((x) => ({ key: String(x.n), label: same(x.symbol) }))) }
  },
  num2el: (id) => { const e = el(id); return e ? { type: 'num2el', id, subject: 'science', prompt: t('quiz.num2el'), visual: { kind: 'big', text: id }, explain: elExplain(e), say: e.name, learn: elLearn(e), ...choice([e, ...near(e, elements)].map(elName)) } : null },
  category: (id) => {
    const e = el(id); if (!e || e.predicted) return null
    const cats = [e.category, ...pick(CATEGORIES.filter((c) => c !== e.category), 3)]
    return { type: 'category', id, subject: 'science', prompt: t('quiz.category'), visual: { kind: 'name', name: e.name }, explain: t('ex.category', { name: e.name, cat: t(`cat.${e.category}`) }), say: e.name, ...choice(cats.map((c) => ({ key: c, label: t(`cat.${c}`) }))) }
  },
  valence: (id) => {
    const e = el(id); if (!e?.valence) return null
    const nums = [e.valence, ...pick([1, 2, 3, 4, 5, 6, 7, 8].filter((x) => x !== e.valence), 3)]
    const c = choice(nums.map((x) => ({ key: String(x), label: same(x) })))
    c.options.sort((a, b) => Number(a.key) - Number(b.key))
    return { type: 'valence', id, subject: 'science', prompt: t('quiz.valence'), visual: { kind: 'name', name: e.name }, explain: t('ex.valence', { name: e.name, n: e.valence }), say: e.name, ...c }
  },
  model2name: (id) => {
    const m = mo(id); if (!m) return null
    const wrong = pick(molecules.filter((x) => x.id !== id).sort((a, b) => Math.abs(a.level - m.level) - Math.abs(b.level - m.level) || Math.abs(a.total - m.total) - Math.abs(b.total - m.total)).slice(0, 8), 3)
    return { type: 'model2name', id, subject: 'science', prompt: t('quiz.model2name'), visual: { kind: 'model', id }, explain: molExplain(m), say: m.name, learn: molLearn(m), ...choice([m, ...wrong].map((x) => ({ key: x.id, label: x.name }))) }
  },
  formula2name: (id) => {
    const m = mo(id); if (!m || isomersOf(m).length) return null // isomers share a formula, so the formula alone cannot name them
    const wrong = pick(molecules.filter((x) => x.id !== id && Math.abs(x.level - m.level) <= 1), 3)
    return { type: 'formula2name', id, subject: 'science', prompt: t('quiz.formula2name'), visual: { kind: 'formula', formula: m.display }, explain: molExplain(m), say: m.name, learn: molLearn(m), ...choice([m, ...wrong].map((x) => ({ key: x.id, label: x.name }))) }
  },
  atomCount: (id) => {
    const m = mo(id); if (!m) return null
    const symbols = Object.keys(m.atoms), s = symbols[Math.floor(Math.random() * symbols.length)], n = m.atoms[s]
    const wrong = pick([n - 3, n - 2, n - 1, n + 1, n + 2, n + 3].filter((x) => x > 0), 3)
    const c = choice([n, ...wrong].map((x) => ({ key: String(x), label: same(x) })))
    c.options.sort((a, b) => Number(a.key) - Number(b.key))
    const atom = elements.find((x) => x.symbol === s)!.name
    const atomBi = { en: atom.en.toLowerCase(), ko: atom.ko }
    return { type: 'atomCount', id, subject: 'science', prompt: t('quiz.atomCount', { atom: atomBi }), visual: { kind: 'model', id }, explain: t('ex.atomCount', { f: m.display, n, atom: atomBi }), say: m.name, ...c }
  },
  build: (id) => {
    const m = mo(id); if (!m || m.total > BUILD_MAX) return null
    const need = Object.keys(m.atoms)
    const extra = pick(TRAY.filter((s) => !need.includes(s)), 2)
    const tray = TRAY.filter((s) => need.includes(s) || extra.includes(s))
    return { type: 'build', id, subject: 'science', kind: 'build', prompt: t('quiz.build', { name: { en: m.name.en.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase()), ko: m.name.ko } }), explain: molExplain(m), say: m.name, learn: molLearn(m), target: m.atoms, tray, formula: m.display }
  },
  shape: (id) => {
    const m = mo(id); if (!m || !SHAPES.includes(m.shape)) return null
    const label = (s: string) => t(`shapeShort.${s}` as UiKey)
    return { type: 'shape', id, subject: 'science', prompt: t('quiz.shape'), visual: { kind: 'model', id }, explain: t('ex.shape', { name: m.name, shape: label(m.shape) }), say: m.name, ...choice([m.shape, ...pick(SHAPES.filter((s) => s !== m.shape), 3)].map((s) => ({ key: s, label: label(s) }))) }
  },
  polarity: (id) => {
    const m = mo(id); if (!m || m.polarity === 'near') return null
    const p = m.polarity, other = p === 'polar' ? 'non' : 'polar'
    return { type: 'polarity', id, subject: 'science', prompt: t('quiz.polarity'), visual: { kind: 'model', id }, explain: t('ex.polarity', { name: m.name, p: t(`polarShort.${p}`) }), say: m.name, ...choice([p, other].map((x) => ({ key: x, label: t(`polarShort.${x as 'polar'}`) }))) }
  },
  group: (id) => {
    const m = mo(id); if (!m?.groups.length) return null
    const all = [...new Set(molecules.flatMap((x) => x.groups))]
    const g = m.groups[0], label = (x: string) => t(`group.${x}` as UiKey)
    return { type: 'group', id, subject: 'science', prompt: t('quiz.group'), visual: { kind: 'model', id }, explain: t('ex.group', { name: m.name, g: label(g) }), say: m.name, ...choice([g, ...pick(all.filter((x) => !m.groups.includes(x)), 3)].map((x) => ({ key: x, label: label(x) }))) }
  },
  listen: (id) => {
    const e = el(id); if (!e) return null
    return { type: 'listen', id, subject: 'korean', prompt: t('quiz.listen'), visual: { kind: 'audio', ko: e.name.ko }, explain: t('ex.word', { ko: e.name.ko, en: e.name.en }), say: e.name, learn: elLearn(e), ...choice([e, ...near(e, elements)].map((x) => ({ key: String(x.n), label: same(`${x.name.en} (${x.symbol})`) }))) }
  },
  blocks: (ref) => {
    const [kind, id] = ref.split(':')
    const w = kind === 'e' ? el(id)?.name : wordById.get(id)?.word
    if (!w || w.ko.length < 2) return null
    const parts = [...w.ko]
    const extra = pick([...new Set(['소', '산', '물', '금', '체', '자', '수', '기', '리', '탄', '분', '늄'])].filter((x) => !parts.includes(x)), 2)
    return { type: 'blocks', id: ref, subject: 'korean', kind: 'blocks', prompt: t('quiz.blocks'), visual: { kind: 'big', text: w.en }, explain: t('ex.word', { ...w }), say: w, answer: w.ko, blocks: shuffle([...parts, ...extra]), ...(kind === 'w' ? { learn: { topic: 'words' as const, id } } : {}) }
  },
  match: (id) => {
    const list = id.split(',').map((x) => wordById.get(x))
    if (list.length !== 4 || list.some((w) => !w)) return null
    return { type: 'match', id, subject: 'korean', kind: 'match', prompt: t('quiz.match'), explain: t('ex.match'), pairs: list.map((w) => ({ id: w!.id, en: w!.word.en, ko: w!.word.ko })) }
  },
  blank: (id) => {
    const s = sentences.find((x) => x.id === id); if (!s) return null
    const answer = s.glosses[s.blank].ko
    let i = -1, before = '', after = '', hit = false
    for (const part of s.ko.split(/(\[[^\]]+\])/)) {
      const word = /^\[/.test(part); if (word) i++
      if (word && i === s.blank) { hit = true; continue }
      const plain = part.replace(/[[\]]/g, '')
      if (hit) after += plain; else before += plain
    }
    return { type: 'blank', id, subject: 'korean', prompt: t('quiz.blank'), visual: { kind: 'sentence', en: s.en, before, after }, explain: { en: s.en, ko: s.ko.replace(/[[\]]/g, '') }, say: { ko: s.ko, en: s.en }, ...choice([answer, ...s.wrong].map((x) => ({ key: x, label: same(x), korean: true }))) }
  },
  // "What does 수 mean in 수영, 홍수, 생수?"
  root: (id) => {
    const r = rootByChar.get(id); if (!r) return null
    const s = r.readings[0], shown = pick(r.words.filter((w) => w.parts.some((p) => p.hanja === id && p.ko === s)), 3).map((w) => w.ko).join(', ')
    const wrong = pick(roots.filter((x) => x.char !== id && !r.words.some((w) => w.hanja.includes(x.char))), 3)
    return { type: 'root', id, subject: 'korean', prompt: t('quiz.root', { s }), visual: { kind: 'big', text: shown }, explain: t('ex.root', { s, c: id, m: r.meaning }), say: { ko: shown }, learn: { topic: 'roots', id }, ...choice([r, ...wrong].map((x) => ({ key: x.char, label: x.meaning }))) }
  },
  // "water + swim + place": which word is it?
  rootWord: (id) => {
    const w = rootWords.find((x) => x.ko === id); if (!w) return null
    // Wrong answers share a syllable meaning when possible, so the parts really matter.
    const others = rootWords.filter((x) => x.ko !== id && x.meaning.en !== w.meaning.en)
    const close = pick(others.filter((x) => [...x.hanja].some((c) => w.hanja.includes(c))), 2)
    const wrong = [...close, ...pick(others.filter((x) => !close.includes(x)), 3 - close.length)]
    const sum = (l: 'en' | 'ko') => w.parts.map((p) => p.meaning[l]).join(' + ')
    return { type: 'rootWord', id, subject: 'korean', prompt: t('quiz.rootWord'), visual: { kind: 'name', name: { en: sum('en'), ko: sum('ko') } }, explain: { en: `${w.ko} (${w.hanja}): ${w.meaning.en}`, ko: `${w.ko}(${w.hanja}): ${w.meaning.ko}` }, say: { ko: w.ko }, ...choice([w, ...wrong].map((x) => ({ key: x.ko, label: same(x.ko), korean: true }))) }
  },
  geo: (id) => {
    const q = geometryQuiz.find((x) => x.id === id); if (!q) return null
    return { type: 'geo', id, subject: 'math', kind: 'choice', prompt: q.question, explain: q.explanation, learn: { topic: 'terms', id: q.termId }, options: q.choices.map((c, i) => ({ key: String(i), label: c })), answer: String(q.answerIndex) }
  },
}
export const makeQuestion = ({ type, id }: SavedQuestion): Question | null => makers[type]?.(id) ?? null

// ---------- what each topic and level contains ----------
export const STAGES: Record<Range, { id: string; label: Bi }[]> = {
  elements: [['basic', 'cards.basic'], ['c1', 'cards.c1'], ['c2', 'cards.c2'], ['c3', 'cards.c3'], ['all', 'common.all']].map(([id, k]) => ({ id, label: t(k as UiKey) })),
  molecules: [...[1, 2, 3, 4, 5].map((n) => ({ id: String(n), label: t('common.level', { n }) })), { id: 'all', label: t('common.all') }],
  korean: [{ id: 'words', label: t('quiz.kw') }, { id: 'sentences', label: t('quiz.ks') }, { id: 'roots', label: t('ko.roots') }, { id: 'all', label: t('common.all') }],
  geometry: [...[1, 2, 3, 4].map((n) => ({ id: String(n), label: t('common.level', { n }) })), { id: 'all', label: t('common.all') }],
  mix: [...[1, 2, 3].map((n) => ({ id: String(n), label: t(`quiz.stage${n}` as UiKey) })), { id: 'all', label: t('common.all') }],
}
export const COURSES: Record<string, [number, number]> = { basic: [1, 20], c1: [1, 40], c2: [41, 80], c3: [81, 118], all: [1, 118] }

interface Item { id: string; types: string[] }
const elementItems = (course: string, deep: boolean): Item[] => {
  const [a, b] = COURSES[course]
  return elements.filter((e) => e.n >= a && e.n <= b).map((e) => ({ id: String(e.n), types: ['sym2name', 'name2sym', 'num2el', 'category', ...(deep ? ['valence'] : [])] }))
}
const moleculeItems = (levels: number[], deep: boolean): Item[] =>
  molecules.filter((m) => levels.includes(m.level)).map((m) => ({ id: m.id, types: ['model2name', 'formula2name', 'atomCount', 'build', ...(deep ? ['shape', 'polarity', 'group'] : [])] }))
const koreanItems = (stage: string, range: [number, number], sound: boolean): Item[] => {
  const out: Item[] = []
  if (stage === 'roots' || stage === 'all') {
    out.push(...roots.map((r) => ({ id: r.char, types: ['root'] })), ...rootWords.map((w) => ({ id: w.ko, types: ['rootWord'] })))
    if (stage === 'roots') return out
  }
  if (stage !== 'sentences') {
    const inRange = elements.filter((e) => e.n >= range[0] && e.n <= range[1])
    if (sound) out.push(...inRange.map((e) => ({ id: String(e.n), types: ['listen'] })))
    out.push(...inRange.filter((e) => e.name.ko.length > 1).map((e) => ({ id: `e:${e.n}`, types: ['blocks'] })))
    out.push(...words.filter((w) => w.word.ko.length > 1).map((w) => ({ id: `w:${w.id}`, types: ['blocks'] })))
    const mixed = shuffle(words)
    for (let i = 0; i + 4 <= mixed.length; i += 4) out.push({ id: mixed.slice(i, i + 4).map((w) => w.id).join(','), types: ['match'] })
  }
  if (stage !== 'words') out.push(...sentences.map((s) => ({ id: s.id, types: ['blank'] })))
  return out
}
const geometryItems = (stage: string): Item[] => {
  const ids = new Set(units.filter((u) => stage === 'all' || String(u.level) === stage || u.id === stage).map((u) => u.id))
  return geometryQuiz.filter((q) => ids.has(q.unitId)).map((q) => ({ id: q.id, types: ['geo'] }))
}

function groupsFor({ range, stage, deep }: Setup, sound: boolean): Item[][] {
  if (range === 'elements') return [elementItems(stage, deep)]
  if (range === 'molecules') return [moleculeItems(stage === 'all' ? [1, 2, 3, 4, 5] : [Number(stage)], deep)]
  if (range === 'geometry') return [geometryItems(stage)]
  if (range === 'korean') {
    const all = koreanItems(stage, [1, 40], sound)
    // Balance the kinds so short quizzes are not all listening or all blocks.
    return ['listen', 'blocks', 'match', 'blank', 'root', 'rootWord'].map((k) => all.filter((x) => x.types[0] === k)).filter((g) => g.length)
  }
  const i = stage === 'all' ? null : Number(stage)
  const course = i ? ['c1', 'c2', 'c3'][i - 1] : 'all'
  const levels = i ? [[1, 2], [3, 4], [5]][i - 1] : [1, 2, 3, 4, 5]
  const geo = i === null ? geometryItems('all') : i === 3 ? [...geometryItems('3'), ...geometryItems('4')] : geometryItems(String(i))
  return [elementItems(course, deep), moleculeItems(levels, deep), koreanItems('all', COURSES[course], sound), geo]
}

/** How many questions "All" gives: every item once. */
export const poolSize = (setup: Setup, sound = true) => groupsFor(setup, sound).reduce((n, g) => n + g.length, 0)

export function buildQuiz(setup: Setup, sound = true): Question[] {
  const groups = groupsFor(setup, sound).map((g) => shuffle(g))
  const size = groups.reduce((n, g) => n + g.length, 0)
  const want = setup.count === 'all' ? size : setup.count
  // Take turns between groups, so a mixed quiz has a bit of everything.
  const order: Item[] = []
  for (let i = 0; order.length < size; i++) for (const g of groups) if (g[i]) order.push(g[i])
  const used = new Set<string>(), out: Question[] = []
  for (let round = 0; round < 4 && out.length < want; round++) {
    for (const item of order) {
      if (out.length >= want) break
      for (const type of shuffle(item.types)) {
        if (used.has(`${type}/${item.id}`)) continue
        const q = makeQuestion({ type, id: item.id })
        if (q) { used.add(`${type}/${item.id}`); out.push(q); break }
      }
    }
  }
  return setup.count === 'all' ? shuffle(out) : out
}
