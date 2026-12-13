import sys, os, math, importlib, random
sys.path.insert(0, D)
import emplib; importlib.reload(emplib)
from emplib import *
from mathutils import Vector, noise

made = {}
random.seed(7)

def rock_slab(name, w, d, h, chip=0.05, cuts=6, flat_top=True, seed=0):
    """a stone slab: top face at z=0, chipped noisy sides"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=cuts, use_grid_fill=True)
    off = Vector((seed * 3.1, seed * 1.7, seed * 2.3))
    for v in bm.verts:
        p = Vector((v.co.x * w, v.co.y * d, v.co.z * h - h / 2))
        n = noise.noise(p * 2.2 + off) * 0.7 + noise.noise(p * 6.0 + off) * 0.3
        side = Vector((v.co.x, v.co.y, 0))
        if side.length > 0.01:
            p += side.normalized() * n * chip
        if v.co.z < 0.49 or not flat_top:
            p.z += n * chip * 0.6
        if v.co.z > 0.49 and flat_top:
            p.z = 0.0
        v.co = p
    return from_bm(name, bm)

# ---------------- WOOD PLATFORM (typical 2.4 x 2.0, top at 0) ----------------
W0, D0 = 2.4, 2.0
clear(); parts = []
n = 4; tones = ['#b87a43', '#9c6436', '#c98b52', '#a86e3c']
for j in range(n):
    y = -D0 / 2 + (j + 0.5) * D0 / n
    pl = bevel(box('plank', (W0 + random.uniform(-0.04, 0.04), D0 / n - 0.05, 0.2), loc=(random.uniform(-0.02, 0.02), y, -0.1 - random.uniform(0, 0.01))), 0.03, 2)
    paint(pl, tones[j], var=0.16, scale=3.0, rough=0.8, grime=0.25, edge=0.25, edgecol='#d9a46b')
    parts.append(pl)
    for sx in (-1, 1):
        parts.append(paint(cyl('nail', 0.018, 0.016, 0.01, loc=(sx * (W0 / 2 - 0.25), y, 0.0), seg=10), '#5b5b60', rough=0.4, metal=1.0))
for sx in (-1, 1):
    parts.append(paint(bevel(box('strap', (0.16, D0 * 0.96, 0.18), loc=(sx * (W0 / 2 - 0.25), 0, -0.3)), 0.02, 2), '#3a3340', var=0.12, scale=8, rough=0.5, metal=0.8, edge=0.25, edgecol='#8a7f86'))
fin = finalize(parts, rays=14, maxd=0.25)
made['p_wood'] = export('p_wood', fin)
render('p_wood', fin, views=((25, 30),))

# ---------------- STONE PLATFORM (2.3 x 2.2, 0.45 thick) ----------------
clear(); parts = []
s = rock_slab('slab', 2.3, 2.2, 0.45, chip=0.1, seed=1)
face_colors(s, lambda f: (0.78, 0.92, 0.55) if (f.normal.z > 0.6 and noise.noise(f.center * 1.8) > 0.25) else (1, 1, 1))
parts.append(paint(bevel(s, 0.03, 2, 50), '#a39585', var=0.18, scale=2.5, rough=0.85, grime=0.35))
u = rock_slab('under', 1.85, 1.75, 0.2, chip=0.05, seed=2); u.location.z = -0.45
parts.append(paint(u, '#8c7f72', var=0.18, scale=2.5, rough=0.9, grime=0.4))
fin = finalize(parts, rays=14, maxd=0.35)
made['p_stone'] = export('p_stone', fin)
render('p_stone', fin, views=((25, 30),))

# ---------------- ICE PLATFORM (2.3 x 2.0, 0.45 thick) ----------------
clear(); parts = []
bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=2, use_grid_fill=True)
for v in bm.verts:
    p = Vector((v.co.x * 2.3, v.co.y * 2.0, v.co.z * 0.45 - 0.225))
    if v.co.z > 0.49: p.z = 0.0
    else:
        p.x += random.uniform(-0.06, 0.06); p.y += random.uniform(-0.06, 0.06); p.z += random.uniform(-0.05, 0.02)
    v.co = p
ice = from_bm('ice', bm)
face_colors(ice, lambda f: (1.04, 1.04, 1.04) if f.normal.z > 0.6 else (0.86 + 0.1 * random.random(), 0.93, 1.0))
parts.append(paint(ice, '#bfeaff', var=0.08, scale=2, rough=0.1, ao=0.6))
for k in range(5):
    x = random.uniform(-0.9, 0.9); y = random.uniform(-0.8, 0.8)
    c = cyl('icicle', 0.07, 0.0, random.uniform(0.25, 0.45), loc=(x, y, -0.5), rot=(math.pi, 0, 0), seg=6)
    parts.append(paint(c, '#d9f4ff', var=0.05, rough=0.1, ao=0.5))
fin = finalize(parts, rays=12, maxd=0.3)
made['p_ice'] = export('p_ice', fin)
render('p_ice', fin, views=((25, 30),))

# ---------------- CHECKPOINT PLATFORM (5.4 x 3.7, 0.7 thick, gold inlay) ----------------
clear(); parts = []
s = rock_slab('cp', 5.4, 3.7, 0.7, chip=0.12, cuts=8, seed=3)
parts.append(paint(bevel(s, 0.04, 2, 50), '#a39585', var=0.16, scale=2, rough=0.85, grime=0.35))
top = bevel(box('cptop', (4.9, 3.3, 0.06), loc=(0, 0, 0.0)), 0.02, 2)
parts.append(paint(top, '#d9cfc2', var=0.08, scale=3, rough=0.7))
for (sx, sy, lx, ly) in ((0, 1, 4.6, 0.07), (0, -1, 4.6, 0.07), (1, 0, 0.07, 3.0), (-1, 0, 0.07, 3.0)):
    parts.append(paint(box('inlay', (lx, ly, 0.02), loc=(sx * 2.3, sy * 1.5, 0.035)), '#f5c542', var=0.05, rough=0.3, metal=1.0))
fin = finalize(parts, rays=14, maxd=0.5)
made['p_cp'] = export('p_cp', fin)
render('p_cp', fin, views=((25, 35),))

# ---------------- TOP PLATFORM (gold, 6 x 5.6, 0.7) ----------------
clear(); parts = []
g = bevel(box('gold', (6.0, 5.6, 0.7), loc=(0, 0, -0.35)), 0.2, 4)
parts.append(paint(g, '#f5c542', var=0.08, scale=2, rough=0.3, metal=1.0, edge=0.2, edgecol='#fff0b0'))
for k in range(12):
    a = 2 * math.pi * k / 12
    parts.append(paint(sphere('stud', 0.12, loc=(2.6 * math.cos(a), 2.4 * math.sin(a), 0.0), seg=16, rings=8, scale=(1, 1, 0.5)), '#fff0b0', rough=0.25, metal=1.0))
fin = finalize(parts, rays=12, maxd=0.5)
made['p_top'] = export('p_top', fin)
render('p_top', fin, views=((25, 35),))

# ---------------- TOWER PIECE (radius 3.4, 6 m tall, stone bricks) ----------------
RSP = 3.4; SEG_H = 6.0
clear(); parts = []
core = cyl('core', RSP - 0.03, RSP - 0.03, SEG_H, loc=(0, 0, SEG_H / 2), seg=48, caps=False)
parts.append(paint(core, '#6f655b', var=0.1, scale=2, rough=0.95, ao=1.2))
bm = bmesh.new(); fcols = []
rows = 16; per = 30; gap = 0.012; gz = 0.012
for r in range(rows):
    z0 = r * SEG_H / rows; z1 = z0 + SEG_H / rows
    off = (0.5 if r % 2 else 0.0) * 2 * math.pi / per
    for b in range(per):
        a0 = off + 2 * math.pi * b / per + gap / RSP; a1 = off + 2 * math.pi * (b + 1) / per - gap / RSP
        ro = RSP + 0.03 + random.uniform(-0.01, 0.015); ri = RSP - 0.03
        sub = 2; outer = []; inner = []
        for s_ in range(sub + 1):
            a = a0 + (a1 - a0) * s_ / sub
            outer.append((bm.verts.new((ro * math.cos(a), ro * math.sin(a), z0 + gz)), bm.verts.new((ro * math.cos(a), ro * math.sin(a), z1 - gz))))
            inner.append((bm.verts.new((ri * math.cos(a), ri * math.sin(a), z0 + gz)), bm.verts.new((ri * math.cos(a), ri * math.sin(a), z1 - gz))))
        tone = random.uniform(0.82, 1.12); moss = (r < 3 and random.random() < 0.35)
        col = (0.72 * tone, 0.88 * tone, 0.52 * tone) if moss else (tone, tone * random.uniform(0.97, 1.0), tone * random.uniform(0.93, 1.0))
        for s_ in range(sub):
            for f in ((outer[s_][0], outer[s_ + 1][0], outer[s_ + 1][1], outer[s_][1]),
                      (outer[s_][1], outer[s_ + 1][1], inner[s_ + 1][1], inner[s_][1]),
                      (inner[s_][0], inner[s_ + 1][0], outer[s_ + 1][0], outer[s_][0])):
                bm.faces.new(f); fcols.append(col)
        bm.faces.new((inner[0][0], outer[0][0], outer[0][1], inner[0][1])); fcols.append(col)
        bm.faces.new((inner[-1][1], outer[-1][1], outer[-1][0], inner[-1][0])); fcols.append(col)
bricks = from_bm('bricks', bm, fix=False)
at = bricks.data.attributes.new('fcol', 'FLOAT_COLOR', 'FACE')
for i, c in enumerate(fcols): at.data[i].color = (c[0], c[1], c[2], 1)
bricks['emp_sharp'] = 50
parts.append(paint(bricks, '#a39585', var=0.12, scale=1.5, rough=0.9, grime=0.3, edge=0.2, edgecol='#c8bcae'))
ring = cyl('ledge', RSP + 0.16, RSP + 0.16, 0.36, loc=(0, 0, 0.0), seg=48)
parts.append(paint(bevel(ring, 0.04, 2), '#8c7f72', var=0.12, scale=2, rough=0.9))
fin = finalize(parts, rays=10, maxd=0.4)
made['spire'] = export('spire', fin)
render('spire', fin, views=((25, 15),), dist=2.2)

# ---------------- FLOATING ROCK (unit size, moss on top) ----------------
clear()
bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1.0)
for v in bm.verts:
    u = v.co.normalized()
    k = 0.82 + 0.28 * noise.noise(u * 1.6) + 0.1 * noise.noise(u * 5.0)
    p = Vector((u.x * k * 1.3, u.y * k * 1.3, u.z * k * (0.6 if u.z > 0 else 1.6)))
    v.co = p
rk = from_bm('rock', bm)
face_colors(rk, lambda f: (0.66, 0.86, 0.48) if f.normal.z > 0.55 else (1, 1, 1))
fin = finalize([paint(rk, '#8c7f72', var=0.2, scale=1.5, rough=0.9, grime=0.35)], rays=12, maxd=0.8)
made['rock'] = export('rock', fin)
render('rock', fin, views=((25, 20),))
result_sky = made
