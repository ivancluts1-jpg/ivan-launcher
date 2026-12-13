import sys, os, math, importlib
sys.path.insert(0, D)
import emplib; importlib.reload(emplib)
from emplib import *
from mathutils import Vector

def G(x, y, z):
    """game coords (Y up, +Z toward camera) -> Blender"""
    return (x, -z, y)

def lathe(name, prof, seg=48, a0=0.0, a1=2 * math.pi):
    full = abs(a1 - a0 - 2 * math.pi) < 1e-6
    n = seg if full else seg + 1
    bm = bmesh.new(); rings = []
    for (r, z) in prof:
        rings.append([bm.verts.new((r * math.cos(a0 + (a1 - a0) * j / seg), r * math.sin(a0 + (a1 - a0) * j / seg), z)) for j in range(n)])
    for i in range(len(rings) - 1):
        for j in range(seg):
            bm.faces.new((rings[i][j], rings[i][(j + 1) % n], rings[i + 1][(j + 1) % n], rings[i + 1][j]))
    return from_bm(name, bm)

made = {}
TB = Vector((-.38, 1.3, -2.05))
def TL(t): return Vector((TB.x * t, .45 + (TB.y - .45) * t, TB.z * t))
def GV(v): return Vector(G(v.x, v.y, v.z))

# ---------------- TRIMMER HEAD + GUARD (M_TRIM, origin on the ground under the head) ----------------
clear()
parts = []
# spool head: orange line spool with a black bump knob
parts.append(paint(lathe('spool', [(0.0, 0.10), (0.06, 0.10), (0.085, 0.115), (0.12, 0.14), (0.125, 0.17), (0.12, 0.20), (0.125, 0.23), (0.12, 0.26), (0.10, 0.28), (0.0, 0.28)], seg=40), '#f07a1a', var=0.06, scale=20, rough=0.5))
parts.append(paint(lathe('knob', [(0.0, 0.06), (0.03, 0.062), (0.05, 0.075), (0.058, 0.09), (0.06, 0.105), (0.0, 0.105)], seg=32), '#1b1c1f', var=0.06, scale=30, rough=0.7))
for k in range(2):
    a = math.pi * k
    parts.append(paint(cyl('eyelet', 0.016, 0.016, 0.03, loc=(0.125 * math.cos(a), 0.125 * math.sin(a), 0.185), rot=(0, math.pi / 2, a), seg=12), '#c9ced6', rough=0.3, metal=1.0))
# guard: a curved shell on the operator side (game -Z = Blender +Y)
gprof = [(0.14, 0.33), (0.30, 0.335), (0.46, 0.325), (0.56, 0.305), (0.615, 0.27), (0.625, 0.225), (0.615, 0.205)]
guard = lathe('guard', gprof, seg=44, a0=math.radians(20), a1=math.radians(160))
sol = guard.modifiers.new('s', 'SOLIDIFY'); sol.thickness = 0.018
parts.append(paint(guard, '#2b2d33', var=0.07, scale=6, rough=0.55, grime=0.3))
band = lathe('band', [(0.627, 0.232), (0.629, 0.262), (0.622, 0.282)], seg=44, a0=math.radians(20), a1=math.radians(160))
sol = band.modifiers.new('s', 'SOLIDIFY'); sol.thickness = 0.006
parts.append(paint(band, '#f2c418', var=0.05, scale=6, rough=0.45))
for k in range(5):
    a = math.radians(40 + k * 25)
    parts.append(paint(tube('rib', [(0.18 * math.cos(a), 0.18 * math.sin(a), 0.345), (0.52 * math.cos(a), 0.52 * math.sin(a), 0.322)], 0.012, seg=8), '#3a3d44', rough=0.6))
