// Korean particles change with the last sound of the word before them (물은 / 산소는).
const DIGIT_FINAL: Record<string, number> = { '0': 21, '1': 8, '2': 0, '3': 16, '4': 0, '5': 0, '6': 1, '7': 8, '8': 8, '9': 0 }

function finalConsonant(word: string): number {
  const w = word.replace(/\s*\([^)]*\)\s*$/, '').replace(/['"’”\s]+$/, '')
  const ch = w.at(-1) ?? ''
  const code = ch.charCodeAt(0) - 0xac00
  if (code >= 0 && code < 11172) return code % 28
  return DIGIT_FINAL[ch] ?? 0
}

/** pair is "with final consonant / without", e.g. "은/는". */
export function withJosa(word: string, pair: string): string {
  const [closed, open] = pair.split('/')
  const f = finalConsonant(word)
  if (closed === '으로') return word + (f === 0 || f === 8 ? open : closed)
  return word + (f ? closed : open)
}

/** Fills {name} and {name|은/는} slots. */
export function fill(template: string, vars: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)(?:\|([^}]+))?\}/g, (whole, key: string, pair?: string) => {
    if (!(key in vars)) return whole
    const v = String(vars[key])
    return pair ? withJosa(v, pair) : v
  })
}
