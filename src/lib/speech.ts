import { useSyncExternalStore } from 'react'
import { getState } from './store'

export type VoiceStatus = 'loading' | 'ready' | 'none'
const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null
let status: VoiceStatus = synth ? 'loading' : 'none'
let voice: SpeechSynthesisVoice | null = null
let warn = false
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

function refresh(final = false) {
  const voices = synth?.getVoices() ?? []
  const korean = voices.filter((v) => /^ko([-_]|$)/i.test(v.lang))
  voice = korean.find((v) => v.localService) ?? korean[0] ?? null
  if (voice) { status = 'ready'; warn = false } else if (voices.length || final) status = 'none'
  emit()
}
if (synth) {
  refresh()
  synth.addEventListener?.('voiceschanged', () => refresh())
  setTimeout(() => refresh(true), 2500)
}

/** Reads Korean text out loud. Must be called from a tap (Safari requires it). */
export function speak(text: string, slow = getState().slow) {
  if (!synth) { warn = true; emit(); return }
  if (!voice) refresh()
  if (!voice && status === 'none') { warn = true; emit(); return }
  synth.cancel()
  const u = new SpeechSynthesisUtterance(text.replace(/[[\]]/g, '').replace(/\s*\([^)]*\)/g, ''))
  u.lang = 'ko-KR'
  if (voice) u.voice = voice
  u.rate = slow ? 0.55 : 0.95
  synth.speak(u)
}
export const stopSpeaking = () => synth?.cancel()
export const dismissVoiceWarning = () => { warn = false; emit() }

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
export const useVoiceStatus = () => useSyncExternalStore(subscribe, () => status)
export const useVoiceWarning = () => useSyncExternalStore(subscribe, () => warn)
