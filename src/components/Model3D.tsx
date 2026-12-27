import { useEffect, useRef, useState } from 'react'
import structures from '../data/structures.json'
import { moleculeById, t } from '../lib/content'
import { ATOM_COLOR } from '../lib/colors'
import { Icon, T, useLabel } from './ui'

type Structure = { source: string; atoms: [string, number, number, number][]; bonds: [number, number, number][] }
const all = structures as unknown as Record<string, Structure>
type Viewer = {
  addCylinder: (c: object) => void; addModel: () => { addAtoms: (a: object[]) => void }; setStyle: (sel: object, style: object) => void; zoomTo: () => void; zoom: (f: number, ms?: number) => void
  render: () => void; resize: () => void; spin: (axis: string | boolean, speed?: number) => void; rotate: (deg: number, axis: string) => void; getView: () => number[]; setView: (v: number[]) => void
}

const RADIUS: Record<string, number> = { H: 0.26, C: 0.37, N: 0.36, O: 0.35, S: 0.44, P: 0.44, Cl: 0.44, Br: 0.5 }
type V3 = [number, number, number]
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (a: V3): V3 | null => { const n = Math.hypot(...a); return n < 1e-3 ? null : [a[0] / n, a[1] / n, a[2] / n] }

/** One, two or three parallel sticks. They lie in the plane of the neighboring atoms, so flat molecules look flat. */
function sticks({ atoms, bonds }: Structure, [i, j, order]: [number, number, number], thin: boolean): [object, object, number][] {
  const at = (k: number) => atoms[k].slice(1) as V3
  const a = at(i), b = at(j), dir = unit(sub(b, a))!
  let side: V3 | null = null
  for (const [p, q] of bonds) {
    if ((p === i && q === j) || side) continue
    const [here, there] = p === i || p === j ? [p, q] : q === i || q === j ? [q, p] : [-1, -1]
    if (here < 0) continue
    const normal = unit(cross(dir, sub(at(there), at(here))))
    if (normal) side = unit(cross(normal, dir))
  }
  side ??= unit(cross(dir, [0, 0, 1])) ?? [1, 0, 0]
  const gap = order === 1 ? 0 : order === 2 ? 0.25 : 0.21
  const radius = thin ? 0.055 : order === 1 ? 0.11 : order === 2 ? 0.075 : 0.06
  return Array.from({ length: order }, (_, k) => {
    const s = (k - (order - 1) / 2) * (thin ? gap * 0.7 : gap)
    const p = (v: V3) => ({ x: v[0] + side[0] * s, y: v[1] + side[1] * s, z: v[2] + side[2] * s })
    return [p(a), p(b), radius]
  })
}

/** Ball-and-stick model. Single, double and triple bonds are drawn as 1, 2 or 3 sticks. */
export default function Model3D({ id, hideName = false, height = 'h-80 md:h-[26rem]' }: { id: string; hideName?: boolean; height?: string }) {
  const box = useRef<HTMLDivElement>(null)
  const viewer = useRef<Viewer | null>(null)
  const start = useRef<number[]>([])
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [spin, setSpin] = useState(false)
  const label = useLabel()

  useEffect(() => {
    const el = box.current!
    let gone = false
    let watch: ResizeObserver | undefined
    setState('loading'); setSpin(false)
    void import('3dmol').then((lib) => {
      if (gone) return
      const v = lib.createViewer(el, { backgroundColor: '#dcecf9', antialias: true }) as unknown as Viewer
      if (!v) throw new Error('no WebGL')
      const { atoms, bonds } = all[id]
      const big = atoms.length > 40
      v.addModel().addAtoms(atoms.map(([elem, x, y, z], i) => ({ elem, x, y, z, serial: i, index: i, bonds: [], bondOrder: [] })))
      for (const elem of new Set(atoms.map((a) => a[0]))) v.setStyle({ elem }, { sphere: { radius: big ? 0.3 : RADIUS[elem] ?? 0.36, color: ATOM_COLOR[elem] } })
      for (const bond of bonds) for (const [start, end, radius] of sticks(all[id], bond, big)) v.addCylinder({ start, end, radius, color: '#73839a', fromCap: 2, toCap: 2 })
      v.zoomTo()
      v.rotate(12, 'x'); v.rotate(-18, 'y')
      v.zoom(atoms.length < 3 ? 3.4 : atoms.length < 5 ? 2.5 : atoms.length < 10 ? 1.75 : big ? 1.05 : 1.2)
      v.render()
      viewer.current = v; start.current = v.getView()
      watch = new ResizeObserver(() => { v.resize(); v.render() }); watch.observe(el)
      setState('ready')
    }).catch(() => { if (!gone) setState('error') })
    return () => {
      gone = true; watch?.disconnect()
      viewer.current?.spin(false); viewer.current = null
      // Free the graphics context: browsers allow only a few at a time.
      el.querySelectorAll('canvas').forEach((c) => (c.getContext('webgl2') ?? c.getContext('webgl'))?.getExtension('WEBGL_lose_context')?.loseContext())
      el.replaceChildren()
    }
  }, [id])

  const m = moleculeById.get(id)!
  const act = (f: (v: Viewer) => void) => () => viewer.current && f(viewer.current)
  return (
    <div>
      <div className={`relative overflow-hidden rounded-[1.25rem] border-[1.5px] border-line bg-sky ${height}`}>
        <div ref={box} data-model={id} data-state={state} role="img" aria-label={hideName ? '3D' : label(t('mol.modelLabel', { name: m.name }))} className="absolute inset-0 touch-none" />
        {state !== 'ready' && <p className="pointer-events-none absolute inset-0 grid place-items-center p-6 text-center font-bold"><T k={state === 'error' ? 'mol.modelError' : 'mol.modelLoading'} /></p>}
      </div>
      {state === 'ready' && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="button" className="btn !px-3" aria-label={label(t('mol.zoomIn'))} onClick={act((v) => v.zoom(1.25, 200))}><Icon name="plus" /></button>
          <button type="button" className="btn !px-3" aria-label={label(t('mol.zoomOut'))} onClick={act((v) => v.zoom(0.8, 200))}><Icon name="minus" /></button>
          <button type="button" className="btn text-sm" aria-pressed={spin} onClick={act((v) => { v.spin(spin ? false : 'y', 0.6); setSpin(!spin) })}><T k={spin ? 'mol.stop' : 'mol.spin'} /></button>
          <button type="button" className="btn text-sm" onClick={act((v) => { v.spin(false); setSpin(false); v.setView(start.current); v.render() })}><T k="mol.reset" /></button>
          <span className="basis-full text-sm text-soft"><T k="mol.modelHelp" /></span>
        </div>
      )}
    </div>
  )
}
export const structureSource = (id: string) => all[id].source
export const bondCounts = (id: string) => all[id].bonds.reduce((c, [, , o]) => { c[o - 1]++; return c }, [0, 0, 0])
