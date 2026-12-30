// Electron shells, empty places, and why each molecule is in its level. Everything here is counted from src/data.
import isotopes from '../data/isotopes.json'
import structures from '../data/structures.json'
import { elementByNumber, elementBySymbol, moleculeById, t, type Bi, type Element, type Molecule } from './content'

type Structure = { atoms: [string, number, number, number][]; bonds: [number, number, number][] }
const all = structures as unknown as Record<string, Structure>
const CORE: Record<string, number> = { He: 2, Ne: 10, Ar: 18, Kr: 36, Xe: 54, Rn: 86 }

/** Electrons in each shell, from the inside: [He] 2s2 2p4 -> [2, 6] */
export function shells(e: Element): number[] {
  const out: number[] = []
  for (const part of e.config.split(' ')) {
    if (part.startsWith('[')) shells(elementByNumber.get(CORE[part.slice(1, 3)])!).forEach((n, i) => { out[i] = n })
    else { const i = Number(part[0]) - 1; out[i] = (out[i] ?? 0) + Number(part.slice(2)) }
  }
  return out
}
/** Mass number of the most common natural isotope, or of one known isotope when none is common in nature. */
export const massNumber = (e: Element) => (isotopes as Record<string, number>)[e.n]
export const neutrons = (e: Element) => massNumber(e) - e.n
/** Empty places in the outer shell. Only for nonmetals, where the count tells the number of bonds. */
export function emptyPlaces(e: Element): number | null {
  if (e.n === 1) return 1
  if (e.predicted) return null
  if (e.category === 'noble') return 0
  return e.category === 'nonmetal' || e.category === 'halogen' ? 8 - shells(e).at(-1)! : null
}

export interface Slot { deg: number; filled: boolean }
/**
 * Where the electrons of one shell are drawn. Places come in pairs, at the top, bottom, right and left. The first shell has just one pair.
 * Each pair gets one electron before any gets two, so an empty place is always next to a single electron: the one that will be shared.
 */
export function shellSlots(electrons: number, empty = 0, first = false): Slot[] {
  const total = electrons + empty
  if (total > 8) return Array.from({ length: total }, (_, k) => ({ deg: 90 - (k * 360) / total, filled: k < electrons }))
  const spots = first ? [90] : [90, 270, 0, 180]
  const single = spots.slice(0, Math.min(electrons, spots.length))
  const double = (first ? spots : [90, 180, 270, 0]).slice(0, Math.max(0, electrons - spots.length))
  const out: Slot[] = []
  for (const deg of single) {
    const two = double.includes(deg)
    if (!two && !empty) { out.push({ deg, filled: true }); continue }
    out.push({ deg: deg + 9, filled: true }, { deg: deg - 9, filled: two })
  }
  return out
}

/** How many bonds one atom makes in the model. A double bond counts as two. */
export const bondsOf = (id: string, atom: number) => all[id].bonds.reduce((s, [a, b, o]) => s + (a === atom || b === atom ? o : 0), 0)
/** Elements that make more bonds than they have empty places, such as S in sulfuric acid. */
export function extraBonds(id: string): { symbol: string; bonds: number; empty: number }[] {
  if (id === 'ozone') return []
  const out = new Map<string, { symbol: string; bonds: number; empty: number }>()
  all[id].atoms.forEach(([symbol], i) => {
    const bonds = bondsOf(id, i), empty = emptyPlaces(elementBySymbol.get(symbol)!)!
    if (bonds > empty) out.set(symbol, { symbol, bonds, empty })
  })
  return [...out.values()]
}

/** English element names are lowercase inside a sentence. */
export const midSentence = (n: Bi): Bi => ({ en: n.en.toLowerCase(), ko: n.ko })

/** The level a molecule belongs to, worked out from its atoms and bonds, and the reason in words. */
export function levelReason(m: Molecule): { level: number; text: Bi } {
  const { atoms, bonds } = all[m.id]
  const name = (s: string) => midSentence(elementBySymbol.get(s)!.name)
  const kinds = Object.keys(m.atoms), heavy = atoms.filter(([s]) => s !== 'H').length, carbons = m.atoms.C ?? 0
  if (bonds.length >= atoms.length) return { level: 5, text: t('lv.why.ring') }
  const center = atoms.findIndex((_, i) => bondsOf(m.id, i) > 4)
  if (center >= 0) return { level: 5, text: t('lv.why.center', { name: name(atoms[center][0]), n: bondsOf(m.id, center) }) }
  if (kinds.length === 1 && m.total === 2) return { level: 1, text: t('lv.why.pair', { name: name(kinds[0]) }) }
  if (heavy === 1) return { level: 1, text: t('lv.why.hydride', { name: name(kinds.find((s) => s !== 'H')!) }) }
  if (m.total <= 5 && carbons <= 1 && m.id !== 'formic-acid') return { level: 2, text: t('lv.why.mix', { total: m.total, heavy }) }
  if (bonds.some(([a, b, o]) => o === 2 && [atoms[a][0], atoms[b][0]].sort().join('') === 'CO')) return { level: 4, text: t('lv.why.carbonyl') }
  const oh = atoms.filter(([s], i) => s === 'O' && bonds.some(([a, b]) => (a === i && atoms[b][0] === 'H') || (b === i && atoms[a][0] === 'H'))).length
  if (oh > 1) return { level: 4, text: t('lv.why.polyol', { n: oh }) }
  const other = kinds.find((s) => s !== 'H' && s !== 'C')
  if (carbons > 1) return { level: 3, text: t('lv.why.chain', { n: carbons }) }
  return { level: 3, text: t('lv.why.chainOther', { name: name(other!), total: m.total }) }
}

