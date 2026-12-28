import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import elementData from '../src/data/elements.json'
import moleculeData from '../src/data/molecules.json'
import structures from '../src/data/structures.json'
import koreanData from '../src/data/korean.json'
import geometryData from '../src/data/geometry.json'
import koElements from '../src/locales/ko/elements.json'
import koMolecules from '../src/locales/ko/molecules.json'
import { CATEGORIES, sentences, stories, words, elementGroups, geometryLinks, termById, wordSets, rootByChar, roots, rootWords, secrets, soundsLike, t } from '../src/lib/content'
import { termFigureIds } from '../src/components/TermFigure'
import { figureIds } from '../src/components/Figure'
import { FLAME_COLOR } from '../src/lib/colors'

type Structure = { source: string; atoms: [string, number, number, number][]; bonds: [number, number, number][] }
const S = structures as unknown as Record<string, Structure>
const count = (list: string[]) => list.reduce<Record<string, number>>((c, x) => ({ ...c, [x]: (c[x] ?? 0) + 1 }), {})
/** Adds up a formula, including brackets: CO(NH2)2 -> C1 O1 N2 H4 */
function parse(f: string): Record<string, number> {
  const flat = f.replace(/\(([^)]+)\)(\d+)/g, (_, g: string, n: string) => g.repeat(Number(n)))
  const out: Record<string, number> = {}
  for (const [, s, n] of flat.matchAll(/([A-Z][a-z]?)(\d*)/g)) out[s] = (out[s] ?? 0) + Number(n || 1)
  return out
}
function angle(id: string, a: number, b: number, c: number) {
  const p = S[id].atoms.map((x) => x.slice(1) as number[])
  const u = p[a].map((v, i) => v - p[b][i]), w = p[c].map((v, i) => v - p[b][i])
  return (Math.acos(u.reduce((s, v, i) => s + v * w[i], 0) / (Math.hypot(...u) * Math.hypot(...w))) * 180) / Math.PI
}
/** Angles at every atom that has at least two neighbors. */
const anglesAt = (id: string, symbol: string) => S[id].atoms.flatMap(([s], i) => {
  if (s !== symbol) return []
  const nb = S[id].bonds.filter(([a, b]) => a === i || b === i).map(([a, b]) => (a === i ? b : a))
  return nb.flatMap((x, k) => nb.slice(k + 1).map((y) => angle(id, x, i, y)))
})

describe('elements', () => {
  it('has 118 elements with no repeated number or symbol', () => {
    expect(elementData).toHaveLength(118)
    expect(new Set(elementData.map((e) => e.n)).size).toBe(118)
    expect(new Set(elementData.map((e) => e.symbol)).size).toBe(118)
    expect(elementData.map((e) => e.n)).toEqual(Array.from({ length: 118 }, (_, i) => i + 1))
    expect(new Set(Object.values(koElements).map((e) => e.name)).size).toBe(118)
  })
  it('puts every element in its own place', () => {
    const places = elementData.map((e) => (e.group ? `${e.period}/${e.group}` : `${e.category}/${e.n}`))
    expect(new Set(places).size).toBe(118)
    for (const e of elementData) {
      expect(CATEGORIES).toContain(e.category)
      if (e.flame) expect(FLAME_COLOR).toHaveProperty(e.flame)
      if (!e.group) expect(['lanthanide', 'actinide']).toContain(e.category)
    }
  })
  it('has as many electrons in the configuration as the atomic number', () => {
    const core: Record<string, number> = { He: 2, Ne: 10, Ar: 18, Kr: 36, Xe: 54, Rn: 86 }
    for (const e of elementData) {
      const n = e.config.split(' ').reduce((s, p) => s + (p.startsWith('[') ? core[p.slice(1, 3)] : Number(p.slice(2))), 0)
      expect(n, e.symbol).toBe(e.n)
    }
  })
})

