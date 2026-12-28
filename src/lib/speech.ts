import { useSyncExternalStore } from 'react'

export type VoiceStatus = 'loading' | 'ready' | 'none'
const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null
export type SpeechLang = 'ko' | 'en'
const LANGS: SpeechLang[] = ['ko', 'en']
const first: VoiceStatus = synth ? 'loading' : 'none'
const status: Record<SpeechLang, VoiceStatus> = { ko: first, en: first }
const voice: Record<SpeechLang, SpeechSynthesisVoice | null> = { ko: null, en: null }
let warn: SpeechLang | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

// Apple devices list joke voices (Albert, Bells, ...) as U.S. English too, so clear voices are asked for by name.
const CLEAR_ENGLISH = [/^Samantha/, /^Google US English/, /^Microsoft (Aria|Jenny|Zira)/, /^Alex$/]

type Voice = Pick<SpeechSynthesisVoice, 'name' | 'lang' | 'localService' | 'default'>
export function pickVoice<V extends Voice>(voices: V[], lang: SpeechLang): V | null {
  const own = voices.filter((v) => new RegExp(`^${lang}([-_]|$)`, 'i').test(v.lang))
  if (lang === 'ko') return own.find((v) => v.localService) ?? own[0] ?? null
  const us = own.filter((v) => /^en[-_]US/i.test(v.lang))
  for (const name of CLEAR_ENGLISH) { const hit = us.find((v) => name.test(v.name)); if (hit) return hit }
  return us.find((v) => v.default) ?? us[0] ?? own.find((v) => v.default) ?? own[0] ?? null
}

function refresh(final = false) {
  const voices = synth?.getVoices() ?? []
  for (const l of LANGS) {
    voice[l] = pickVoice(voices, l)
    if (voice[l]) { status[l] = 'ready'; if (warn === l) warn = null } else if (voices.length || final) status[l] = 'none'
  }
  emit()
}
if (synth) {
  refresh()
  synth.addEventListener?.('voiceschanged', () => refresh())
  setTimeout(() => refresh(true), 2500)
}

/** Reads a text out loud in Korean or English. Must be called from a tap (Safari requires it). */
export function speak(text: string, lang: SpeechLang = 'ko') {
  if (!synth) { warn = lang; emit(); return }
  if (!voice[lang]) refresh()
  if (!voice[lang] && status[lang] === 'none') { warn = lang; emit(); return }
  synth.cancel()
  const u = new SpeechSynthesisUtterance(text.replace(/[[\]]/g, '').replace(/\s*\([^)]*\)/g, ''))
  u.lang = lang === 'ko' ? 'ko-KR' : 'en-US'
  if (voice[lang]) u.voice = voice[lang]
  u.rate = 0.95
  synth.speak(u)
}
export const stopSpeaking = () => synth?.cancel()
export const dismissVoiceWarning = () => { warn = null; emit() }

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
/** Whether this device can read Korean. */
export const useVoiceStatus = () => useSyncExternalStore(subscribe, () => status.ko)
export const useVoiceWarning = () => useSyncExternalStore(subscribe, () => warn)