# blade on the guard edge that cuts the line
parts.append(paint(bevel(box('cutter', (0.08, 0.012, 0.03), loc=(0.62 * math.cos(math.radians(150)), 0.62 * math.sin(math.radians(150)), 0.215), rot=(0, 0, math.radians(60))), 0.003, 2), '#c9ced6', rough=0.3, metal=1.0))
fin = finalize(parts, rays=20, maxd=0.12)
made['trim'] = export('trim', fin)
render('trim', fin, views=((20, 35),))

# ---------------- SHAFT, MOTOR, GRIPS, HANDLE (M_SHAFT) ----------------
clear()
parts = []
# motor housing at the head
parts.append(paint(lathe('motor', [(0.0, 0.29), (0.11, 0.29), (0.15, 0.31), (0.165, 0.36), (0.16, 0.44), (0.14, 0.50), (0.09, 0.53), (0.0, 0.535)], seg=40), '#2f3239', var=0.08, scale=12, rough=0.55, grime=0.2))
for k in range(8):
    a = 2 * math.pi * k / 8
    parts.append(paint(bevel(box('vent', (0.012, 0.05, 0.1), loc=(0.165 * math.cos(a), 0.165 * math.sin(a), 0.40), rot=(0, 0, a)), 0.004, 2), '#17181c', rough=0.7))
parts.append(paint(lathe('mcap', [(0.0, 0.53), (0.09, 0.53), (0.095, 0.545), (0.0, 0.55)], seg=32), '#f2c418', rough=0.45))
# aluminium shaft with a yellow decal sleeve
A = GV(Vector((0, .45, 0))); B = GV(TB)
n = 30
parts.append(paint(tube('shaft', [A.lerp(B, i / (n - 1)) for i in range(n)], 0.028, seg=20), '#b9c2c9', var=0.05, scale=4, rough=0.28, metal=1.0))
parts.append(paint(tube('collar', [A.lerp(B, 0.05), A.lerp(B, 0.10)], 0.036, seg=20), '#2f3239', rough=0.55))
parts.append(paint(tube('decal', [A.lerp(B, 0.30), A.lerp(B, 0.45)], 0.0295, seg=20), '#f2c418', rough=0.4))
# rear grip: black rubber with ridges, then the yellow trigger housing
for k in range(14):
    t0 = 0.865 + k * 0.005
    parts.append(paint(tube('ridge', [GV(TL(t0)), GV(TL(t0 + 0.0035))], 0.047, seg=20), '#151515', rough=0.85))
parts.append(paint(tube('grip', [GV(TL(.86)), GV(TL(.945))], 0.044, seg=20), '#1d1d1f', var=0.06, scale=40, rough=0.9))
parts.append(paint(tube('housing', [GV(TL(.945)), GV(TL(.97)), GV(TL(1.0)), GV(TL(1.02))], [0.05, 0.056, 0.054, 0.04], seg=24), '#f2c418', var=0.05, scale=10, rough=0.45, grime=0.2))
trig = GV(TL(.93)) + Vector((0, 0, -0.05))
parts.append(paint(bevel(box('trigger', (0.02, 0.05, 0.035), loc=trig), 0.006, 2), '#d8322b', rough=0.5))
# bike style handle bar across the shaft
hc = TL(.82)
L = hc + Vector((.4, 0, -.05)); R = hc + Vector((-.4, 0, .05))
bar = [GV(L.lerp(R, i / 16)) + Vector((0, 0, 0.03 * math.sin(math.pi * i / 16))) for i in range(17)]
parts.append(paint(tube('bar', bar, 0.022, seg=16), '#e0b010', var=0.05, rough=0.4, metal=0.6))
for sx in (-1, 1):
    g0 = hc + Vector((.28 * sx, 0, -.035 * sx)); g1 = hc + Vector((.4 * sx, 0, -.05 * sx))
    parts.append(paint(tube('hgrip', [GV(g0.lerp(g1, i / 6)) for i in range(7)], [0.031, 0.034, 0.035, 0.035, 0.035, 0.034, 0.031], seg=18), '#151515', var=0.06, scale=40, rough=0.9))