export interface DotAtom { symbol: string; x: number; y: number; r: number; hollow: boolean; lone: number[]; away: [number, number] }
export interface DotPair { x: number; y: number; from: number }
export interface DotDrawing { atoms: DotAtom[]; shared: DotPair[]; width: number; height: number }

const OVERLAP = 26
const turn = (d: number) => (d * Math.PI) / 180
const apart = (a: number, b: number) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d) }
/** Spreads n electron pairs as far as possible from the bonds and from each other. */
function spread(n: number, taken: number[]): number[] {
  let best: number[] = [], score = -1
  const go = (from: number, list: number[]) => {
    if (list.length === n) {
      const s = Math.min(...list.flatMap((a, i) => [...taken, ...list.slice(i + 1)].map((b) => apart(a, b))))
      if (s > score) { score = s; best = list }
      return
    }
    for (let a = from; a < 360; a += 10) go(a + 10, [...list, a])
  }
  if (n) go(0, [])
  return best
}

/** A flat dot drawing for a small molecule: one center atom with neighbors, or a row of up to four atoms. */
export function dotDrawing(id: string): DotDrawing | null {
  const { atoms, bonds } = all[id]
  const next = (i: number) => bonds.filter(([a, b]) => a === i || b === i).map(([a, b]) => (a === i ? b : a))
  const radius = (i: number) => (atoms[i][0] === 'H' ? 34 : 46)
  const at: ([number, number] | undefined)[] = atoms.map(() => undefined)
  const put = (i: number, from: number, deg: number) => {
    const d = radius(i) + radius(from) - OVERLAP
    at[i] = [at[from]![0] + d * Math.cos(turn(deg)), at[from]![1] - d * Math.sin(turn(deg))]
  }
  const center = atoms.findIndex((_, i) => next(i).length === atoms.length - 1)
  if (center >= 0 && atoms.length <= 5) {
    at[center] = [0, 0]
    const bent = moleculeById.get(id)!.shape === 'bent'
    // Ammonia keeps the top free for its unshared pair.
    const three = moleculeById.get(id)!.shape === 'pyramidal' ? [180, 270, 0] : [90, 210, 330]
    const angles = [[0], bent ? [218, 322] : [180, 0], three, [90, 180, 270, 0]][atoms.length - 2]
    next(center).forEach((i, k) => put(i, center, angles[k]))
  } else if (atoms.length === 4 && atoms.every((_, i) => next(i).length <= 2)) {
    let here = atoms.findIndex((_, i) => next(i).length === 1), last = -1
    at[here] = [0, 0]
    for (let k = 1; k < 4; k++) { const n = next(here).find((x) => x !== last)!; put(n, here, 0); last = here; here = n }
  } else return null

  const p = at as [number, number][]
  const given = atoms.map(() => 0), shared: DotPair[] = []
  // When an element is bonded to itself, one side is drawn with hollow dots.
  const hollow = atoms.map(() => false)
  const order = atoms.map((_, i) => i).sort((a, b) => next(b).length - next(a).length || a - b)
  for (const i of order) for (const j of next(i)) if (atoms[i][0] === atoms[j][0] && !hollow[i] && order.indexOf(j) > order.indexOf(i)) hollow[j] = true
  for (const [a, b, o] of bonds) {
    const len = Math.hypot(p[b][0] - p[a][0], p[b][1] - p[a][1])
    const ux = (p[b][0] - p[a][0]) / len, uy = (p[b][1] - p[a][1]) / len
    // Middle of the overlap: the two circles reach OVERLAP / 2 past it on each side.
    const mid = radius(a) - OVERLAP / 2
    // In ozone the center atom gives both electrons of the single bond.
    const donor = id === 'ozone' && o === 1 ? (next(a).length > 1 ? a : b) : null
    for (let k = 0; k < o; k++) {
      const off = (k - (o - 1) / 2) * 14
      for (const [who, s] of [[a, -1], [b, 1]] as const) {
        const from = donor ?? who
        given[from]++
        shared.push({ from, x: p[a][0] + ux * (mid + s * 5.2) - uy * off, y: p[a][1] + uy * (mid + s * 5.2) + ux * off })
      }
    }
  }
  const drawn = atoms.map(([symbol], i): DotAtom => {
    const left = shells(elementBySymbol.get(symbol)!).at(-1)! - given[i]
    const taken = next(i).map((j) => (Math.atan2(p[i][1] - p[j][1], p[j][0] - p[i][0]) * 180) / Math.PI)
    // An end atom moves its letter away from the shared dots.
    const away: [number, number] = taken.length === 1 ? [-Math.cos(turn(taken[0])) * 9, Math.sin(turn(taken[0])) * 9] : [0, 0]
    return { symbol, away, x: p[i][0], y: p[i][1], r: radius(i), hollow: hollow[i], lone: spread(left / 2, taken) }
  })
  const pad = 10
  const x0 = Math.min(...drawn.map((a) => a.x - a.r)) - pad, y0 = Math.min(...drawn.map((a) => a.y - a.r)) - pad
  for (const q of [...drawn, ...shared]) { q.x -= x0; q.y -= y0 }
  return { atoms: drawn, shared, width: Math.max(...drawn.map((a) => a.x + a.r)) + pad, height: Math.max(...drawn.map((a) => a.y + a.r)) + pad }
}
