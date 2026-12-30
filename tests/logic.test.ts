import { pickVoice } from '../src/lib/speech'
import { describe, expect, it } from 'vitest'
import { fill, withJosa } from '../src/lib/josa'
import { letters, romanize } from '../src/lib/hangul'
import { buildQuiz, makeQuestion, poolSize, STAGES, type Range } from '../src/lib/quiz'
import { elements, isomersOf, moleculeById, molecules, molarMass, t } from '../src/lib/content'
import { parseState } from '../src/lib/store'

describe('Korean helpers', () => {
  it('picks the right particle', () => {
    expect(withJosa('물', '을/를')).toBe('물을'); expect(withJosa('산소', '을/를')).toBe('산소를')
    expect(withJosa('철', '이에요/예요')).toBe('철이에요'); expect(withJosa('소듐 (나트륨)', '은/는')).toBe('소듐 (나트륨)은')
    expect(withJosa('물', '으로/로')).toBe('물로')
    expect(fill('{name|을/를} 만들어 보세요!', { name: '물' })).toBe('물을 만들어 보세요!')
  })
  it('splits letters', () => { expect(letters('산')).toEqual(['ㅅ', 'ㅏ', 'ㄴ']); expect(letters('소')).toEqual(['ㅅ', 'ㅗ']) })
  it.each([['수소', 'suso'], ['산소', 'sanso'], ['질소', 'jilso'], ['원자', 'wonja'], ['분자', 'bunja'], ['결합', 'gyeolhap'], ['철', 'cheol'], ['한국어', 'hangugeo'], ['물은', 'mureun'], ['독립', 'dongnip'], ['신라', 'silla'], ['종로', 'jongno'], ['좋고', 'joko'], ['같이', 'gachi'], ['끓어요', 'kkeureoyo'], ['있어요', 'isseoyo'], ['액체', 'aekche'], ['이루어져 있어요', 'irueojyeo isseoyo']])('romanizes %s as %s', (ko, en) => expect(romanize(ko)).toBe(en))
})

describe('quiz', () => {
  const ranges = Object.keys(STAGES) as Range[]
  const setups = ranges.flatMap((range) => STAGES[range].map((s) => ({ range, stage: s.id })))
  it.each(setups)('$range / $stage gives complete questions', ({ range, stage }) => {
    for (const count of [10, 20, 'all'] as const) for (const deep of [false, true]) {
      const qs = buildQuiz({ range, stage, count, deep })
      const pool = poolSize({ range, stage, count, deep })
      if (count === 'all') expect(qs).toHaveLength(pool)
      else expect(qs.length).toBeGreaterThanOrEqual(Math.min(count, pool)), expect(qs.length).toBeLessThanOrEqual(count)
      expect(new Set(qs.map((q) => q.type + q.id)).size).toBe(qs.length)
      for (const q of qs) {
        expect(q.prompt.en && q.prompt.ko && q.explain.en && q.explain.ko).toBeTruthy()
        expect(JSON.stringify([q.prompt, q.explain])).not.toMatch(/[{}]\w+[|}]|undefined/)
        if (q.kind === 'choice') {
          expect(q.options.filter((o) => o.key === q.answer)).toHaveLength(1)
          expect(q.options).toHaveLength(q.type === 'polarity' ? 2 : 4)
          expect(new Set(q.options.map((o) => o.label.en)).size, `${q.type} ${q.id}`).toBe(q.options.length)
          expect(new Set(q.options.map((o) => o.label.ko)).size, `${q.type} ${q.id}`).toBe(q.options.length)
        }
        if (q.kind === 'build') { for (const s of Object.keys(q.target)) expect(q.tray).toContain(s); expect(q.tray).toHaveLength(Object.keys(q.target).length + 2) }
        if (q.kind === 'blocks') for (const ch of new Set(q.answer)) expect(q.blocks.filter((b) => b === ch).length).toBeGreaterThanOrEqual([...q.answer].filter((c) => c === ch).length)
        const again = makeQuestion(q) // saved questions can be rebuilt for Review
        expect(again?.type).toBe(q.type)
      }
    }
  })
  it('never asks for a name from the formula when isomers share it', () => {
    for (const m of molecules) expect(!!makeQuestion({ type: 'formula2name', id: m.id }), m.id).toBe(isomersOf(m).length === 0)
    expect(isomersOf(moleculeById.get('glucose')!).map((m) => m.id)).toEqual(['fructose'])
  })
  it('does not ask for the category of elements whose category is only predicted', () => {
    for (const e of elements.filter((x) => x.predicted)) expect(makeQuestion({ type: 'category', id: String(e.n) })).toBeNull()
  })
  it('skips listening questions when there is no Korean voice', () => {
    expect(buildQuiz({ range: 'korean', stage: 'all', count: 'all', deep: false }, false).some((q) => q.type === 'listen')).toBe(false)
  })
  it('fills in names naturally', () => {
    expect(makeQuestion({ type: 'build', id: 'water' })!.prompt).toEqual({ en: 'Build water!', ko: '물을 만들어 보세요!' })
    expect(t('ex.element', { sym: 'Fe', name: elements[25].name, n: 26 }).ko).toBe('Fe의 이름은 철이에요. 원자 번호는 26번이에요.')
    expect(molarMass(moleculeById.get('water')!)).toBe('18.02')
  })
  it('mixes in names that start with the symbol letter, so English does not give the answer away', () => {
    for (const e of elements) {
      const q = makeQuestion({ type: 'sym2name', id: String(e.n) })!
      if (q.kind !== 'choice') throw new Error('expected choices')
      expect(new Set(q.options.map((o) => o.key)).size, e.symbol).toBe(4)
      const wrong = q.options.filter((o) => o.key !== q.answer)
      const possible = elements.some((x) => x.n !== e.n && x.name.en[0] === e.symbol[0])
      expect(wrong.some((o) => o.label.en[0] === e.symbol[0]), e.symbol).toBe(possible)
    }
  })
})

describe('saved progress', () => {
  it('survives broken data', () => {
    expect(parseState('not json').lang).toBe('both')
    expect(parseState('{"lang":"xx","known":{"elements":[1,"2","2"]},"scores":{"science":{"right":5,"total":2}},"missed":[{"a":1}]}'))
      .toMatchObject({ lang: 'both', known: { elements: ['2'], molecules: [] }, scores: { science: { right: 0, total: 0 } }, missed: [] })
  })
})

describe('voices', () => {
  const v = (name: string, lang: string) => ({ name, lang, localService: true, default: false })
  it('picks one voice per language and avoids joke voices', () => {
    const list = [v('Albert', 'en-US'), v('Daniel', 'en-GB'), v('Samantha', 'en-US'), v('Yuna', 'ko-KR')]
    expect(pickVoice(list, 'en')?.name).toBe('Samantha')
    expect(pickVoice(list, 'ko')?.name).toBe('Yuna')
    expect(pickVoice([v('Daniel', 'en-GB')], 'en')?.name).toBe('Daniel')
    expect(pickVoice([v('Yuna', 'ko-KR')], 'en')).toBeNull()
  })
  it('gives Korean syllable questions no English sound', () => {
    expect(makeQuestion({ type: 'root', id: '水' })!.say!.en).toBeUndefined()
    expect(makeQuestion({ type: 'sym2name', id: '11' })!.say!.en).toBe('Sodium')
  })
})
