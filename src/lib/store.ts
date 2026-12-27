import { useSyncExternalStore } from 'react'

export type LangMode = 'en' | 'both' | 'ko'
export type Subject = 'science' | 'korean' | 'math'
export type Topic = 'elements' | 'molecules' | 'words' | 'terms' | 'roots'
export interface SavedQuestion { type: string; id: string }
interface Score { right: number; total: number }

export interface AppState {
  lang: LangMode
  roman: boolean
  slow: boolean
  deep: boolean
  known: Record<Topic, string[]>
  tricky: string[]
  missed: SavedQuestion[]
  scores: Record<Subject, Score>
}

const KEY = 'atoms-to-molecules/v1'
const fresh = (): AppState => ({
  lang: 'both', roman: false, slow: false, deep: false,
  known: { elements: [], molecules: [], words: [], terms: [], roots: [] },
  tricky: [], missed: [],
  scores: { science: { right: 0, total: 0 }, korean: { right: 0, total: 0 }, math: { right: 0, total: 0 } },
})

const strings = (x: unknown): string[] => (Array.isArray(x) ? [...new Set(x.filter((s): s is string => typeof s === 'string'))] : [])

/** Reads saved data defensively: anything missing or broken falls back to the default. */
export function parseState(raw: string | null): AppState {
  const base = fresh()
  if (!raw) return base
  try {
    const s = JSON.parse(raw) as Partial<AppState>
    if (s.lang === 'en' || s.lang === 'both' || s.lang === 'ko') base.lang = s.lang
    base.roman = s.roman === true
    base.slow = s.slow === true
    base.deep = s.deep === true
    for (const k of Object.keys(base.known) as Topic[]) base.known[k] = strings(s.known?.[k])
    base.tricky = strings(s.tricky)
    if (Array.isArray(s.missed)) base.missed = s.missed.filter((m) => typeof m?.type === 'string' && typeof m?.id === 'string').map(({ type, id }) => ({ type, id }))
    for (const k of Object.keys(base.scores) as Subject[]) {
      const v = s.scores?.[k]
      if (v && Number.isInteger(v.right) && Number.isInteger(v.total) && v.right >= 0 && v.right <= v.total) base.scores[k] = { right: v.right, total: v.total }
    }
    return base
  } catch {
    return fresh()
  }
}

function load(): AppState {
  try { return parseState(localStorage.getItem(KEY)) } catch { return fresh() } // storage can be blocked
}

let state = load()
const listeners = new Set<() => void>()

export const getState = () => state
export function update(fn: (s: AppState) => Partial<AppState>) {
  state = { ...state, ...fn(state) }
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* keep working without saving */ }
  listeners.forEach((l) => l())
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
export function useStore<T>(pick: (s: AppState) => T): T {
  return useSyncExternalStore(subscribe, () => pick(state))
}

const toggle = (list: string[], id: string, on: boolean) => (on ? (list.includes(id) ? list : [...list, id]) : list.filter((x) => x !== id))

export const setKnown = (topic: Topic, id: string, on: boolean) =>
  update((s) => ({ known: { ...s.known, [topic]: toggle(s.known[topic], id, on) } }))
export const setTricky = (id: string, on: boolean) => update((s) => ({ tricky: toggle(s.tricky, id, on) }))
export const addScore = (subject: Subject, right: boolean) =>
  update((s) => ({ scores: { ...s.scores, [subject]: { right: s.scores[subject].right + (right ? 1 : 0), total: s.scores[subject].total + 1 } } }))
export const setMissed = (q: SavedQuestion, on: boolean) =>
  update((s) => {
    const rest = s.missed.filter((m) => m.type !== q.type || m.id !== q.id)
    return { missed: on ? [...rest, { type: q.type, id: q.id }] : rest }
  })
export const resetRecord = () => update(({ lang, roman, slow, deep }) => ({ ...fresh(), lang, roman, slow, deep }))
