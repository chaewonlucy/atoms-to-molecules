import type { ReactNode } from 'react'
import type { Bi } from '../lib/content'
import { useStore } from '../lib/store'

// Small drawing parts shared by the lesson figures and the word pictures.
export type P = [number, number]
export const INK = '#14213d', BLUE = '#2b62d9', RED = '#c8412b', GREEN = '#17804b', FILL = '#dcecf9', SKY = '#a8d1ff', MINT = '#a9e3c3'
export const rad = (d: number) => (d * Math.PI) / 180
export const polar = (c: P, r: number, d: number): P => [c[0] + r * Math.cos(rad(d)), c[1] - r * Math.sin(rad(d))]
export const pts = (list: P[]) => list.map((p) => p.map((n) => n.toFixed(2)).join(',')).join(' ')
export const Poly = ({ p, fill = FILL, stroke = INK, dash }: { p: P[]; fill?: string; stroke?: string; dash?: string }) => <polygon points={pts(p)} fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" strokeDasharray={dash} />
export const Line = ({ a, b, c = INK, w = 2.5, dash }: { a: P; b: P; c?: string; w?: number; dash?: string }) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
export const Dot = ({ p, c = INK }: { p: P; c?: string }) => <circle cx={p[0]} cy={p[1]} r="4.5" fill={c} />
export const Arc = ({ c, r, from, to, color = BLUE }: { c: P; r: number; from: number; to: number; color?: string }) => {
  const a = polar(c, r, from), b = polar(c, r, to)
  return <path d={`M${a} A${r} ${r} 0 ${Math.abs(to - from) > 180 ? 1 : 0} 0 ${b}`} fill="none" stroke={color} strokeWidth="4" />
}
export const S = ({ x, y, children, c = INK, size = 17 }: { x: number; y: number; children: ReactNode; c?: string; size?: number }) => <text x={x} y={y} fill={c} fontSize={size} fontWeight="700" textAnchor="middle">{children}</text>

const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
const dir = (a: P, b: P) => (Math.atan2(a[1] - b[1], b[0] - a[0]) * 180) / Math.PI
/** n short marks across a side: sides with the same number of marks are equal. */
export const Tick = ({ a, b, n = 1, c = RED }: { a: P; b: P; n?: number; c?: string }) => {
  const m = mid(a, b), d = dir(a, b)
  return <>{Array.from({ length: n }, (_, i) => { const o = polar(m, (i - (n - 1) / 2) * 6, d); return <Line key={i} a={polar(o, 7, d + 90)} b={polar(o, 7, d - 90)} c={c} /> })}</>
}
/** n small arrows along a side: sides with the same number of arrows are parallel. */
export const Para = ({ a, b, n = 1, c = GREEN }: { a: P; b: P; n?: number; c?: string }) => {
  const m = mid(a, b), d = dir(a, b)
  return <>{Array.from({ length: n }, (_, i) => { const o = polar(m, (i - (n - 1) / 2) * 8 + 4, d); return <polyline key={i} points={pts([polar(o, 9, d + 145), o, polar(o, 9, d - 145)])} fill="none" stroke={c} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" /> })}</>
}
export const Right = ({ v, p, q, c = BLUE, r = 13 }: { v: P; p: P; q: P; c?: string; r?: number }) => {
  const A = polar(v, r, dir(v, p)), B = polar(v, r, dir(v, q))
  return <polyline points={pts([A, [A[0] + B[0] - v[0], A[1] + B[1] - v[1]], B])} fill="none" stroke={c} strokeWidth="2.5" />
}
/** Marks the angle at v between the directions of p and q. */
export const Ang = ({ v, p, q, r = 22, color = BLUE, label, gap = 16 }: { v: P; p: P; q: P; r?: number; color?: string; label?: string; gap?: number }) => {
  let from = dir(v, p), sweep = (dir(v, q) - from + 360) % 360
  if (sweep > 180) { from += sweep; sweep = 360 - sweep }
  const at = polar(v, r + gap, from + sweep / 2)
  return <><Arc c={v} r={r} from={from} to={from + sweep} color={color} />{label && <S x={at[0]} y={at[1] + 5} c={color} size={14}>{label}</S>}</>
}
/** A line that goes on: arrowheads at the end, or at both ends. */
export const Arrow = ({ a, b, both = false, c = INK }: { a: P; b: P; both?: boolean; c?: string }) => {
  const head = (tip: P, d: number) => <polygon points={pts([tip, polar(tip, 11, d + 155), polar(tip, 11, d - 155)])} fill={c} />
  return <><Line a={a} b={b} c={c} />{head(b, dir(a, b))}{both && head(a, dir(b, a))}</>
}

/** A label inside a drawing: English with Korean below it, following the language mode. */
export function L({ x, y, v, c = INK, size = 15 }: { x: number; y: number; v: Bi; c?: string; size?: number }) {
  const lang = useStore((s) => s.lang)
  if (lang !== 'both') return <S x={x} y={y} c={c} size={size}>{v[lang]}</S>
  return <text x={x} y={y} fill={c} fontSize={size} fontWeight="700" textAnchor="middle"><tspan>{v.en}</tspan><tspan x={x} dy={size + 1} fontSize={size - 1.5} fontWeight="600">{v.ko}</tspan></text>
}
export interface FigureDef { box: string; draw: () => ReactNode; name: () => Bi }
/** A rectangular box drawn in steps of one unit. */
export function Box({ x, y, w, h, d, s, grid }: { x: number; y: number; w: number; h: number; d: number; s: number; grid?: boolean }) {
  const f = (i: number, j: number, k: number): P => [x + i * s + k * s * 0.5, y - j * s - k * s * 0.4]
  const n = (m: number) => Array.from({ length: m - 1 }, (_, i) => i + 1)
  return <>
    <Poly p={[f(0, 0, 0), f(w, 0, 0), f(w, h, 0), f(0, h, 0)]} fill={SKY} /><Poly p={[f(0, h, 0), f(w, h, 0), f(w, h, d), f(0, h, d)]} fill={FILL} /><Poly p={[f(w, 0, 0), f(w, 0, d), f(w, h, d), f(w, h, 0)]} fill="#7fb4ef" />
    {grid && <>{n(w).map((i) => <g key={`w${i}`}><Line a={f(i, 0, 0)} b={f(i, h, 0)} w={1.3} /><Line a={f(i, h, 0)} b={f(i, h, d)} w={1.3} /></g>)}{n(h).map((j) => <g key={`h${j}`}><Line a={f(0, j, 0)} b={f(w, j, 0)} w={1.3} /><Line a={f(w, j, 0)} b={f(w, j, d)} w={1.3} /></g>)}{n(d).map((k) => <g key={`d${k}`}><Line a={f(0, h, k)} b={f(w, h, k)} w={1.3} /><Line a={f(w, 0, k)} b={f(w, h, k)} w={1.3} /></g>)}</>}
  </>
}