describe('element groups', () => {
  it.each(CATEGORIES.map((c) => [c] as const))('%s has its shared features in both languages', (c) => {
    const g = elementGroups.get(c)!
    expect(g.members.length).toBeGreaterThan(5)
    expect(g.traits.length).toBeGreaterThanOrEqual(3)
    for (const v of [g.place, g.state, g.summary, g.name, ...g.traits, ...g.watch, ...g.deep, ...g.parts.map((p) => p.meaning)]) { expect(v.en).toBeTruthy(); expect(v.ko).toBeTruthy() }
    for (const p of [...g.parts, ...(g.familiar ? [g.familiar] : [])]) if (p.hanja) expect([...p.hanja].length, p.ko).toBe([...p.ko].length)
    // The syllable blocks spell the Korean name.
    if (g.parts.length) expect(g.parts.map((p) => p.ko).join('')).toBe(t(`cat.${c}`).ko.replace(/ /g, ''))
    if (g.familiar) expect(g.parts.some((p) => p.hanja && [...p.hanja].some((x) => g.familiar!.hanja.includes(x)))).toBe(true)
  })
  it('shows the same valence electrons the texts describe', () => {
    for (const [c, n] of [['alkali', 1], ['alkaline', 2], ['halogen', 7]] as const) for (const e of elementGroups.get(c)!.members) if (e.valence) expect(e.valence, e.symbol).toBe(n)
  })
})

describe('molecules', () => {
  it('has 64 molecules with the planned number per level', () => {
    expect(moleculeData).toHaveLength(64)
    expect(new Set(moleculeData.map((m) => m.id)).size).toBe(64)
    expect(new Set(Object.values(koMolecules).map((m) => m.name)).size).toBe(64)
    expect([1, 2, 3, 4, 5].map((n) => moleculeData.filter((m) => m.level === n).length)).toEqual([10, 12, 14, 14, 14])
  })
  it.each(moleculeData.map((m) => [m.id, m] as const))('%s: formula, atom list and 3D model agree', (id, m) => {
    const model = count(S[id].atoms.map((a) => a[0]))
    expect(model).toEqual(parse(m.formula))
    expect(model).toEqual(parse(m.display))
    expect(model).toEqual(m.atoms)
  })
  it.each(moleculeData.map((m) => [m.id] as const))('%s: bonds make chemical sense', (id) => {
    const { atoms, bonds } = S[id]
    const valence: Record<string, number[]> = { H: [1], C: [4], N: [3], O: [2], Cl: [1], Br: [1], S: [4, 6], P: [5] }
    const used = atoms.map(() => 0)
    for (const [a, b, o] of bonds) {
      used[a] += o; used[b] += o
      const d = Math.hypot(...[1, 2, 3].map((k) => (atoms[a][k] as number) - (atoms[b][k] as number)))
      expect(d).toBeGreaterThan(0.7); expect(d).toBeLessThan(2.35)
    }
    if (id === 'ozone') expect(used).toEqual([3, 2, 1]) // one resonance form: O=O(+)-O(-)
    else atoms.forEach(([s], i) => expect(valence[s], `${s}${i}`).toContain(used[i]))
    // every atom is connected to the first one
    const seen = new Set([0])
    for (let k = 0; k < atoms.length; k++) for (const [a, b] of bonds) { if (seen.has(a)) seen.add(b); if (seen.has(b)) seen.add(a) }
    expect(seen.size).toBe(atoms.length)
    // atoms that are not bonded stay apart
    for (let i = 0; i < atoms.length; i++) for (let j = i + 1; j < atoms.length; j++)
      expect(Math.hypot(...[1, 2, 3].map((k) => (atoms[i][k] as number) - (atoms[j][k] as number)))).toBeGreaterThan(0.7)
  })
  it('has the right shapes', () => {
    for (const id of ['carbon-dioxide', 'hydrogen-cyanide', 'acetylene']) for (const a of anglesAt(id, 'C')) expect(a, id).toBeGreaterThan(178)
    expect(anglesAt('water', 'O')[0]).toBeGreaterThan(103); expect(anglesAt('water', 'O')[0]).toBeLessThan(106)
    expect(Math.max(...anglesAt('ozone', 'O'))).toBeCloseTo(116.8, 0)
    expect(Math.max(...anglesAt('sulfur-dioxide', 'S'))).toBeCloseTo(119.3, 0)
    for (const a of anglesAt('methane', 'C')) expect(a).toBeCloseTo(109.5, 0)
    for (const a of anglesAt('ammonia', 'N')) { expect(a).toBeGreaterThan(105); expect(a).toBeLessThan(109) }
    for (const a of anglesAt('benzene', 'C')) expect(a).toBeCloseTo(120, 0)
  })
  it('builds C60 with 90 bonds: 60 single and 30 double', () => {
    const b = S.buckminsterfullerene.bonds
    expect([b.filter((x) => x[2] === 1).length, b.filter((x) => x[2] === 2).length]).toEqual([60, 30])
  })
  it('marks resonance where the brief asks for it', () => {
    for (const m of moleculeData) {
      const ring = m.groups.includes('aromatic') || ['ozone', 'sulfur-dioxide'].includes(m.id)
      expect(m.resonance, m.id).toBe(ring)
    }
  })
})