parts.append(paint(tube('clamp', [GV(hc + Vector((0, -.02, 0))), GV(hc + Vector((0, .06, 0)))], 0.045, seg=20), '#2f3239', rough=0.5))
fin = finalize(parts, rays=20, maxd=0.1)
made['shaft'] = export('shaft', fin)
render('shaft', fin, views=((300, 20), (40, 25)))

# ---------------- ROBOT MOWER HELPER (white body is tinted by the game) ----------------
clear()
parts = []
body = lathe('shell', [(0.0, 0.62), (0.30, 0.62), (0.44, 0.60), (0.52, 0.55), (0.56, 0.46), (0.56, 0.32), (0.53, 0.25), (0.0, 0.25)], seg=48)
body.scale = (1.0, 1.15, 1.0)
parts.append(paint(body, '#f2f2f2', var=0.04, scale=4, rough=0.35, grime=0.25))
parts.append(paint(lathe('skirt', [(0.57, 0.33), (0.58, 0.28), (0.565, 0.22), (0.0, 0.22)], seg=48), '#2a2c31', rough=0.7))
parts[-1].scale = (1.0, 1.15, 1.0)
head = bevel(box('head', (0.62, 0.56, 0.24), loc=(0, 0.05, 0.72)), 0.08, 4)
parts.append(paint(head, '#f7f7f7', var=0.03, rough=0.35))
parts.append(paint(bevel(box('screen', (0.5, 0.04, 0.17), loc=(0, -0.235, 0.72)), 0.03, 3), '#0d1016', rough=0.2))
for sx in (-1, 1):
    parts.append(paint(sphere('eye', 0.045, loc=(0.12 * sx, -0.257, 0.73), seg=20, rings=10, scale=(1, 0.4, 1.25)), '#64f0ff', var=0.02, rough=0.1))
for (x, y) in ((-0.55, -0.4), (0.55, -0.4), (-0.55, 0.4), (0.55, 0.4)):
    parts.append(paint(lathe('tyre', [(0.0, -0.08), (0.15, -0.08), (0.19, -0.06), (0.2, 0.0), (0.19, 0.06), (0.15, 0.08), (0.0, 0.08)], seg=28), '#1d1e22', var=0.08, scale=20, rough=0.9))
    parts[-1].location = (x * 1.02, y, 0.2); parts[-1].rotation_euler = (0, math.pi / 2, 0)
    parts.append(paint(cyl('hub', 0.1, 0.1, 0.02, loc=(x * 1.02 + 0.08 * (1 if x > 0 else -1), y, 0.2), rot=(0, math.pi / 2, 0), seg=20), '#f2c418', rough=0.4))
parts.append(paint(tube('antenna', [(0.22, 0.25, 0.84), (0.22, 0.27, 1.2)], 0.018, seg=10), '#3a3d44', rough=0.5))
parts.append(paint(sphere('tipball', 0.07, loc=(0.22, 0.27, 1.25), seg=20, rings=10), '#ff4d4d', rough=0.25))
parts.append(paint(bevel(box('bumper', (0.9, 0.08, 0.1), loc=(0, -0.66, 0.3)), 0.03, 3), '#2a2c31', rough=0.7))
fin = finalize(parts, rays=20, maxd=0.25)
made['robot'] = export('robot', fin)
render('robot', fin, views=((25, 22),))

# robot cutting disc: 3 blades
clear()
parts = [paint(cyl('disc', 0.2, 0.2, 0.02, seg=32), '#b9c2c9', rough=0.3, metal=1.0)]
for k in range(3):
    a = 2 * math.pi * k / 3
    parts.append(paint(bevel(box('blade', (0.26, 0.06, 0.012), loc=(0.27 * math.cos(a), 0.27 * math.sin(a), 0.0), rot=(0, 0, a)), 0.006, 2), '#e3e7ec', rough=0.25, metal=1.0))
fin = finalize(parts, rays=12, maxd=0.05)
made['rblade'] = export('rblade', fin)
result_lawn = made
