import { useSyncExternalStore } from 'react'

const read = () => window.location.hash.replace(/^#\/?/, '')
const subscribe = (l: () => void) => { window.addEventListener('hashchange', l); return () => window.removeEventListener('hashchange', l) }
/** "#/elements/26" -> ['elements', '26'] */
export function useRoute(): string[] {
  const hash = useSyncExternalStore(subscribe, read)
  return hash.split('/').filter(Boolean).map((s) => { try { return decodeURIComponent(s) } catch { return s } })
}
export const go = (path: string) => { window.location.hash = path }