describe('languages', () => {
  const files = readdirSync('src/locales/en')
  const load = (l: string, f: string) => JSON.parse(readFileSync(`src/locales/${l}/${f}`, 'utf8')) as unknown
  const leaves = (o: unknown, path = ''): [string, unknown][] =>
    o && typeof o === 'object' ? Object.entries(o).flatMap(([k, v]) => leaves(v, `${path}/${k}`)) : [[path, o]]
  it('has the same files in both languages', () => expect(readdirSync('src/locales/ko')).toEqual(files))
  it.each(files)('%s has no missing text', (f) => {
    const en = leaves(load('en', f)), ko = leaves(load('ko', f))
    expect(ko.map((x) => x[0]).sort()).toEqual(en.map((x) => x[0]).sort())
    for (const [p, v] of [...en, ...ko]) if (!p.endsWith('/alt')) expect(String(v).trim(), p).not.toBe('')
  })
  it('writes English texts without Hangul, and Korean sentences with it', () => {
    const allowed = /^\/(chlorine|element|atom|molecule|gas|liquid|solid|bond|lactic-acid)/
    for (const f of files) {
      for (const [p, v] of leaves(load('en', f))) if (f !== 'geometry.json' /* it teaches Korean words inside English text */ && !(f === 'ui.json' && ['/root.how', '/root.sameSoundText', '/root.sameMeaningText'].includes(p)) && !(f === 'korean.json' && allowed.test(p.replace('/secrets', '')))) expect(/[가-힣]/.test(String(v)), `${f} ${p}`).toBe(false)
      for (const [p, v] of leaves(load('ko', f))) if (f !== 'geometry.json' && p !== '/app.name' /* the brand name is the same in both languages */ && String(v).length > 12 && !/^[\d\s().,°×+=/·:πr²³V-]+$/.test(String(v))) expect(/[가-힣]/.test(String(v)), `${f} ${p}: ${v}`).toBe(true)
    }
  })
  it('uses the same slots in both languages', () => {
    const slots = (s: string) => [...new Set([...s.matchAll(/\{(\w+)/g)].map((m) => m[1]))].sort()
    const en = load('en', 'ui.json') as Record<string, string>, ko = load('ko', 'ui.json') as Record<string, string>
    for (const k of Object.keys(en)) expect(slots(ko[k]), k).toEqual(slots(en[k]))
  })
  it('has every key the data asks for', () => {
    const ui = load('en', 'ui.json') as Record<string, string>
    for (const m of moleculeData) for (const k of [`shape.${m.shape}`, `polar.${m.polarity}`, ...m.hazards.map((h) => `hz.${h}`), ...m.groups.map((g) => `group.${g}`), `mol.src.${S[m.id].source}`]) expect(ui, m.id).toHaveProperty([k])
    for (const e of elementData) { expect(ui).toHaveProperty([`cat.${e.category}`]); if (e.flame) expect(ui).toHaveProperty([`flame.${e.flame}`]) }
    for (const s of wordSets) expect(ui).toHaveProperty([`ko.set.${s.id}`])
  })
})

describe('Korean lessons and geometry', () => {
  it('has 30 science words', () => expect(words).toHaveLength(30))
  it('gives a meaning for every tappable word', () => {
    for (const r of [...sentences, ...stories]) {
      expect(r.ko.match(/\[/g)?.length).toBe(r.glosses.length)
      for (const g of r.glosses) { expect(g.en).toBeTruthy(); expect(r.ko).toContain(`[${g.ko}]`) }
    }
    for (const s of koreanData.sentences) expect(new Set(s.wrong).size).toBe(3)
  })
  it('has a picture for every geometry word', () => expect([...termFigureIds].sort()).toEqual([...termById.keys()].sort()))
  it('geometry references exist and figures are drawn', () => {
    const units = new Set(geometryData.units.map((u) => u.id)), mols = new Set(moleculeData.map((m) => m.id))
    for (const u of geometryData.units) { for (const x of u.termIds) expect(termById.has(x), x).toBe(true); for (const l of u.lessons) if (l.figure) expect(figureIds).toContain(l.figure) }
    for (const q of geometryData.quiz) { expect(units.has(q.unitId)).toBe(true); expect(termById.has(q.termId)).toBe(true); expect(q.answerIndex).toBeLessThan(4) }
    for (const [id, l] of geometryLinks) { expect(mols.has(id)).toBe(true); for (const x of l.termIds) expect(termById.has(x)).toBe(true) }
  })
})

describe('word families', () => {
  it('splits every example word into parts that all have a meaning', () => {
    expect(new Set(rootWords.map((w) => w.ko)).size).toBe(rootWords.length)
    for (const w of rootWords) {
      expect([...w.hanja].length, w.ko).toBe([...w.ko].length)
      for (const p of w.parts) { expect(p.meaning.en, w.ko).toBeTruthy(); expect(p.meaning.ko, w.ko).toBeTruthy() }
      expect(w.meaning.en, w.ko).toBeTruthy(); expect(w.meaning.ko, w.ko).toBeTruthy()
    }
  })
  it('gives each family at least three words and one place', () => {
    expect(new Set(roots.map((r) => r.char)).size).toBe(roots.length)
    for (const r of roots) expect(r.words.length, r.char).toBeGreaterThanOrEqual(3)
  })
  it('covers the everyday words and keeps same-sounding families apart', () => {
    const has = (c: string) => rootByChar.get(c)!.words.map((w) => w.ko)
    expect(has('室')).toContain('화장실'); expect(has('場')).toContain('운동장'); expect(has('水')).toContain('수영')
    expect(has('水')).not.toContain('수학')
    expect(soundsLike(rootByChar.get('水')!).map((r) => r.char)).toEqual(expect.arrayContaining(['數', '手']))
  })
  it('uses the same Hanja for a word everywhere in the app', () => {
    const hanja = new Map(rootWords.map((w) => [w.ko, w.hanja]))
    for (const w of words) if (w.hanja && hanja.has(w.word.ko)) expect(w.hanja, w.word.ko).toBe(hanja.get(w.word.ko))
    for (const x of termById.values()) if (x.hanja && hanja.has(x.word.ko)) expect(x.hanja, x.word.ko).toBe(hanja.get(x.word.ko))
    for (const s of secrets) if (hanja.has(s.word.ko)) expect(s.parts.map((p) => p.hanja).join(''), s.word.ko).toBe(hanja.get(s.word.ko))
  })
  it('never offers two right answers for a parts question', () => {
    const sums = rootWords.map((w) => w.parts.map((p) => p.meaning.en).join('+'))
    expect(new Set(sums).size).toBe(sums.length)
  })
})
