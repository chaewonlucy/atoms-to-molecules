import { describe, expect, it } from 'vitest'
import { elementBySymbol, elements, moleculeById, molecules } from '../src/lib/content'
import { bondsOf, dotDrawing, emptyPlaces, extraBonds, levelReason, massNumber, neutrons, shells } from '../src/lib/atoms'

const el = (s: string) => elementBySymbol.get(s)!

describe('atoms', () => {
  it('puts every electron in a shell and never overfills one', () => {
    for (const e of elements) {
      const list = shells(e)
      expect(list.reduce((a, b) => a + b, 0), e.symbol).toBe(e.n)
      list.forEach((n, i) => { expect(n, e.symbol).toBeGreaterThan(0); expect(n, e.symbol).toBeLessThanOrEqual(2 * (i + 1) ** 2) })
      expect(list.at(-1), e.symbol).toBeLessThanOrEqual(e.symbol === 'Pd' ? 18 : 8) // palladium really has no electrons in its fifth shell
    }
    expect(shells(el('O'))).toEqual([2, 6]); expect(shells(el('Ca'))).toEqual([2, 8, 8, 2]); expect(shells(el('Br'))).toEqual([2, 8, 18, 7])
  })
  it('has a neutron count for every element', () => {
    for (const e of elements) {
      expect(neutrons(e), e.symbol).toBeGreaterThanOrEqual(0)
      expect(Math.abs(massNumber(e) - Number(e.mass)), e.symbol).toBeLessThan(3)
      if (e.massNumberOnly) expect(massNumber(e), e.symbol).toBe(Number(e.mass))
    }
    expect(['H', 'C', 'O', 'Cl', 'U'].map((s) => neutrons(el(s)))).toEqual([0, 6, 8, 18, 146])
  })
  it('counts the empty places that make bonds', () => {
    expect(['H', 'C', 'N', 'O', 'Cl', 'Br', 'P', 'S', 'He', 'Ne'].map((s) => emptyPlaces(el(s)))).toEqual([1, 4, 3, 2, 1, 1, 3, 2, 0, 0])
    expect(emptyPlaces(el('Na'))).toBeNull(); expect(emptyPlaces(el('Og'))).toBeNull()
  })
})

describe('molecule levels and dot drawings', () => {
  it.each(molecules.map((m) => [m.id, m] as const))('%s is in the level its reason gives', (_, m) => {
    const why = levelReason(m)
    expect(why.level).toBe(m.level)
    expect(`${why.text.en}${why.text.ko}`).not.toMatch(/[{}]|undefined/)
  })
  it('makes as many bonds as empty places, except for S, P and ozone', () => {
    for (const m of molecules) for (const x of extraBonds(m.id)) expect(['S', 'P'], m.id).toContain(x.symbol)
    expect(extraBonds('sulfuric-acid')).toEqual([{ symbol: 'S', bonds: 6, empty: 2 }])
  })
  it('draws every molecule in Levels 1 and 2', () => { for (const m of molecules.filter((x) => x.level < 3)) expect(dotDrawing(m.id), m.id).not.toBeNull() })
  it('draws every outer electron once and fills every shell', () => {
    for (const m of molecules) {
      const d = dotDrawing(m.id)
      if (!d) continue
      expect(d.shared.length + d.atoms.reduce((s, a) => s + a.lone.length * 2, 0), m.id).toBe(Object.entries(m.atoms).reduce((s, [x, n]) => s + shells(el(x)).at(-1)! * n, 0))
      if (m.id === 'sulfur-dioxide') continue // S is drawn with 10
      const has = d.atoms.map((a) => a.lone.length * 2 + d.shared.filter((p) => Math.hypot(p.x - a.x, p.y - a.y) < a.r).length)
      expect(has, m.id).toEqual(d.atoms.map((a) => (a.symbol === 'H' ? 2 : 8)))
    }
    expect(bondsOf('nitrogen', 0)).toBe(3); expect(moleculeById.get('water')!.shape).toBe('bent')
  })
})
