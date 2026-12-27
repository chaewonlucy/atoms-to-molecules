import { t, type UiKey } from '../lib/content'
import { Arrow, BLUE, Box, Dot, FILL, INK, Line, MINT, Poly, polar, RED, Right, S, SKY, type FigureDef, type P } from './drawing'

// Pictures that show why each area and volume rule works. Labels are only numbers, letters and symbols.
const YELLOW = '#ffe39a', GRAY = '#8593a6'
const HIDDEN = { fill: 'none', stroke: GRAY, strokeWidth: 2, strokeDasharray: '5 4' }
const SOLID = { stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' as const }
const slice = (c: P, r: number, a: number, b: number) => `M${c} L${polar(c, r, a)} A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 0 ${polar(c, r, b)} Z`

/** A height line with its right-angle mark. */
const H = ({ x, top, foot, label = 'h', side = 12 }: { x: number; top: number; foot: number; label?: string; side?: number }) => <><Line a={[x, top]} b={[x, foot]} c={RED} dash="7 5" /><Right v={[x, foot]} p={[x + 20, foot]} q={[x, top]} c={RED} r={11} /><S x={x + side} y={(top + foot) / 2 + 6} c={RED}>{label}</S></>

function RectangleArea() {
  const s = 40
  return <>{Array.from({ length: 12 }, (_, i) => <rect key={i} x={70 + (i % 4) * s} y={14 + Math.floor(i / 4) * s} width={s} height={s} fill={SKY} stroke={INK} strokeWidth="2" />)}<S x={150} y={156}>4 cm</S><S x={40} y={80}>3 cm</S><S x={335} y={72} size={22}>4 × 3 = 12</S><S x={335} y={102} size={20}>12 cm²</S></>
}
function ParallelogramArea() {
  const u = 26, y = 130, h = 3 * u, b = 5 * u, o = 1.5 * u, x = 24, X = 270
  return <>
    <Poly p={[[x + o, y - h], [x + o + b, y - h], [x + b, y], [x + o, y]]} fill={SKY} /><Poly p={[[x, y], [x + o, y - h], [x + o, y]]} fill={YELLOW} /><H x={x + o} top={y - h} foot={y} label="3" /><S x={x + b / 2} y={y + 22}>5</S>
    <Arrow a={[202, 90]} b={[238, 90]} c={GRAY} />
    <Poly p={[[X, y - h], [X + b, y - h], [X + b - o, y], [X, y]]} fill={SKY} /><Poly p={[[X + b - o, y], [X + b, y - h], [X + b, y]]} fill={YELLOW} /><S x={X - 12} y={y - h / 2 + 6} c={RED}>3</S><S x={X + b / 2} y={y + 22}>5</S>
  </>
}
function TriangleArea() {
  const a: P = [90, 140], b: P = [250, 140], c: P = [150, 30], d: P = [c[0] + b[0] - a[0], c[1]]
  return <><Poly p={[b, d, c]} fill="#fff" dash="7 5" /><Poly p={[a, b, c]} fill={SKY} /><H x={150} top={30} foot={140} /><S x={170} y={162}>b</S><S x={376} y={92} size={20}>b × h ÷ 2</S></>
}
function TrapezoidArea() {
  const u = 26, y = 134, h = 4 * u, x = 40, o = u // bases 3 and 5
  return <>
    <Poly p={[[x + 5 * u, y], [x + 8 * u, y], [x + 8 * u + o, y - h], [x + 3 * u + o, y - h]]} fill="#fff" dash="7 5" /><Poly p={[[x, y], [x + 5 * u, y], [x + 3 * u + o, y - h], [x + o, y - h]]} fill={YELLOW} />
    <H x={x + o} top={y - h} foot={y} /><S x={x + 2.5 * u} y={y + 21} c={BLUE}>b</S><S x={x + 2.5 * u} y={y - h - 8} c={BLUE}>a</S><S x={x + 6.5 * u} y={y + 21} c={GRAY}>a</S><S x={x + 6.5 * u} y={y - h - 8} c={GRAY}>b</S><S x={360} y={88} size={19}>(a + b) × h ÷ 2</S>
  </>
}
function RhombusArea() {
  const u = 27, c: P = [150, 82], w = 3 * u, h = 2 * u
  return <><rect x={c[0] - w} y={c[1] - h} width={2 * w} height={2 * h} fill="#fff" {...SOLID} strokeDasharray="7 5" /><Poly p={[[c[0] - w, c[1]], [c[0], c[1] + h], [c[0] + w, c[1]], [c[0], c[1] - h]]} fill="#f9c4e0" /><Line a={[c[0] - w, c[1]]} b={[c[0] + w, c[1]]} c={BLUE} /><Line a={[c[0], c[1] - h]} b={[c[0], c[1] + h]} c={RED} /><Right v={c} p={[c[0] + w, c[1]]} q={[c[0], c[1] - h]} c={INK} r={10} /><S x={c[0]} y={c[1] + h + 22} c={BLUE}>6</S><S x={c[0] - w - 14} y={c[1] + 6} c={RED}>4</S><S x={340} y={88} size={20}>6 × 4 ÷ 2 = 12</S></>
}
function BoxVolume() {
  return <><Box x={18} y={132} w={4} h={1} d={3} s={30} grid /><S x={78} y={154}>4</S><S x={176} y={124}>3</S><S x={100} y={50} size={18}>4 × 3 = 12</S><Arrow a={[196, 96]} b={[232, 96]} c={GRAY} /><Box x={250} y={132} w={4} h={2} d={3} s={30} grid /><S x={310} y={154}>4</S><S x={408} y={124}>3</S><S x={236} y={128} c={RED}>2</S><S x={332} y={22} size={18}>12 × 2 = 24</S></>
}
/** Square pyramid standing on the base of a box with the same measures. */
const Pyramid = ({ x, y, s = 62, h = 70 }: { x: number; y: number; s?: number; h?: number }) => {
  const d: P = [s * 0.42, -s * 0.34], a: P = [x + (s + d[0]) / 2, y + d[1] / 2 - h]
  return <><Poly p={[[x, y], [x + s, y], a]} fill={YELLOW} /><Poly p={[[x + s, y], [x + s + d[0], y + d[1]], a]} fill="#ffd05c" /><polyline points={`${x},${y} ${x + d[0]},${y + d[1]} ${x + s + d[0]},${y + d[1]}`} {...HIDDEN} /><line x1={x + d[0]} y1={y + d[1]} x2={a[0]} y2={a[1]} {...HIDDEN} /></>
}
function PyramidVolume() {
  const y = 128, s = 62, h = 70, X = 336, d: P = [s * 0.42, -s * 0.34]
  return <>{[0, 1, 2].map((i) => <g key={i}><Pyramid x={12 + i * 104} y={y} /><S x={111 + i * 104} y={y - 34} size={24}>{i < 2 ? '+' : '='}</S></g>)}
    <Poly p={[[X, y], [X + s, y], [X + s, y - h], [X, y - h]]} fill={SKY} /><Poly p={[[X, y - h], [X + s, y - h], [X + s + d[0], y - h + d[1]], [X + d[0], y - h + d[1]]]} /><Poly p={[[X + s, y], [X + s + d[0], y + d[1]], [X + s + d[0], y - h + d[1]], [X + s, y - h]]} fill="#7fb4ef" /></>
}
function PyramidNet() {
  const u = 12, s = 6 * u, l = 5 * u, x = 270, y = 76
  const q: P[] = [[x, y], [x + s, y], [x + s, y + s], [x, y + s]]
  return <><Pyramid x={42} y={156} s={84} h={78} /><Arrow a={[172, 112]} b={[202, 112]} c={GRAY} /><Poly p={q} fill={SKY} />
    <Poly p={[q[0], q[1], [x + s / 2, y - l]]} fill={YELLOW} /><Poly p={[q[1], q[2], [x + s + l, y + s / 2]]} fill={YELLOW} /><Poly p={[q[2], q[3], [x + s / 2, y + s + l]]} fill={YELLOW} /><Poly p={[q[3], q[0], [x - l, y + s / 2]]} fill={YELLOW} />
    <Line a={[x + s / 2, y]} b={[x + s / 2, y - l]} c={RED} dash="6 4" /><Right v={[x + s / 2, y]} p={q[1]} q={[x + s / 2, y - l]} c={RED} r={9} /><S x={x + s / 2 + 9} y={y - 18} c={RED} size={15}>5</S><S x={x + s / 2} y={y + s - 8}>6</S><S x={x + 12} y={y + s / 2 + 6}>6</S></>
}
function CircleUnroll() {
  const d = 92, x = 40, y = 156, r = d / 2
  return <><circle cx={x + r} cy={60} r={r} fill={FILL} stroke={RED} strokeWidth="5" /><Line a={[x, 60]} b={[x + d, 60]} c={BLUE} w={4} /><Dot p={[x + r, 60]} /><S x={x + r} y={48} c={BLUE}>d</S><Line a={[x, y]} b={[x + Math.PI * d, y]} c={RED} w={5} />{[0, 1, 2, 3, Math.PI].map((k) => <Line key={k} a={[x + k * d, y - 11]} b={[x + k * d, y + 11]} />)}{[0, 1, 2].map((k) => <S key={k} x={x + (k + 0.5) * d} y={y - 12} c={BLUE}>d</S>)}<S x={290} y={68} size={24} c={RED}>π × d</S></>
}
function CircleSlices() {
  const n = 16, r = 62, c: P = [76, 84], step = 360 / n, w = 2 * r * Math.sin(Math.PI / n), top = 53, x0 = 192 // w: width of one slice at its round end
  return <>
    {Array.from({ length: n }, (_, i) => <path key={i} d={slice(c, r, i * step, (i + 1) * step)} fill={i % 2 ? YELLOW : SKY} stroke={INK} strokeWidth="1.6" />)}
    <Arrow a={[150, 84]} b={[180, 84]} c={GRAY} />
    {Array.from({ length: n }, (_, i) => { const x = x0 + ((i + 1) * w) / 2, up = i % 2 === 0; return <path key={i} d={up ? slice([x, top], r, 270 - step / 2, 270 + step / 2) : slice([x, top + r * Math.cos(Math.PI / n)], r, 90 - step / 2, 90 + step / 2)} fill={i % 2 ? YELLOW : SKY} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" /> })}
    <Line a={[x0 + w / 2, 134]} b={[x0 + w / 2 + (n * w) / 2, 134]} c={RED} w={3} /><S x={x0 + w / 2 + (n * w) / 4} y={155} c={RED}>π × r</S><Line a={[418, top]} b={[418, top + r]} c={BLUE} w={3} /><S x={430} y={top + r / 2 + 6} c={BLUE}>r</S><Line a={c} b={polar(c, r, 0)} c={BLUE} w={4} /><S x={c[0] + 34} y={c[1] - 8} c={BLUE}>r</S>
  </>
}
function SectorArea() {
  const c: P = [120, 88], r = 72
  return <><circle cx={c[0]} cy={c[1]} r={r} fill="#fff" {...SOLID} strokeDasharray="7 5" /><path d={slice(c, r, 0, 90)} fill={YELLOW} {...SOLID} /><Right v={c} p={[c[0] + r, c[1]]} q={[c[0], c[1] - r]} r={14} /><S x={c[0] + 36} y={c[1] - 24} c={BLUE}>90°</S><S x={c[0] + r / 2} y={c[1] + 20}>r</S><S x={320} y={76} size={21}>90° ÷ 360° = 1/4</S><S x={320} y={110} size={21}>π × r² × 1/4</S></>
}
const Cylinder = ({ x, y, r, h, fill = SKY }: { x: number; y: number; r: number; h: number; fill?: string }) => { const k = r * 0.3; return <><path d={`M${x - r} ${y - h} V${y} A${r} ${k} 0 0 0 ${x + r} ${y} V${y - h}`} fill={fill} {...SOLID} /><path d={`M${x - r} ${y} A${r} ${k} 0 0 1 ${x + r} ${y}`} {...HIDDEN} /><ellipse cx={x} cy={y - h} rx={r} ry={k} fill={FILL} {...SOLID} /></> }
const Cone = ({ x, y, r, h }: { x: number; y: number; r: number; h: number }) => { const k = r * 0.3; return <><path d={`M${x - r} ${y} L${x} ${y - h} L${x + r} ${y} A${r} ${k} 0 0 1 ${x - r} ${y} Z`} fill={YELLOW} {...SOLID} /><path d={`M${x - r} ${y} A${r} ${k} 0 0 1 ${x + r} ${y}`} {...HIDDEN} /></> }
const Ball = ({ x, y, r }: { x: number; y: number; r: number }) => <><circle cx={x} cy={y} r={r} fill={MINT} {...SOLID} /><path d={`M${x - r} ${y} A${r} ${r * 0.3} 0 0 0 ${x + r} ${y}`} fill="none" stroke={INK} strokeWidth="2" /><path d={`M${x - r} ${y} A${r} ${r * 0.3} 0 0 1 ${x + r} ${y}`} {...HIDDEN} /></>

function ConeVolume() {
  const y = 126, r = 38, h = 92
  return <>{[0, 1, 2].map((i) => <g key={i}><Cone x={50 + i * 106} y={y} r={r} h={h} /><S x={103 + i * 106} y={86} size={24}>{i < 2 ? '+' : '='}</S></g>)}<Cylinder x={372} y={y} r={r} h={h} /><S x={424} y={86} c={RED}>h</S><Line a={[372, y - h]} b={[372 + r, y - h]} c={RED} w={3} /><S x={372 + r + 12} y={y - h + 5} c={RED}>r</S></>
}
function RoundVolumes() {
  const r = 46, y = 130
  return <><Cylinder x={80} y={y} r={r} h={2 * r} /><Cone x={220} y={y} r={r} h={2 * r} /><Ball x={360} y={y - r} r={r} />{[3, 1, 2].map((n, i) => <S key={i} x={80 + i * 140} y={176} size={24}>{n}</S>)}{[150, 290].map((x) => <S key={x} x={x} y={176} size={24}>:</S>)}<S x={14} y={y - r + 6} c={RED}>2r</S><Line a={[80, y - 2 * r]} b={[80 + r, y - 2 * r]} c={RED} w={3} /><S x={80 + r + 12} y={y - 2 * r + 5} c={RED}>r</S></>
}
function CylinderNet() {
  const r = 28, h = 66, x = 208, y = 74, w = 2 * Math.PI * r, m = x + w / 2
  return <><Cylinder x={80} y={142} r={44} h={92} /><Line a={[80, 50]} b={[124, 50]} c={RED} w={3} /><S x={136} y={56} c={RED}>r</S><S x={138} y={104}>h</S><Arrow a={[156, 106]} b={[190, 106]} c={GRAY} /><rect x={x} y={y} width={w} height={h} fill={SKY} {...SOLID} /><circle cx={m} cy={y - r - 1} r={r} fill={FILL} {...SOLID} /><circle cx={m} cy={y + h + r + 1} r={r} fill={FILL} {...SOLID} /><Line a={[m, y - r - 1]} b={[m + r, y - r - 1]} c={RED} w={3} /><S x={m + r + 12} y={y - r + 4} c={RED}>r</S><S x={m} y={y + h / 2 + 6} c={RED}>2 × π × r</S><S x={x + w + 14} y={y + h / 2 + 6}>h</S></>
}
function ConeNet() {
  const l = 90, r = 30, a: P = [300, 96], h = Math.sqrt(l * l - r * r) // a third of a circle: 360° × r ÷ l = 120°
  return <><Cone x={92} y={140} r={r} h={h} /><Line a={[92, 140]} b={[92 + r, 140]} c={RED} w={3} /><S x={136} y={146} c={RED}>r</S><S x={122} y={92} c={BLUE}>l</S><Arrow a={[158, 100]} b={[192, 100]} c={GRAY} /><path d={slice(a, l, 30, 150)} fill={YELLOW} {...SOLID} /><circle cx={a[0]} cy={a[1] + r + 6} r={r} fill={FILL} {...SOLID} /><Line a={[a[0], a[1] + r + 6]} b={[a[0] + r, a[1] + r + 6]} c={RED} w={3} /><S x={a[0] + r + 12} y={a[1] + r + 12} c={RED}>r</S><S x={a[0] + 52} y={a[1] - 10} c={BLUE}>l</S><S x={a[0]} y={a[1] - 64} c={RED} size={15}>2 × π × r</S></>
}
function SphereSurface() {
  const r = 38
  return <><Ball x={82} y={86} r={r} /><Line a={[82, 86]} b={[82 + r, 86]} c={RED} w={3} /><S x={102} y={105} c={RED}>r</S><S x={164} y={94} size={26}>=</S>{Array.from({ length: 4 }, (_, i) => { const c: P = [236 + (i % 2) * 90, 46 + Math.floor(i / 2) * 82]; return <circle key={i} cx={c[0]} cy={c[1]} r={r} fill={MINT} {...SOLID} /> })}</>
}

const name = (k: string) => () => t(`fig.${k}` as UiKey)
export const AREA_FIGURES: Record<string, FigureDef> = {
  'rectangle-area': { box: '0 0 440 166', draw: () => <RectangleArea />, name: name('rectangle-area') },
  'parallelogram-area': { box: '0 36 440 126', draw: () => <ParallelogramArea />, name: name('parallelogram-area') },
  'triangle-area': { box: '20 16 420 156', draw: () => <TriangleArea />, name: name('triangle-area') },
  'trapezoid-area': { box: '10 4 430 160', draw: () => <TrapezoidArea />, name: name('trapezoid-area') },
  'rhombus-area': { box: '20 14 420 154', draw: () => <RhombusArea />, name: name('rhombus-area') },
  'box-volume': { box: '0 0 440 164', draw: () => <BoxVolume />, name: name('box-volume') },
  'pyramid-volume': { box: '0 24 440 120', draw: () => <PyramidVolume />, name: name('pyramid-volume') },
  'pyramid-net': { box: '20 6 410 212', draw: () => <PyramidNet />, name: name('pyramid-net') },
  'circle-unroll': { box: '20 4 330 172', draw: () => <CircleUnroll />, name: name('circle-unroll') },
  'circle-slices': { box: '0 12 440 150', draw: () => <CircleSlices />, name: name('circle-slices') },
  'sector-area': { box: '20 8 420 160', draw: () => <SectorArea />, name: name('sector-area') },
  'cone-volume': { box: '0 14 440 134', draw: () => <ConeVolume />, name: name('cone-volume') },
  'round-volumes': { box: '0 18 440 168', draw: () => <RoundVolumes />, name: name('round-volumes') },
  'cylinder-net': { box: '20 10 400 194', draw: () => <CylinderNet />, name: name('cylinder-net') },
  'cone-net': { box: '40 0 380 174', draw: () => <ConeNet />, name: name('cone-net') },
  'sphere-surface': { box: '0 4 440 166', draw: () => <SphereSurface />, name: name('sphere-surface') },
}
