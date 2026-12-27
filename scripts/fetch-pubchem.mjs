// Replaces calculated 3D shapes with PubChem 3D records where PubChem has one.
// Usage: npm run fetch:pubchem   (then: npm test)
import { readFileSync, writeFileSync } from 'node:fs'
const DIR = new URL('../src/data/', import.meta.url)
const load = (f) => JSON.parse(readFileSync(new URL(f, DIR), 'utf8'))
const molecules = load('molecules.json'), structures = load('structures.json')
const round = (n) => Math.round(n * 1e4) / 1e4

function parseSdf(text) {
  const lines = text.split(/\r?\n/)
  const nAtoms = Number(lines[3]?.slice(0, 3)), nBonds = Number(lines[3]?.slice(3, 6))
  if (!nAtoms || Number.isNaN(nBonds)) throw new Error('not an SDF record')
  const atoms = lines.slice(4, 4 + nAtoms).map((l) => [l.slice(31, 34).trim(), ...[0, 10, 20].map((i) => round(Number(l.slice(i, i + 10))))])
  const bonds = lines.slice(4 + nAtoms, 4 + nAtoms + nBonds).map((l) => [Number(l.slice(0, 3)) - 1, Number(l.slice(3, 6)) - 1, Number(l.slice(6, 9))])
  return { source: 'pubchem', atoms, bonds }
}
const counts = (atoms) => atoms.reduce((c, [s]) => ({ ...c, [s]: (c[s] ?? 0) + 1 }), {})
const sameAtoms = (a, b) => Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => a[k] === b[k])

let updated = 0
for (const m of molecules) {
  try {
    const res = await fetch(`https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${m.cid}/record/SDF?record_type=3d`)
    if (res.status === 404) { console.log(`keep   ${m.id}: PubChem has no 3D record`); continue }
    if (res.status === 503) { console.log('PubChem is busy or is refusing this network. Nothing was changed. Try again later or from another network.'); process.exit(1) }
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const s = parseSdf(await res.text())
    if (!sameAtoms(counts(s.atoms), m.atoms)) throw new Error('atoms do not match the formula')
    structures[m.id] = s; updated++
    console.log(`update ${m.id}`)
  } catch (e) { console.log(`keep   ${m.id}: ${e.message}`) }
  await new Promise((r) => setTimeout(r, 250)) // PubChem asks for at most 5 requests a second
}
writeFileSync(new URL('structures.json', DIR), '{\n' + Object.entries(structures).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n}\n')
console.log(`${updated} of ${molecules.length} models now come from PubChem. Run "npm test" to check them.`)
