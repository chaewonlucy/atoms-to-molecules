import { t, termById, type Bi, type UiKey } from '../lib/content'
import { useLabel } from './ui'
import { AREA_FIGURES } from './AreaFigures'
import { Arc, BLUE, Dot, FILL, GREEN, INK, L, Line, Poly, polar, pts, RED, S, type FigureDef, type P } from './drawing'

const f = (k: string) => t(`fig.${k}` as UiKey)
const w = (id: string, k?: string): Bi => termById.get(id)?.word ?? f(k ?? id)

function Angles() {
  return <>{[45, 90, 120].map((d, i) => {
    const c: P = [[40, 185, 330][i], 120], name = ['acute-angle', 'right-angle', 'obtuse-angle'][i]
    return <g key={d}><Line a={c} b={[c[0] + 85, c[1]]} /><Line a={c} b={polar(c, 85, d)} />{d === 90 ? <polyline points={pts([[c[0] + 16, c[1]], [c[0] + 16, c[1] - 16], [c[0], c[1] - 16]])} fill="none" stroke={BLUE} strokeWidth="3" /> : <Arc c={c} r={24} from={0} to={d} />}<Dot p={c} /><S x={c[0] + (d === 120 ? 38 : 55)} y={c[1] - (d === 45 ? 14 : 28)} c={BLUE}>{d}°</S><L x={c[0] + 35} y={150} v={w(name)} /></g>
  })}</>
}
function Quads() {
  return <>
    <rect x="4" y="4" width="432" height="282" rx="18" fill="#fff8e1" stroke={INK} strokeWidth="2" /><L x={220} y={24} v={w('trapezoid')} />
    <Poly p={[[24, 58], [50, 26], [80, 26], [104, 58]]} fill="#ffe39a" />
    <rect x="18" y="66" width="404" height="208" rx="16" fill="#e4f6ec" stroke={INK} strokeWidth="2" /><L x={220} y={86} v={w('parallelogram')} />
    <Poly p={[[34, 110], [50, 82], [104, 82], [88, 110]]} fill="#a9e3c3" />
    <ellipse cx="158" cy="194" rx="124" ry="70" fill="#a8d1ff" fillOpacity=".55" stroke={INK} strokeWidth="2" />
    <ellipse cx="282" cy="194" rx="124" ry="70" fill="#f9c4e0" fillOpacity=".55" stroke={INK} strokeWidth="2" />
    <Poly p={[[70, 160], [130, 160], [130, 188], [70, 188]]} fill="#fff" /><L x={98} y={210} v={w('rectangle')} />
    <Poly p={[[342, 150], [362, 172], [342, 194], [322, 172]]} fill="#fff" /><L x={342} y={214} v={w('rhombus')} />
    <Poly p={[[204, 158], [236, 158], [236, 190], [204, 190]]} fill="#fff" /><L x={220} y={212} v={w('square')} />
  </>
}
function Net() {
  const s = 62, x = 96, y = 8
  return <>{([[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]] as P[]).map(([i, j]) => <Poly key={`${i}${j}`} p={[[x + i * s, y + j * s], [x + i * s + s, y + j * s], [x + i * s + s, y + j * s + s], [x + i * s, y + j * s + s]]} />)}<L x={x + 185} y={y + 155} v={f('net')} /></>
}
function CircleParts() {
  const c: P = [220, 115]
  return <><circle cx={c[0]} cy={c[1]} r="100" fill={FILL} stroke={INK} strokeWidth="2.5" /><Line a={[120, 115]} b={[320, 115]} c={RED} w={4} /><Line a={c} b={polar(c, 100, 62)} c={BLUE} w={4} /><Dot p={c} /><L x={175} y={140} v={w('diameter')} c={RED} /><L x={208} y={55} v={w('radius')} c={BLUE} /><L x={265} y={140} v={w('center')} /></>
}
function Moves() {
  const tri: P[] = [[0, 0], [0, -56], [36, 0]]
  const at = (p: P[], dx: number, dy: number): P[] => p.map(([x, y]) => [x + dx, y + dy])
  const o: P = [360, 106]
  const turned = tri.map(([x, y]) => [-y, x] as P) // 90 degrees about the right-angle corner
  return <>
    <Poly p={at(tri, 14, 110)} fill="#fff" dash="5 4" /><Poly p={at(tri, 82, 80)} fill="#a8d1ff" /><Line a={[36, 88]} b={[74, 70]} c={BLUE} /><L x={66} y={150} v={f('slide')} />
    <Line a={[220, 40]} b={[220, 122]} c={RED} dash="6 5" /><Poly p={at(tri, 170, 110)} fill="#fff" dash="5 4" /><Poly p={at(tri.map(([x, y]) => [-x, y]), 270, 110)} fill="#a9e3c3" /><L x={220} y={150} v={f('flip')} />
    <Poly p={at(tri, o[0], o[1])} fill="#fff" dash="5 4" /><Poly p={at(turned, o[0], o[1])} fill="#f9c4e0" /><Dot p={o} c={RED} /><S x={o[0] - 20} y={o[1] + 6} c={RED}>90°</S><L x={375} y={165} v={f('turn')} />
  </>
}
function Parallel() {
  const a: P = [262, 70], b: P = [197.4, 170] // where the crossing line meets the two parallel lines
  const d = (Math.atan2(100, 64.6) * 180) / Math.PI
  return <>
    <Line a={[40, 70]} b={[400, 70]} /><Line a={[40, 170]} b={[400, 170]} /><Line a={[294.3, 20]} b={[165.1, 220]} />
    <S x={70} y={76} c={GREEN}>›</S><S x={70} y={176} c={GREEN}>›</S>
    <Arc c={a} r={24} from={0} to={d} color={BLUE} /><Arc c={b} r={24} from={0} to={d} color={BLUE} /><Arc c={a} r={34} from={180} to={180 + d} color={RED} />
    <L x={345} y={104} v={w('corresponding-angles', 'corresponding')} c={BLUE} /><L x={110} y={108} v={w('alternate-interior-angles', 'alternate')} c={RED} />
    <Arc c={b} r={34} from={0} to={d} color={RED} />
  </>
}
function Pythagoras() {
  const u = 26, A: P = [170, 160], B: P = [170 + 4 * u, 160], C: P = [170, 160 - 3 * u] // legs 4 and 3
  const v: P = [B[0] - C[0], B[1] - C[1]], n: P = [v[1], -v[0]] // outward normal, same length as the long side
  const D: P = [B[0] + n[0], B[1] + n[1]], E: P = [C[0] + n[0], C[1] + n[1]]
  const mid = (...p: P[]): P => [p.reduce((s, x) => s + x[0], 0) / p.length, p.reduce((s, x) => s + x[1], 0) / p.length]
  const m = mid(B, C, D, E)
  return <>
    <Poly p={[A, C, [A[0] - 3 * u, C[1]], [A[0] - 3 * u, A[1]]]} fill="#a8d1ff" /><Poly p={[A, B, [B[0], A[1] + 4 * u], [A[0], A[1] + 4 * u]]} fill="#a9e3c3" /><Poly p={[B, D, E, C]} fill="#ffe39a" /><Poly p={[A, B, C]} fill="#fff" />
    <S x={A[0] - 1.5 * u} y={A[1] - 1.5 * u + 7} size={22}>9</S><S x={A[0] + 2 * u} y={A[1] + 2 * u + 7} size={22}>16</S><S x={m[0]} y={m[1] + 7} size={22}>25</S>
    <S x={A[0] + 12} y={A[1] - 1.5 * u + 18}>3</S><S x={A[0] + 2 * u} y={A[1] - 6}>4</S><S x={A[0] + 2 * u + 12} y={A[1] - 1.5 * u - 6}>5</S>
  </>
}
function Centers() {
  const T3: P[] = [[8, 118], [128, 118], [84, 18]]
  const len = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1])
  const [A, B, C] = T3
  const a = len(B, C), b = len(A, C), c = len(A, B), per = a + b + c
  const area = Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])) / 2
  const inc: P = [(a * A[0] + b * B[0] + c * C[0]) / per, (a * A[1] + b * B[1] + c * C[1]) / per]
  const cen: P = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3]
  const q = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1])), sq = (p: P) => p[0] ** 2 + p[1] ** 2
  const cir: P = [(sq(A) * (B[1] - C[1]) + sq(B) * (C[1] - A[1]) + sq(C) * (A[1] - B[1])) / q, (sq(A) * (C[0] - B[0]) + sq(B) * (A[0] - C[0]) + sq(C) * (B[0] - A[0])) / q]
  const half = (p: P, r: P): P => [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2]
  return <>
    <g transform="translate(8 12)"><circle cx={cir[0]} cy={cir[1]} r={len(cir, A)} fill="none" stroke={BLUE} strokeWidth="2.5" /><Poly p={T3} fill="none" /><Dot p={cir} c={BLUE} /><L x={68} y={168} v={f('circumcenter')} c={BLUE} /></g>
    <g transform="translate(154 12)"><Poly p={T3} /><circle cx={inc[0]} cy={inc[1]} r={(2 * area) / per} fill="none" stroke={GREEN} strokeWidth="2.5" /><Dot p={inc} c={GREEN} /><L x={68} y={168} v={f('incenter')} c={GREEN} /></g>
    <g transform="translate(300 12)"><Poly p={T3} /><Line a={A} b={half(B, C)} c={RED} /><Line a={B} b={half(A, C)} c={RED} /><Line a={C} b={half(A, B)} c={RED} /><Dot p={cen} c={RED} /><L x={68} y={168} v={f('centroid')} c={RED} /></g>
  </>
}
function Inscribed() {
  const c: P = [150, 115], A = polar(c, 100, 220), B = polar(c, 100, 320), Q = polar(c, 100, 78)
  const dir = (p: P, q: P) => (Math.atan2(p[1] - q[1], q[0] - p[0]) * 180) / Math.PI
  const from = dir(Q, A), to = dir(Q, B)
  return <>
    <circle cx={c[0]} cy={c[1]} r="100" fill={FILL} stroke={INK} strokeWidth="2.5" /><Arc c={c} r={100} from={220} to={320} color="#e0a100" />
    <Line a={c} b={A} c={BLUE} /><Line a={c} b={B} c={BLUE} /><Line a={Q} b={A} c={RED} /><Line a={Q} b={B} c={RED} />
    <Arc c={c} r={20} from={220} to={320} color={BLUE} /><Arc c={Q} r={28} from={from} to={to} color={RED} />
    <Dot p={c} /><Dot p={Q} c={RED} /><Dot p={A} /><Dot p={B} /><S x={150} y={158} c={BLUE}>100°</S><S x={166} y={66} c={RED}>50°</S>
    <L x={350} y={80} v={f('central')} c={BLUE} /><S x={350} y={118} c={BLUE}>100°</S><L x={350} y={150} v={f('inscribed')} c={RED} /><S x={350} y={188} c={RED}>50°</S>
  </>
}

