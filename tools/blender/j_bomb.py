import sys, os, math, importlib
sys.path.insert(0, D)
import emplib; importlib.reload(emplib)
from emplib import *
from mathutils import Vector

def lathe(name, prof, seg=48):
    """profile = [(radius, z), ...] spun around Z"""
    bm = bmesh.new(); rings = []
    for (r, z) in prof:
        rings.append([bm.verts.new((r * math.cos(2 * math.pi * j / seg), r * math.sin(2 * math.pi * j / seg), z)) for j in range(seg)])
    for i in range(len(rings) - 1):
        for j in range(seg):
            bm.faces.new((rings[i][j], rings[i][(j + 1) % seg], rings[i + 1][(j + 1) % seg], rings[i + 1][j]))
    return from_bm(name, bm)

made = {}
# ---------------- BOMB (radius 0.115, timer on the front) ----------------
clear()
body = paint(sphere('body', 0.115, seg=56, rings=28), '#24252c', var=0.10, scale=30, rough=0.42, metal=0.6, ao=1.0, edge=0.0)
neck = paint(lathe('neck', [(0.0, 0.128), (0.030, 0.128), (0.036, 0.124), (0.038, 0.118), (0.038, 0.100), (0.044, 0.097), (0.048, 0.090), (0.050, 0.082), (0.040, 0.078)], seg=40), '#a9844f', var=0.12, scale=60, rough=0.35, metal=1.0, edge=0.35, edgecol='#e6c98c')
lip = paint(torus('lip', 0.0375, 0.0042, loc=(0, 0, 0.124)), '#8f6c3d', var=0.1, scale=80, rough=0.35, metal=1.0)
bolts = []
for i in range(8):
    a = 2 * math.pi * i / 8
    b = sphere('bolt%d' % i, 0.0052, loc=(0.044 * math.cos(a), 0.044 * math.sin(a), 0.093), seg=12, rings=8, scale=(1, 1, 0.6))
    bolts.append(paint(b, '#c9a66a', var=0.05, rough=0.3, metal=1.0))
straps = []
for z in (0.046, -0.046):
    R = math.sqrt(0.115 ** 2 - z ** 2) + 0.0035
    straps.append(paint(torus('strap', R, 0.0055, loc=(0, 0, z), mseg=10, seg=48), '#7f868f', var=0.12, scale=50, rough=0.4, metal=1.0, edge=0.3, edgecol='#c9ced6'))
tb = paint(bevel(box('timer', (0.112, 0.03, 0.066), loc=(0, -0.104, 0)), 0.006, 3), '#16181d', var=0.06, rough=0.5, ao=1.0)
bez = paint(bevel(box('bezel', (0.098, 0.006, 0.052), loc=(0, -0.1205, 0)), 0.002, 2), '#2c3038', var=0.05, rough=0.4)
screws = [paint(sphere('screw', 0.0055, loc=(bx, -0.121, bz), seg=12, rings=8, scale=(1, 0.55, 1)), '#b9bec6', rough=0.3, metal=1.0)
          for (bx, bz) in ((-0.05, 0.027), (0.05, 0.027), (-0.05, -0.027), (0.05, -0.027))]
wires = []
for (sx, col) in ((1, '#d8322b'), (-1, '#2f6fe0')):
    pts = []
    for k in range(14):
        t = k / 13
        a = math.radians(-90 + sx * (30 + 35 * t))
        rr = 0.118 + 0.006 * math.sin(t * math.pi)
        z = 0.02 + 0.07 * t
        R = math.sqrt(max(0.0, rr ** 2 - z ** 2))
        pts.append((R * math.cos(a), R * math.sin(a), z))
    wires.append(paint(tube('wire', pts, 0.0032, seg=10), col, var=0.08, rough=0.45))
parts = [body, neck, lip] + bolts + straps + [tb, bez] + screws + wires
fin = finalize(parts, rays=28, maxd=0.06)
made['bomb'] = export('bomb', fin)
render('bomb', fin, views=((25, 18), (140, 30)))

