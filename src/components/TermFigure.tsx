import type { ReactNode } from 'react'
import type { Term } from '../lib/content'
import { useLabel } from './ui'
import { Ang, Arc, Arrow, BLUE, Box, Dot, FILL, GREEN, INK, Line, Para, Poly, polar, pts, RED, Right, S, SKY, MINT, Tick, type P } from './drawing'

// One small picture per geometry word, on a 240 x 150 canvas.
// Labels are only numbers, letters and symbols, so the pictures work in both languages.
const YELLOW = '#ffe39a', PINK = '#f9c4e0', GRAY = '#8593a6'
const C: P = [120, 75]
const Ring = ({ c = C, r = 58, fill = FILL, stroke = INK, w = 2.5 }: { c?: P; r?: number; fill?: string; stroke?: string; w?: number }) => <circle cx={c[0]} cy={c[1]} r={r} fill={fill} stroke={stroke} strokeWidth={w} />
const move = (p: P[], x: number, y: number, k = 1): P[] => p.map(([a, b]) => [a * k + x, b * k + y])
const ngon = (c: P, r: number, n: number, start = 90): P[] => Array.from({ length: n }, (_, i) => polar(c, r, start + (i * 360) / n))
const wedge = (c: P, r: number, a: number, b: number) => { const p = polar(c, r, a), q = polar(c, r, b); return `M${c} L${p} A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 0 ${q} Z` }
const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1])
const half = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
/** Foot of the perpendicular from p to line ab. */
const foot = (p: P, a: P, b: P): P => { const t = ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / dist(a, b) ** 2; return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])] }

const angle = (deg: number) => { const v: P = [deg > 90 ? 120 : 75, 125], p: P = [v[0] + 95, 125], q = polar(v, 100, deg); return <><Line a={v} b={p} /><Line a={v} b={q} />{deg === 90 ? <><Right v={v} p={p} q={q} r={18} /><S x={v[0] + 42} y={96} c={BLUE}>90°</S></> : <Ang v={v} p={p} q={q} r={28} label={`${deg}°`} gap={20} />}<Dot p={v} /></> }
const sides = (p: P[], marks: number[]) => <>{marks.map((n, i) => n > 0 && <Tick key={i} a={p[i]} b={p[(i + 1) % p.length]} n={n} />)}</>

/** Two parallel lines crossed by a third, with one pair of equal angles marked. */
function Crossing({ kind }: { kind: 'same' | 'zigzag' }) {
  const a: P = [142, 45], b: P = [98, 107], up: P = [170.4, 5], down: P = [69.6, 147]
  return <><Line a={[20, 45]} b={[220, 45]} /><Line a={[20, 107]} b={[220, 107]} /><Line a={up} b={down} /><Para a={[20, 45]} b={[70, 45]} /><Para a={[20, 107]} b={[70, 107]} />
    {kind === 'same' ? <Ang v={a} p={[220, 45]} q={up} color={RED} /> : <Ang v={a} p={[20, 45]} q={b} color={RED} />}<Ang v={b} p={[220, 107]} q={a} color={RED} /></>
}
function Net({ x, y, s, fill = [FILL] }: { x: number; y: number; s: number; fill?: string[] }) {
  return <>{([[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]] as P[]).map(([i, j], k) => <Poly key={k} p={[[x + i * s, y + j * s], [x + i * s + s, y + j * s], [x + i * s + s, y + j * s + s], [x + i * s, y + j * s + s]]} fill={fill[k % fill.length]} />)}</>
}

