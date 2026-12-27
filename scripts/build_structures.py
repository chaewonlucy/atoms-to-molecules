"""Calculate 3D coordinates for every molecule (fallback when PubChem has no 3D record).

Usage: pip install rdkit && python scripts/build_structures.py
Small molecules use measured bond lengths and angles; larger ones use RDKit
(ETKDG + MMFF94). C60 is generated as a truncated icosahedron.
"""
import json, math, itertools, pathlib
from rdkit import Chem
from rdkit.Chem import AllChem

ROOT = pathlib.Path(__file__).resolve().parent.parent / "src" / "data"
mols = json.loads((ROOT / "molecules.json").read_text())
D = math.pi / 180


def diatomic(a, b, r, order=1):
    return [[a, -r / 2, 0, 0], [b, r / 2, 0, 0]], [[0, 1, order]]


def bent(center, ends, r, ang, orders):
    h = ang / 2 * D
    return ([[center, 0, 0, 0], [ends[0], -r[0] * math.sin(h), -r[0] * math.cos(h), 0],
             [ends[1], r[1] * math.sin(h), -r[1] * math.cos(h), 0]],
            [[0, 1, orders[0]], [0, 2, orders[1]]])


def ammonia():
    r, a = 1.012, 106.7 * D
    s = 2 * r * math.sin(a / 2) / math.sqrt(3)
    z = math.sqrt(r * r - s * s)
    return ([["N", 0, 0, 0]] + [["H", s * math.cos(t * 120 * D), s * math.sin(t * 120 * D), -z] for t in range(3)],
            [[0, i, 1] for i in (1, 2, 3)])


def peroxide():
    oo, oh, a, d = 1.475, 0.95, 94.8 * D, 111.5 * D
    x, y = oh * math.cos(a), oh * math.sin(a)
    return ([["O", 0, 0, 0], ["O", oo, 0, 0], ["H", x, y, 0], ["H", oo - x, y * math.cos(d), y * math.sin(d)]],
            [[0, 1, 1], [0, 2, 1], [1, 3, 1]])


# Measured (experimental) bond lengths in angstrom and angles in degrees.
MEASURED = {
    "hydrogen": diatomic("H", "H", 0.741), "oxygen": diatomic("O", "O", 1.208, 2),
    "nitrogen": diatomic("N", "N", 1.098, 3), "chlorine": diatomic("Cl", "Cl", 1.988),
    "bromine": diatomic("Br", "Br", 2.281), "hydrogen-chloride": diatomic("H", "Cl", 1.275),
    "hydrogen-bromide": diatomic("H", "Br", 1.414),
    "water": bent("O", "HH", (0.958, 0.958), 104.5, (1, 1)),
    "ozone": bent("O", "OO", (1.278, 1.278), 116.8, (2, 1)),
    "sulfur-dioxide": bent("S", "OO", (1.431, 1.431), 119.3, (2, 2)),
    "ammonia": ammonia(), "hydrogen-peroxide": peroxide(),
    "carbon-dioxide": ([["C", 0, 0, 0], ["O", -1.162, 0, 0], ["O", 1.162, 0, 0]], [[0, 1, 2], [0, 2, 2]]),
    "hydrogen-cyanide": ([["C", 0, 0, 0], ["H", -1.064, 0, 0], ["N", 1.156, 0, 0]], [[0, 1, 1], [0, 2, 3]]),
    "acetylene": ([["C", -0.6015, 0, 0], ["C", 0.6015, 0, 0], ["H", -1.6635, 0, 0], ["H", 1.6635, 0, 0]],
                  [[0, 1, 3], [0, 2, 1], [1, 3, 1]]),
}


def fullerene():
    p = (1 + math.sqrt(5)) / 2
    pts = set()
    for base in ((0, 1, 3 * p), (1, 2 + p, 2 * p), (p, 2, 2 * p + 1)):
        for signs in itertools.product((1, -1), repeat=3):
            v = [b * s for b, s in zip(base, signs)]
            for k in range(3):  # even permutations
                pts.add(tuple(round(v[(i + k) % 3], 9) + 0.0 for i in range(3)))
    pts = sorted(pts)
    scale = 1.43 / 2  # edge length 2 -> average C-C distance in C60
    edges = [(i, j) for i, j in itertools.combinations(range(60), 2) if abs(math.dist(pts[i], pts[j]) - 2) < 1e-6]
    nb = {i: set() for i in range(60)}
    for i, j in edges:
        nb[i].add(j); nb[j].add(i)

    def in_pentagon(i, j):
        for a in nb[i] - {j}:
            for b in nb[j] - {i}:
                if nb[a] & nb[b] - {i, j}:
                    return True
        return False
    # Edges shared by two hexagons are the shorter, double-bond-like ones.
    bonds = [[i, j, 1 if in_pentagon(i, j) else 2] for i, j in edges]
    return [["C", *(c * scale for c in q)] for q in pts], bonds


def computed(m):
    mol = Chem.AddHs(Chem.MolFromSmiles(m["smiles"]))
    ids = AllChem.EmbedMultipleConfs(mol, 1 if mol.GetNumAtoms() < 6 else 20, randomSeed=7)
    res = AllChem.MMFFOptimizeMoleculeConfs(mol, maxIters=5000)
    assert all(c == 0 for c, _ in res), m["id"]
    best = min(ids, key=lambda i: res[i][1])
    Chem.Kekulize(mol, clearAromaticFlags=True)
    pos = mol.GetConformer(best).GetPositions()
    pos = pos - pos.mean(axis=0)
    return ([[a.GetSymbol(), *map(float, p)] for a, p in zip(mol.GetAtoms(), pos)],
            [[b.GetBeginAtomIdx(), b.GetEndAtomIdx(), int(b.GetBondTypeAsDouble())] for b in mol.GetBonds()])


out = {}
for m in mols:
    i = m["id"]
    src = "calculated"
    if i == "buckminsterfullerene":
        atoms, bonds = fullerene(); src = "generated"
    elif i in MEASURED:
        atoms, bonds = MEASURED[i]; src = "measured"
    else:
        atoms, bonds = computed(m)
    out[i] = {"source": src, "atoms": [[a[0], *(round(c, 4) + 0.0 for c in a[1:])] for a in atoms], "bonds": bonds}

(ROOT / "structures.json").write_text(
    "{\n" + ",\n".join(f"{json.dumps(k)}: {json.dumps(v, separators=(',', ':'))}" for k, v in out.items()) + "\n}\n")
print(len(out), "structures written")