const FIGURES: Record<string, FigureDef> = {
  ...AREA_FIGURES,
  'angle-types': { box: '0 20 440 155', draw: () => <Angles />, name: () => w('angle') },
  'quadrilateral-family': { box: '0 0 440 290', draw: () => <Quads />, name: () => w('quadrilateral') },
  'cube-net': { box: '0 0 440 200', draw: () => <Net />, name: () => f('net') },
  'circle-parts': { box: '0 5 440 220', draw: () => <CircleParts />, name: () => w('circle', 'center') },
  transformations: { box: '0 12 440 178', draw: () => <Moves />, name: () => ({ en: `${f('slide').en}, ${f('flip').en}, ${f('turn').en}`, ko: `${f('slide').ko}, ${f('flip').ko}, ${f('turn').ko}` }) },
  'parallel-transversal': { box: '0 10 440 220', draw: () => <Parallel />, name: () => w('parallel', 'corresponding') },
  'pythagoras-squares': { box: '60 -30 340 300', draw: () => <Pythagoras />, name: () => w('pythagorean-theorem', 'net') },
  'triangle-centers': { box: '0 -10 440 215', draw: () => <Centers />, name: () => ({ en: `${f('circumcenter').en}, ${f('incenter').en}, ${f('centroid').en}`, ko: `${f('circumcenter').ko}, ${f('incenter').ko}, ${f('centroid').ko}` }) },
  'inscribed-angle': { box: '30 5 410 220', draw: () => <Inscribed />, name: () => f('inscribed') },
}
export const figureIds = Object.keys(FIGURES)

export default function Figure({ id }: { id: string }) {
  const label = useLabel()
  const fig = FIGURES[id]
  return fig ? <svg viewBox={fig.box} role="img" aria-label={label(fig.name())} data-figure={id} className="w-full rounded-2xl border-[1.5px] border-line bg-white p-2">{fig.draw()}</svg> : null
}