// ---------- the five regular solids, projected from their corners ----------
type V = [number, number, number]
const PHI = (1 + Math.sqrt(5)) / 2
const signs = [1, -1]
const cyc = (list: V[]): V[] => list.flatMap(([a, b, c]) => [[a, b, c], [c, a, b], [b, c, a]] as V[])
const CUBE: V[] = signs.flatMap((a) => signs.flatMap((b) => signs.map((c) => [a, b, c] as V)))
const SOLIDS: V[][] = [
  [[-1, -1, -1], [-1, 1, 1], [1, -1, 1], [1, 1, -1]], CUBE, cyc([[1, 0, 0], [-1, 0, 0]]),
  [...CUBE, ...cyc(signs.flatMap((a) => signs.map((b) => [0, a / PHI, b * PHI] as V)))], cyc(signs.flatMap((a) => signs.map((b) => [0, a, b * PHI] as V))),
]
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const minus = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const turn = ([x, y, z]: V): V => { const a = 0.5, b = 0.42, u = x * Math.cos(a) + z * Math.sin(a), w = z * Math.cos(a) - x * Math.sin(a); return [u, y * Math.cos(b) - w * Math.sin(b), y * Math.sin(b) + w * Math.cos(b)] }
/** The faces that point toward us, as flat polygons. */
function frontFaces(solid: V[]): { p: P[]; light: number }[] {
  const size = Math.hypot(...solid[0]), v = solid.map((q) => turn([q[0] / size, q[1] / size, q[2] / size])), faces = new Map<string, { p: P[]; light: number }>()
  for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) for (let k = j + 1; k < v.length; k++) {
    let n = cross(minus(v[j], v[i]), minus(v[k], v[i]))
    const len = Math.hypot(...n)
    if (len < 1e-6) continue
    n = [n[0] / len, n[1] / len, n[2] / len]
    if (dot(n, v[i]) < 0) n = [-n[0], -n[1], -n[2]]
    const far = dot(n, v[i])
    if (n[2] < 1e-6 || v.some((q) => dot(n, q) > far + 1e-6)) continue
    const on = v.map((q, m) => [q, m] as const).filter(([q]) => dot(n, q) > far - 1e-6)
    const mx = on.reduce((s, [q]) => s + q[0], 0) / on.length, my = on.reduce((s, [q]) => s + q[1], 0) / on.length
    faces.set(on.map(([, m]) => m).join(), { light: n[2], p: on.map(([q]) => [q[0], -q[1]] as P).sort((a, b) => Math.atan2(a[1] + my, a[0] - mx) - Math.atan2(b[1] + my, b[0] - mx)) })
  }
  return [...faces.values()]
}
function Solids() {
  const at: P[] = [[45, 42], [120, 42], [195, 42], [80, 110], [160, 110]], color = [YELLOW, SKY, MINT, PINK, '#cdbcfb']
  return <>{SOLIDS.map((s, i) => <g key={i}>{frontFaces(s).map((f, k) => <polygon key={k} points={pts(move(f.p, at[i][0], at[i][1], 33))} fill={color[i]} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />)}</g>)}</>
}

// ---------- shapes used by several words ----------
const TRI: P[] = [[50, 125], [195, 125], [95, 25]]
const RT: P[] = [[60, 122], [188, 122], [60, 26]] // legs 4 and 3
const [T1, T2, T3] = TRI
const bc = dist(T2, T3), ac = dist(T1, T3), ab = dist(T1, T2), around = bc + ac + ab
const IN: P = [(bc * T1[0] + ac * T2[0] + ab * T3[0]) / around, (bc * T1[1] + ac * T2[1] + ab * T3[1]) / around]
const CEN: P = [(T1[0] + T2[0] + T3[0]) / 3, (T1[1] + T2[1] + T3[1]) / 3]
const OUT: P[] = [214, 326, 112].map((d) => polar(C, 62, d)) // corners on one circle around C
const FLAG: P[] = [[0, 0], [0, -56], [38, 0]]
const PAR: P[] = [[45, 115], [165, 115], [200, 35], [80, 35]]

