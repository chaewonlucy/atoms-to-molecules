const L = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ']
const V = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ']
const T = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ']

const RL = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h']
const RV = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i']
// Final consonant -> [sound at the end of a syllable, what stays when the next syllable starts with ㅇ, what moves over]
const CODA: Record<string, [string, string, string]> = {
  ㄱ: ['k', '', 'g'], ㄲ: ['k', '', 'kk'], ㄳ: ['k', 'k', 's'], ㄴ: ['n', '', 'n'], ㄵ: ['n', 'n', 'j'], ㄶ: ['n', '', 'n'],
  ㄷ: ['t', '', 'd'], ㄹ: ['l', '', 'r'], ㄺ: ['k', 'l', 'g'], ㄻ: ['m', 'l', 'm'], ㄼ: ['l', 'l', 'b'], ㄽ: ['l', 'l', 's'], ㄾ: ['l', 'l', 't'],
  ㄿ: ['p', 'l', 'p'], ㅀ: ['l', '', 'r'], ㅁ: ['m', '', 'm'], ㅂ: ['p', '', 'b'], ㅄ: ['p', 'p', 's'], ㅅ: ['t', '', 's'], ㅆ: ['t', '', 'ss'],
  ㅇ: ['ng', 'ng', ''], ㅈ: ['t', '', 'j'], ㅊ: ['t', '', 'ch'], ㅋ: ['k', '', 'k'], ㅌ: ['t', '', 't'], ㅍ: ['p', '', 'p'], ㅎ: ['t', '', ''],
}

interface Syllable { l: number; v: number; t: number }
const split = (ch: string): Syllable | null => {
  const c = ch.charCodeAt(0) - 0xac00
  return c < 0 || c >= 11172 ? null : { l: Math.floor(c / 588), v: Math.floor((c % 588) / 28), t: c % 28 }
}

export const isHangul = (s: string) => /[가-힣]/.test(s)

/** 산 -> ['ㅅ', 'ㅏ', 'ㄴ'] */
export function letters(ch: string): string[] {
  const s = split(ch)
  return s ? [L[s.l], V[s.v], T[s.t]].filter(Boolean) : [ch]
}

/** Revised Romanization for one word, including the common sound changes between syllables. */
function romanizeWord(word: string): string {
  const s = [...word].map(split)
  let out = ''
  let carry: string | null = null // onset decided by the previous syllable
  s.forEach((cur, i) => {
    if (!cur) { out += word[i]; carry = null; return }
    out += (carry ?? RL[cur.l]) + RV[cur.v]
    carry = null
    if (!cur.t) return
    const coda = T[cur.t]
    const [end, stay, move] = CODA[coda]
    const next = s[i + 1]
    if (!next) { out += end; return }
    const on = L[next.l]
    if (on === 'ㅇ') {
      const y = V[next.v] === 'ㅣ'
      if (y && coda === 'ㄷ') { carry = 'j' } else if (y && coda === 'ㅌ') { carry = 'ch' } else { out += stay; if (move) carry = move }
      return
    }
    if ((coda === 'ㅎ' || coda === 'ㄶ' || coda === 'ㅀ') && 'ㄱㄷㅈ'.includes(on)) {
      out += coda === 'ㄶ' ? 'n' : coda === 'ㅀ' ? 'l' : ''
      carry = { ㄱ: 'k', ㄷ: 't', ㅈ: 'ch' }[on]!
      return
    }
    if (end === 'l' && (on === 'ㄹ' || on === 'ㄴ')) { out += 'l'; carry = 'l'; return }
    if (end === 'n' && on === 'ㄹ') { out += 'l'; carry = 'l'; return }
    if ((end === 'm' || end === 'ng') && on === 'ㄹ') { out += end; carry = 'n'; return }
    if ('ktp'.includes(end) && (on === 'ㄴ' || on === 'ㅁ' || on === 'ㄹ')) {
      out += { k: 'ng', t: 'n', p: 'm' }[end]!
      if (on === 'ㄹ') carry = 'n'
      return
    }
    out += end
  })
  return out
}

export const romanize = (text: string) => text.split(/(\s+)/).map((w) => (isHangul(w) ? romanizeWord(w) : w)).join('')