clear()
pts = []
P0 = Vector((0, 0, 0.128)); P1 = Vector((0.012, -0.006, 0.175)); P2 = Vector((0.034, -0.026, 0.196))
for k in range(25):
    t = k / 24
    p = (1 - t) ** 2 * P0 + 2 * (1 - t) * t * P1 + t * t * P2
    pts.append(p)
rope = paint(tube('rope', pts, [0.0068 - 0.0012 * (k / 24) for k in range(25)], seg=10, twist=0.55), '#c7a06a', var=0.18, scale=400, rough=0.8)
tip = paint(sphere('tip', 0.005, loc=tuple(P2), seg=12, rings=8), '#2a1d14', var=0.2, rough=0.9)
fin = finalize([rope, tip], rays=16, maxd=0.03)
made['fuse'] = export('fuse', fin)
render('fuse', fin, views=((25, 18),))

# ---------------- CHECKPOINT FLAG ----------------
clear()
pole = paint(cyl('pole', 0.06, 0.05, 3.2, loc=(0, 0, 1.6), seg=24), '#e9ecef', var=0.04, rough=0.3, metal=0.0)
base = paint(bevel(cyl('base', 0.26, 0.22, 0.12, loc=(0, 0, 0.06), seg=32), 0.02, 3), '#3a3f47', var=0.08, rough=0.5)
ball = paint(sphere('ball', 0.12, loc=(0, 0, 3.25), seg=24, rings=12), '#ffd23a', var=0.05, rough=0.25, metal=0.6)
bm = bmesh.new(); nx, ny = 24, 14
vs = [[bm.verts.new((0.06 + 1.0 * i / nx, 0.06 * math.sin(i / nx * 7.5) * (i / nx), 2.55 + 0.6 * j / ny - 0.05 * (i / nx) ** 2)) for j in range(ny + 1)] for i in range(nx + 1)]
for i in range(nx):
    for j in range(ny):
        bm.faces.new((vs[i][j], vs[i + 1][j], vs[i + 1][j + 1], vs[i][j + 1]))
flag = from_bm('flag', bm)
sol = flag.modifiers.new('s', 'SOLIDIFY'); sol.thickness = 0.03; sol.offset = 0
paint(flag, '#22c55e', var=0.07, scale=3, rough=0.75)
fin = finalize([pole, base, ball, flag], rays=20, maxd=0.4)
made['flag'] = export('flag', fin)
render('flag', fin, views=((20, 12),))

# ---------------- INFLATABLE PILLAR (r 0.9, 4 tall, dome top) ----------------
clear()
bands = []
cols = ['#ff8a1f', '#ffd23a', '#ffffff']
nb = 6; h = 4.0 / nb
for b in range(nb):
    z0 = b * h; prof = []
    for k in range(13):
        t = k / 12
        r = 0.86 + 0.06 * math.sin(t * math.pi)
        prof.append((r, z0 + t * h))
    o = lathe('band%d' % b, [prof[i] for i in range(0,13,2)], seg=32)
    bands.append(paint(o, cols[b % 3], var=0.05, scale=1.5, rough=0.35))
dome = []
for k in range(14):
    a = k / 13 * math.pi / 2
    dome.append((0.86 * math.cos(a) + 0.0001, 4.0 + 0.86 * math.sin(a)))
bands.append(paint(lathe('dome', dome[::2]+[dome[-1]], seg=32), '#ffd23a', var=0.05, scale=1.5, rough=0.35))
seams = [paint(torus('seam', 0.865, 0.022, loc=(0, 0, b * h), seg=40, mseg=6), '#f2f2f2' if b else '#3a3f47', var=0.04, rough=0.5) for b in range(nb + 1)]
fin = finalize(bands + seams, rays=16, maxd=0.5)
made['pillar'] = export('pillar', fin)
render('pillar', fin, views=((20, 12),))
result_bomb = made