const DRAW: Record<string, () => ReactNode> = {
  point: () => <><Dot p={C} c={RED} /><S x={134} y={68}>A</S></>,
  'line-segment': () => <><Line a={[45, 95]} b={[195, 55]} w={3.5} c={BLUE} /><Dot p={[45, 95]} /><Dot p={[195, 55]} /><S x={42} y={82}>A</S><S x={198} y={42}>B</S></>,
  line: () => <><Arrow a={[18, 102]} b={[222, 48]} both c={BLUE} /><Dot p={[80, 85.6]} /><Dot p={[160, 64.4]} /><S x={76} y={72}>A</S><S x={156} y={51}>B</S></>,
  angle: () => { const v: P = [55, 120], p: P = [205, 120], q = polar(v, 135, 50); return <><path d={wedge(v, 46, 0, 50)} fill={YELLOW} /><Arrow a={v} b={p} /><Arrow a={v} b={q} /><Ang v={v} p={p} q={q} r={46} /><Dot p={v} /></> },
  'right-angle': () => angle(90),
  'acute-angle': () => angle(45),
  'obtuse-angle': () => angle(120),
  perpendicular: () => <><Line a={[30, 95]} b={[210, 95]} /><Line a={[120, 15]} b={[120, 140]} c={BLUE} /><Right v={[120, 95]} p={[210, 95]} q={[120, 15]} r={17} c={RED} /></>,
  parallel: () => <><Line a={[30, 100]} b={[190, 40]} /><Line a={[50, 125]} b={[210, 65]} /><Para a={[30, 100]} b={[190, 40]} /><Para a={[50, 125]} b={[210, 65]} /></>,
  triangle: () => <><Poly p={TRI} fill={SKY} />{TRI.map((p) => <Dot key={p.join()} p={p} />)}</>,
  'isosceles-triangle': () => { const h = Math.sqrt(100 ** 2 - 30 ** 2), p: P[] = [[90, 128], [150, 128], [120, 128 - h]]; return <><Poly p={p} fill={SKY} />{sides(p, [0, 1, 1])}<S x={84} y={82}>5</S><S x={156} y={82}>5</S><S x={120} y={146}>3</S></> },
  'equilateral-triangle': () => { const p: P[] = [[60, 125], [180, 125], [120, 125 - 60 * Math.sqrt(3)]]; return <><Poly p={p} fill={MINT} />{sides(p, [1, 1, 1])}{p.map((v, i) => <Ang key={i} v={v} p={p[(i + 1) % 3]} q={p[(i + 2) % 3]} r={16} label="60°" gap={15} />)}</> },
  quadrilateral: () => { const p: P[] = [[45, 120], [190, 128], [165, 40], [80, 22]]; return <><Poly p={p} fill={YELLOW} />{p.map((q) => <Dot key={q.join()} p={q} />)}</> },
  trapezoid: () => { const p: P[] = [[35, 118], [205, 118], [160, 38], [80, 38]]; return <><Poly p={p} fill={YELLOW} /><Para a={p[0]} b={p[1]} /><Para a={p[3]} b={p[2]} /></> },
  parallelogram: () => <><Poly p={PAR} fill={MINT} /><Para a={PAR[0]} b={PAR[1]} /><Para a={PAR[3]} b={PAR[2]} /><Para a={PAR[1]} b={PAR[2]} n={2} c={RED} /><Para a={PAR[0]} b={PAR[3]} n={2} c={RED} /></>,
  rectangle: () => { const p: P[] = [[45, 115], [195, 115], [195, 35], [45, 35]]; return <><Poly p={p} fill={SKY} />{p.map((v, i) => <Right key={i} v={v} p={p[(i + 1) % 4]} q={p[(i + 3) % 4]} />)}</> },
  rhombus: () => { const p: P[] = [[40, 75], [120, 128], [200, 75], [120, 22]]; return <><Poly p={p} fill={PINK} />{sides(p, [1, 1, 1, 1])}</> },
  square: () => { const p: P[] = [[70, 125], [170, 125], [170, 25], [70, 25]]; return <><Poly p={p} fill="#cdbcfb" />{sides(p, [1, 1, 1, 1])}{p.map((v, i) => <Right key={i} v={v} p={p[(i + 1) % 4]} q={p[(i + 3) % 4]} />)}</> },
  polygon: () => <><Poly p={ngon([50, 45], 32, 3)} fill={YELLOW} /><Poly p={[[100, 25], [150, 18], [142, 72], [96, 64]]} fill={SKY} /><Poly p={ngon([195, 46], 32, 5)} fill={MINT} /><Poly p={[[55, 100], [118, 92], [106, 112], [122, 138], [62, 136]]} fill={PINK} /><Poly p={ngon([170, 112], 32, 6, 0)} fill="#cdbcfb" /></>,
  'regular-polygon': () => { const p = ngon(C, 60, 6, 0); return <><Poly p={p} fill={MINT} />{sides(p, [1, 1, 1, 1, 1, 1])}{p.map((v, i) => <Ang key={i} v={v} p={p[(i + 1) % 6]} q={p[(i + 5) % 6]} r={11} />)}</> },
  perimeter: () => <><rect x="72" y="28" width="96" height="96" fill="#fff" stroke={RED} strokeWidth="6" />{([[120, 20], [120, 144], [42, 81], [198, 81]] as P[]).map((p) => <S key={p.join()} x={p[0]} y={p[1]} c={RED}>3 cm</S>)}</>,
  area: () => <>{Array.from({ length: 12 }, (_, i) => <rect key={i} x={64 + (i % 4) * 30} y={18 + Math.floor(i / 4) * 30} width="30" height="30" fill={SKY} stroke={INK} strokeWidth="2" />)}<S x={124} y={130}>4 cm</S><S x={36} y={69}>3 cm</S></>,
  'line-symmetry': () => <><Poly p={[[75, 120], [165, 120], [165, 30], [75, 30]]} fill={PINK} />{([[[120, 12], [120, 138]], [[57, 75], [183, 75]], [[62, 17], [178, 133]], [[62, 133], [178, 17]]] as [P, P][]).map(([a, b], i) => <Line key={i} a={a} b={b} c={RED} dash="7 5" />)}</>,
  base: () => <><Poly p={TRI} fill={FILL} /><Line a={T1} b={T2} c={RED} w={7} /></>,
  height: () => { const f: P = [95, 125]; return <><Poly p={TRI} fill={FILL} /><Line a={T3} b={f} c={RED} w={4} dash="8 5" /><Right v={f} p={T2} q={T3} c={RED} /><S x={108} y={82} c={RED}>h</S></> },
  net: () => <Net x={36} y={9} s={44} />,
  prism: () => { const f: P[] = [[40, 128], [104, 128], [72, 74]], b = move(f, 92, -36); return <><Line a={f[0]} b={b[0]} c={GRAY} dash="5 4" /><Line a={b[0]} b={b[1]} c={GRAY} dash="5 4" /><Line a={b[0]} b={b[2]} c={GRAY} dash="5 4" /><g fillOpacity=".75"><Poly p={[f[1], b[1], b[2], f[2]]} fill={SKY} /></g><Poly p={f} fill={YELLOW} /><Line a={f[2]} b={b[2]} /></> },
  pyramid: () => { const a: P = [118, 14], p: P[] = [[50, 112], [140, 136], [196, 98], [106, 76]]; return <><Poly p={[p[0], p[1], a]} fill={YELLOW} /><Poly p={[p[1], p[2], a]} fill="#ffd05c" /><Line a={p[0]} b={p[3]} c={GRAY} dash="5 4" /><Line a={p[3]} b={p[2]} c={GRAY} dash="5 4" /><Line a={p[3]} b={a} c={GRAY} dash="5 4" /></> },
  'surface-area': () => <><Box x={14} y={104} w={1} h={1} d={1} s={48} /><S x={38} y={122} size={14}>1 cm</S><Arrow a={[94, 78]} b={[118, 78]} c={RED} /><Net x={126} y={30} s={27} fill={[FILL, SKY, YELLOW, MINT, PINK, '#cdbcfb']} />{([[166, 49], [139, 76], [166, 76], [193, 76], [220, 76], [166, 103]] as P[]).map((p, i) => <S key={i} x={p[0] + 1} y={p[1]} size={14}>{i + 1}</S>)}</>,
  volume: () => <><Box x={54} y={124} w={4} h={3} d={2} s={26} grid /><S x={106} y={143}>4</S><S x={40} y={90}>3</S><S x={180} y={124}>2</S></>,
  circle: () => <><Ring /><Dot p={C} />{[20, 100, 170, 250, 315].map((d) => <g key={d}><Line a={C} b={polar(C, 58, d)} c={GRAY} dash="4 4" w={2} /><Dot p={polar(C, 58, d)} c={BLUE} /></g>)}</>,
  radius: () => <><Ring /><Line a={C} b={polar(C, 58, 25)} c={RED} w={5} /><Dot p={C} /><S x={142} y={52} c={RED}>r</S></>,
  diameter: () => <><Ring /><Line a={[62, 75]} b={[178, 75]} c={RED} w={5} /><Dot p={C} /><S x={120} y={62} c={RED}>d</S></>,
  circumference: () => <><Ring stroke={RED} w={6} /><Dot p={C} /></>,
  pi: () => <><Ring c={[60, 48]} r={29} /><Line a={[31, 48]} b={[89, 48]} c={BLUE} w={4} /><S x={60} y={40} c={BLUE} size={14}>d</S><S x={165} y={54} c={RED} size={20}>π ≈ 3.14</S>
    <Line a={[29, 104]} b={[29 + 58 * Math.PI, 104]} c={RED} w={5} />{[0, 1, 2, 3, Math.PI].map((k) => <Line key={k} a={[29 + 58 * k, 95]} b={[29 + 58 * k, 113]} />)}{[0, 1, 2].map((k) => <S key={k} x={58 + 58 * k} y={130} c={BLUE} size={14}>d</S>)}</>,
  'vertical-angles': () => { const a = polar(C, 100, 35), b = polar(C, 100, 215), c = polar(C, 100, -35), d = polar(C, 100, 145); return <><Line a={a} b={b} /><Line a={c} b={d} /><Ang v={C} p={a} q={c} r={24} color={RED} label="70°" gap={22} /><Ang v={C} p={b} q={d} r={24} color={RED} label="70°" gap={22} /></> },
  'complementary-angles': () => { const v: P = [70, 128], p: P = [195, 128], q: P = [70, 12], m = polar(v, 120, 30); return <><Line a={v} b={p} /><Line a={v} b={q} /><Line a={v} b={m} /><Ang v={v} p={p} q={m} r={44} label="30°" gap={22} /><Ang v={v} p={m} q={q} r={30} color={RED} label="60°" gap={20} /><Right v={v} p={p} q={q} c={INK} /></> },
  'supplementary-angles': () => { const v: P = [120, 115], m = polar(v, 100, 70); return <><Line a={[20, 115]} b={[220, 115]} /><Line a={v} b={m} /><Ang v={v} p={[220, 115]} q={m} r={26} label="70°" gap={22} /><Ang v={v} p={m} q={[20, 115]} r={34} color={RED} label="110°" gap={22} /><Dot p={v} /></> },
  'coordinate-plane': () => { const o: P = [96, 94], u = 21; return <>{[-3, -2, -1, 1, 2, 3, 4, 5].map((i) => <Line key={i} a={[o[0] + i * u, 10]} b={[o[0] + i * u, 140]} c="#d5deea" w={1.3} />)}{[-2, -1, 1, 2, 3].map((j) => <Line key={j} a={[20, o[1] - j * u]} b={[218, o[1] - j * u]} c="#d5deea" w={1.3} />)}<Arrow a={[20, o[1]]} b={[222, o[1]]} /><Arrow a={[o[0], 142]} b={[o[0], 8]} /><Line a={o} b={[o[0] + 3 * u, o[1]]} c={BLUE} w={4} /><Line a={[o[0] + 3 * u, o[1]]} b={[o[0] + 3 * u, o[1] - 2 * u]} c={BLUE} w={4} /><Dot p={[o[0] + 3 * u, o[1] - 2 * u]} c={RED} /><S x={o[0] + 3 * u + 28} y={o[1] - 2 * u - 6} c={RED} size={15}>(3, 2)</S><S x={o[0] + 1.5 * u} y={o[1] + 17} c={BLUE} size={13}>3</S><S x={o[0] + 3 * u + 11} y={o[1] - u + 5} c={BLUE} size={13}>2</S></> },
  scale: () => <><rect x="24" y="12" width="192" height="86" rx="10" fill="#e4f6ec" stroke={INK} strokeWidth="2" /><path d="M24 70 C70 50 90 98 140 78 S196 40 216 52" fill="none" stroke={SKY} strokeWidth="10" /><Line a={[80, 34]} b={[150, 34]} c={RED} w={3} dash="6 5" /><Dot p={[80, 34]} c={RED} /><Dot p={[150, 34]} c={RED} /><Line a={[80, 116]} b={[150, 116]} w={4} /><Line a={[80, 110]} b={[80, 122]} /><Line a={[150, 110]} b={[150, 122]} /><S x={115} y={142} size={15}>1 cm = 1 km</S></>,
  translation: () => <><Poly p={move(FLAG, 34, 128)} fill="#fff" dash="5 4" /><Poly p={move(FLAG, 154, 88)} fill={SKY} />{FLAG.map((p) => <Arrow key={p.join()} a={[p[0] + 34, p[1] + 128]} b={[p[0] + 149, p[1] + 89.7]} c={RED} />)}</>,
  reflection: () => <><Line a={[120, 14]} b={[120, 138]} c={RED} dash="7 5" /><Poly p={move(FLAG, 56, 105, 1.1)} fill="#fff" dash="5 4" /><Poly p={move(FLAG.map(([x, y]) => [-x, y]), 184, 105, 1.1)} fill={MINT} /><Line a={[56, 122]} b={[120, 122]} c={GRAY} w={2} /><Line a={[120, 122]} b={[184, 122]} c={GRAY} w={2} /><Tick a={[56, 122]} b={[120, 122]} /><Tick a={[120, 122]} b={[184, 122]} /></>,
  rotation: () => { const o: P = [120, 78]; return <><Poly p={move([[14, 0], [14, -50], [56, 0]], ...o)} fill="#fff" dash="5 4" /><Poly p={move([[-14, 0], [-14, 50], [-56, 0]], ...o)} fill={PINK} /><Arc c={o} r={62} from={62} to={168} color={RED} /><polygon points={pts([polar(o, 62, 180), polar(o, 70, 167), polar(o, 54, 167)])} fill={RED} /><Dot p={o} c={RED} /><S x={70} y={22} c={RED}>180°</S></> },
  congruence: () => { const p: P[] = [[0, 0], [80, 0], [24, -66]], a = move(p, 22, 112), b = move(p, 138, 112); return <><Poly p={a} fill={SKY} /><Poly p={b} fill={SKY} />{sides(a, [1, 2, 3])}{sides(b, [1, 2, 3])}<S x={120} y={86} size={24}>≅</S></> },
  similarity: () => { const p: P[] = [[0, 0], [100, 0], [30, -88]], a = move(p, 24, 122, 0.5), b = move(p, 122, 122); return <>{[a, b].map((q, k) => <g key={k}><Poly p={q} fill={k ? MINT : SKY} /><Ang v={q[0]} p={q[1]} q={q[2]} r={12} color={RED} /><Ang v={q[1]} p={q[2]} q={q[0]} r={15} color={BLUE} /></g>)}<S x={98} y={92} size={24}>∼</S></> },
  'corresponding-angles': () => <Crossing kind="same" />,
  'alternate-interior-angles': () => <Crossing kind="zigzag" />,
  'interior-angle': () => <><Poly p={TRI} fill={FILL} />{TRI.map((v, i) => <Ang key={i} v={v} p={TRI[(i + 1) % 3]} q={TRI[(i + 2) % 3]} r={20} color={[RED, BLUE, GREEN][i]} />)}</>,
  'exterior-angle': () => { const a: P = [30, 122], b: P = [145, 122], h = (115 * Math.sin((50 * Math.PI) / 180)) / Math.sin((70 * Math.PI) / 180), c = polar(b, h, 120); return <><Poly p={[a, b, c]} fill={FILL} /><Line a={b} b={[225, 122]} dash="7 5" /><Ang v={a} p={b} q={c} r={20} label="50°" gap={19} /><Ang v={c} p={a} q={b} r={16} label="70°" gap={18} /><Ang v={b} p={[225, 122]} q={c} r={22} color={RED} label="120°" gap={22} /></> },
  'right-triangle': () => <><Poly p={RT} fill={SKY} /><Right v={RT[0]} p={RT[1]} q={RT[2]} r={16} c={RED} /><S x={124} y={142}>4</S><S x={46} y={80}>3</S><S x={136} y={68}>5</S></>,
  hypotenuse: () => <><Poly p={RT} fill={FILL} /><Right v={RT[0]} p={RT[1]} q={RT[2]} r={16} /><Line a={RT[1]} b={RT[2]} c={RED} w={7} /></>,
  'pythagorean-theorem': () => <><Poly p={[[36, 104], [116, 104], [36, 44]]} fill={YELLOW} /><Right v={[36, 104]} p={[116, 104]} q={[36, 44]} /><S x={24} y={80} c={BLUE}>a</S><S x={76} y={122} c={GREEN}>b</S><S x={86} y={68} c={RED}>c</S><S x={178} y={70} size={19}>a² + b² = c²</S><S x={178} y={98} size={15} c={GRAY}>3² + 4² = 5²</S></>,
  cylinder: () => <><path d="M72 34 V116 A48 15 0 0 0 168 116 V34" fill={SKY} stroke={INK} strokeWidth="2.5" /><path d="M72 116 A48 15 0 0 1 168 116" fill="none" stroke={GRAY} strokeWidth="2" strokeDasharray="5 4" /><ellipse cx="120" cy="34" rx="48" ry="15" fill={FILL} stroke={INK} strokeWidth="2.5" /><Line a={[120, 34]} b={[72, 34]} c={RED} w={3} /><Dot p={[120, 34]} c={RED} /><S x={52} y={38} c={RED}>r</S><S x={184} y={82}>h</S></>,
  cone: () => <><path d="M68 114 L120 14 L172 114 A52 17 0 0 1 68 114 Z" fill={YELLOW} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" /><path d="M68 114 A52 17 0 0 1 172 114" fill="none" stroke={GRAY} strokeWidth="2" strokeDasharray="5 4" /><Line a={[120, 14]} b={[120, 114]} c={RED} dash="5 4" /><Line a={[120, 114]} b={[172, 114]} c={RED} dash="5 4" /><Right v={[120, 114]} p={[172, 114]} q={[120, 14]} c={RED} r={10} /><S x={110} y={80} c={RED} size={14}>h</S><S x={140} y={127} c={RED} size={13}>r</S></>,
  sphere: () => <><Ring r={60} fill={MINT} /><path d="M60 75 A60 18 0 0 0 180 75" fill="none" stroke={INK} strokeWidth="2" /><path d="M60 75 A60 18 0 0 1 180 75" fill="none" stroke={GRAY} strokeWidth="2" strokeDasharray="5 4" /><Line a={C} b={[180, 75]} c={RED} w={3} /><Dot p={C} /><S x={150} y={53} c={RED}>r</S></>,
  proof: () => { const o: P = [66, 72], p = [30, 210, -30, 150].map((d) => polar(o, 58, d)); return <><Line a={p[0]} b={p[1]} /><Line a={p[2]} b={p[3]} /><Ang v={o} p={p[0]} q={p[2]} r={16} color={RED} label="a" gap={14} /><Ang v={o} p={p[1]} q={p[3]} r={16} color={RED} label="b" gap={14} /><Ang v={o} p={p[0]} q={p[3]} r={12} label="c" gap={14} /><S x={182} y={46} size={15}>a + c = 180°</S><S x={182} y={74} size={15}>b + c = 180°</S><Line a={[134, 86]} b={[230, 86]} c={GRAY} w={1.5} /><S x={182} y={110} c={RED} size={19}>a = b</S></> },
  theorem: () => <><rect x="36" y="28" width="168" height="94" rx="14" fill="#fff8e1" stroke="#d2a63a" strokeWidth="2.5" /><S x={120} y={68} size={22}>a² + b² = c²</S><circle cx="120" cy="96" r="15" fill={GREEN} /><polyline points="112,96 118,102 129,90" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></>,
  construction: () => { const a: P = [80, 122], b: P = [160, 122], t: P = [120, 122 - 40 * Math.sqrt(3)]; return <><Arc c={a} r={80} from={-8} to={82} color={SKY} /><Arc c={b} r={80} from={98} to={188} color={PINK} /><Line a={a} b={b} c={INK} w={3.5} /><Line a={a} b={t} /><Line a={b} b={t} /><Ang v={a} p={b} q={t} r={16} color={RED} label="60°" gap={18} />{[a, b, t].map((p) => <Dot key={p.join()} p={p} />)}</> },
  'perpendicular-bisector': () => { const p: P = [120, 34]; return <><Line a={[45, 100]} b={[195, 100]} w={3.5} /><Line a={[120, 10]} b={[120, 142]} c={RED} w={3.5} /><Tick a={[45, 100]} b={[120, 100]} c={BLUE} /><Tick a={[120, 100]} b={[195, 100]} c={BLUE} /><Right v={[120, 100]} p={[195, 100]} q={p} c={RED} /><Line a={p} b={[45, 100]} c={GRAY} w={2} dash="5 4" /><Line a={p} b={[195, 100]} c={GRAY} w={2} dash="5 4" /><Dot p={[45, 100]} /><Dot p={[195, 100]} /><Dot p={p} c={RED} /></> },
  'congruence-criteria': () => { const p: P[] = [[0, 0], [56, 0], [18, -44]]; return <>{(['SSS', 'SAS', 'ASA'] as const).map((k, i) => { const q = move(p, 14 + i * 76, 84); return <g key={k}><Poly p={q} fill={[SKY, MINT, YELLOW][i]} />{sides(q, k === 'SSS' ? [1, 2, 3] : k === 'SAS' ? [1, 0, 2] : [1, 0, 0])}{k !== 'SSS' && <Ang v={q[0]} p={q[1]} q={q[2]} r={12} />}{k === 'ASA' && <Ang v={q[1]} p={q[0]} q={q[2]} r={14} color={GREEN} />}<S x={q[0][0] + 28} y={116}>{k}</S></g> })}</> },
  'scale-factor': () => <><rect x="38" y="78" width="40" height="40" fill={SKY} stroke={INK} strokeWidth="2.5" /><rect x="122" y="38" width="80" height="80" fill={MINT} stroke={INK} strokeWidth="2.5" /><Line a={[162, 38]} b={[162, 118]} c={GRAY} dash="5 4" w={2} /><Line a={[122, 78]} b={[202, 78]} c={GRAY} dash="5 4" w={2} /><S x={58} y={137}>1</S><S x={162} y={137}>2</S><S x={100} y={106} c={RED} size={16}>×2</S></>,
  'trigonometric-ratio': () => { const a: P = [36, 112], b: P = [36 + 60 * Math.sqrt(3), 112], c: P = [b[0], 52]; return <><Poly p={[a, b, c]} fill={FILL} /><Line a={b} b={c} c={RED} w={5} /><Line a={a} b={c} c={BLUE} w={5} /><Right v={b} p={a} q={c} c={INK} /><Ang v={a} p={b} q={c} r={28} color={GREEN} label="30°" gap={20} /><S x={152} y={88} c={RED}>1</S><S x={82} y={72} c={BLUE}>2</S><S x={120} y={30} size={16}>sin 30° = 1/2</S></> },
  circumcenter: () => <><Ring r={62} fill="#fff" stroke={BLUE} /><Poly p={OUT} />{OUT.map((p) => <Line key={p.join()} a={C} b={p} c={BLUE} w={2} dash="5 4" />)}{OUT.map((p, i) => { const q = OUT[(i + 1) % 3], m = half(p, q); return <g key={i}><Line a={C} b={m} c={RED} /><Right v={m} p={q} q={C} c={RED} r={8} /></g> })}<Dot p={C} c={RED} /></>,
  incenter: () => <><Poly p={TRI} /><Ring c={IN} r={125 - IN[1]} fill="#fff" stroke={GREEN} />{TRI.map((p) => <Line key={p.join()} a={p} b={IN} c={RED} w={2} dash="5 4" />)}{TRI.map((p, i) => { const q = TRI[(i + 1) % 3], f = foot(IN, p, q); return <g key={i}><Line a={IN} b={f} c={GREEN} /><Right v={f} p={q} q={IN} c={GREEN} r={7} /></g> })}<Dot p={IN} c={RED} /></>,
  centroid: () => <><Poly p={TRI} />{TRI.map((p, i) => { const a = TRI[(i + 1) % 3], b = TRI[(i + 2) % 3], m = half(a, b); return <g key={i}><Line a={p} b={m} c={RED} /><Tick a={a} b={m} n={i + 1} c={INK} /><Tick a={m} b={b} n={i + 1} c={INK} /></g> })}<Dot p={CEN} c={RED} /></>,
  arc: () => <><Ring fill="#fff" stroke={GRAY} /><Arc c={C} r={58} from={20} to={120} color={RED} /><Arc c={C} r={58} from={20} to={120} color={RED} /><Dot p={polar(C, 58, 20)} /><Dot p={polar(C, 58, 120)} /></>,
  chord: () => <><Ring /><Line a={polar(C, 58, 20)} b={polar(C, 58, 150)} c={RED} w={5} /><Dot p={polar(C, 58, 20)} /><Dot p={polar(C, 58, 150)} /><Dot p={C} c={GRAY} /></>,
  'central-angle': () => { const a = polar(C, 58, 10), b = polar(C, 58, 110); return <><Ring /><path d={wedge(C, 22, 10, 110)} fill={YELLOW} /><Line a={C} b={a} /><Line a={C} b={b} /><Ang v={C} p={a} q={b} r={22} color={RED} /><Arc c={C} r={58} from={10} to={110} color={RED} /><Dot p={C} /></> },
  'inscribed-angle': () => { const a = polar(C, 58, 220), b = polar(C, 58, 320), v = polar(C, 58, 80); return <><Ring /><Arc c={C} r={58} from={220} to={320} color={RED} /><Line a={C} b={a} c={GRAY} dash="5 4" /><Line a={C} b={b} c={GRAY} dash="5 4" /><Ang v={C} p={a} q={b} r={12} color={GRAY} label="100°" gap={16} /><Line a={v} b={a} /><Line a={v} b={b} /><Ang v={v} p={a} q={b} r={18} color={RED} label="50°" gap={14} /><Dot p={v} c={RED} /><Dot p={C} c={GRAY} /></> },
  'tangent-line': () => { const c: P = [120, 88], t: P = [120, 38]; return <><Ring c={c} r={50} /><Line a={c} b={t} c={BLUE} /><Line a={[25, 38]} b={[215, 38]} c={RED} w={4} /><Right v={t} p={[215, 38]} q={c} /><Dot p={t} c={RED} /><Dot p={c} /></> },
  sector: () => <><Ring fill="#fff" stroke={GRAY} /><path d={wedge(C, 58, 25, 95)} fill={YELLOW} stroke={RED} strokeWidth="3.5" strokeLinejoin="round" /><Dot p={C} /></>,
  'regular-polyhedron': () => <Solids />,
}
export const termFigureIds = Object.keys(DRAW)

export default function TermFigure({ term }: { term: Term }) {
  const label = useLabel()
  return DRAW[term.id] ? <svg viewBox="0 0 240 150" role="img" aria-label={label(term.word)} data-term-figure={term.id} className="mx-auto w-full max-w-sm rounded-2xl border-[1.5px] border-line bg-white">{DRAW[term.id]()}</svg> : null
}
