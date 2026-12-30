import { elementBySymbol, t, type Element } from '../lib/content'
import { dotDrawing, emptyPlaces, massNumber, neutrons, shells, shellSlots } from '../lib/atoms'
import { polar, INK } from './drawing'
import { B, T, useLabel } from './ui'

// Each element keeps one electron color, so you can see where a shared electron came from.
const DOT: Record<string, string> = { H: '#c96f00', C: INK, O: '#c8261f', N: '#2b62d9', Cl: '#1f8a3a', Br: '#8a4b22', S: '#927400', P: '#8b45c9' }

/** An atom with its electron shells. Dashed circles are empty places in the outer shell. */
export function AtomShells({ e, className = 'w-full max-w-72' }: { e: Element; className?: string }) {
  const label = useLabel()
  const list = shells(e), empty = emptyPlaces(e) ?? 0
  const core = 27, gap = Math.min(36, 94 / list.length)
  return (
    <svg viewBox="0 0 264 264" role="img" data-atom={e.n} className={`mx-auto block ${className}`} aria-label={label(t('atom.picture', { name: e.name, n: e.n, list: list.join(', ') }))}>
      {list.map((n, i) => {
        const r = core + 4 + gap * (i + 1), outer = i === list.length - 1
        const slots = shellSlots(n, outer ? empty : 0, i === 0), dot = slots.length > 18 ? 3.6 : 5.5
        return (
          <g key={i}>
            <circle cx="132" cy="132" r={r} fill="none" stroke={outer ? '#2b62d9' : '#9fb2c9'} strokeWidth={outer ? 2.2 : 1.4} />
            {slots.map(({ deg, filled }) => {
              const [x, y] = polar([132, 132], r, deg)
              return filled
                ? <circle key={deg} cx={x} cy={y} r={dot} fill={outer ? '#2b62d9' : '#5b6b7f'} />
                : <circle key={deg} cx={x} cy={y} r={dot + 1} fill="#fff" stroke="#c8412b" strokeWidth="1.8" strokeDasharray="3 2.4" />
            })}
          </g>
        )
      })}
      <circle cx="132" cy="132" r={core} fill="#ffc93c" stroke={INK} strokeWidth="1.8" />
      <text x="132" y="130" textAnchor="middle" fontSize="19" fontWeight="800" fill={INK}>{e.symbol}</text>
      <text x="132" y="146" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>{e.n}+</text>
    </svg>
  )
}

const Count = ({ k, n, color }: { k: 'atom.protons' | 'atom.neutrons' | 'atom.electrons'; n: number; color: string }) => (
  <div className="rounded-2xl border-[1.5px] bg-white px-2 py-3 text-center" style={{ borderColor: color }}>
    <dt className="text-sm font-bold"><T k={k} /></dt>
    <dd className="text-3xl font-extrabold tabular-nums" style={{ color }}>{n}</dd>
  </div>
)

/** Protons, neutrons, electrons and shells of one element. */
export function AtomFacts({ e }: { e: Element }) {
  const list = shells(e), empty = emptyPlaces(e)
  return (
    <div className="grid content-start gap-3">
      <dl className="grid grid-cols-3 gap-2">
        <Count k="atom.protons" n={e.n} color="#b3271f" />
        <Count k="atom.neutrons" n={neutrons(e)} color="#4a5876" />
        <Count k="atom.electrons" n={e.n} color="#2b62d9" />
      </dl>
      <p className="text-sm text-soft"><T k={e.massNumberOnly ? 'atom.neutronsKnown' : 'atom.neutronsNatural'} vars={{ name: e.name, a: massNumber(e) }} /></p>
      {e.n >= 109 && <p className="text-sm text-soft"><T k="shell.calculated" /></p>}
      <dl className="grid gap-2 rounded-2xl bg-page p-4">
        <div className="flex items-center justify-between gap-3"><dt><T k="shell.each" /></dt><dd className="max-w-[50%] shrink-0 text-right text-lg font-bold tabular-nums">{list.join(', ')}</dd></div>
        <div className="flex items-center justify-between gap-3"><dt><T k="shell.outer" /></dt><dd className="text-lg font-bold tabular-nums">{list.at(-1)}</dd></div>
        {empty !== null && <div className="flex items-center justify-between gap-3"><dt><T k="shell.empty" /></dt><dd className="text-lg font-bold tabular-nums">{empty}</dd></div>}
      </dl>
    </div>
  )
}

/** "Oxygen: 6 outer, 2 empty -> 2 bonds" */
export function BondCount({ e }: { e: Element }) {
  const o = emptyPlaces(e)!
  return <T k={o === 0 ? 'shell.full' : o === 1 ? 'shell.count1' : 'shell.count'} vars={{ name: e.name, v: shells(e).at(-1)!, o }} />
}

/** Outer shells overlapping. Dots in the overlap are shared electrons. */
export function SharedDots({ id, label }: { id: string; label: string }) {
  const d = dotDrawing(id)
  if (!d) return null
  const dot = (x: number, y: number, from: number, key: string) => {
    const a = d.atoms[from], c = DOT[a.symbol]
    return <circle key={key} cx={x} cy={y} r="4" fill={a.hollow ? '#fff' : c} stroke={c} strokeWidth="1.8" />
  }
  return (
    <svg viewBox={`0 0 ${d.width} ${d.height}`} role="img" aria-label={label} data-dots={id} className="mx-auto block max-h-80 w-full" style={{ maxWidth: d.width * 1.5 }}>
      {d.atoms.map((a, i) => <circle key={i} cx={a.x} cy={a.y} r={a.r} fill="#2b62d9" fillOpacity="0.09" stroke="#7f95b3" strokeWidth="1.8" />)}
      {d.atoms.map((a, i) => (
        <g key={i}>
          <text x={a.x + a.away[0]} y={a.y + a.away[1] + 6} textAnchor="middle" fontSize="18" fontWeight="800" fill={DOT[a.symbol]}>{a.symbol}</text>
          {a.lone.flatMap((deg, k) => [-1, 1].map((s) => { const [x, y] = polar([a.x, a.y], a.r, deg + s * 8); return dot(x, y, i, `${k}${s}`) }))}
        </g>
      ))}
      {d.shared.map((s, i) => dot(s.x, s.y, s.from, `s${i}`))}
    </svg>
  )
}

/** Which elements in a molecule fill up with 2, and which with 8. */
export function FullShells({ symbols }: { symbols: string[] }) {
  const others = symbols.filter((s) => s !== 'H').map((s) => elementBySymbol.get(s)!.name)
  const names = { en: others.map((n) => n.en).join(', '), ko: others.map((n) => n.ko).join(', ') }
  return <>{symbols.includes('H') && <p><T k="join.fullH" /></p>}{others.length > 0 && <p><B v={t('join.fullOther', { names })} /></p>}</>
}
