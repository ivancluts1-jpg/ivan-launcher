# EMPOWER arms and hands: one fused skin per arm (voxel remesh of anatomy parts), posed exactly like the games ask.
import sys, os, math, json, importlib
sys.path.insert(0, D)
import emplib; importlib.reload(emplib)
from emplib import *
from mathutils import Vector

POSES = json.load(open(os.path.join(D, 'armposes.json')))
ONLY = globals().get('ONLY')

def V3(p): return Vector((p[0], -p[2], p[1]))
def keys(K, t):
    if t <= K[0][0]: return K[0][1]
    for i in range(1, len(K)):
        if t <= K[i][0]:
            k = (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); k = k * k * (3 - 2 * k)
            return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * k
    return K[-1][1]
def perp(v, ax): return v - ax * v.dot(ax)
def mixc(a, b, t): return [a[i] + (b[i] - a[i]) * t for i in range(3)]
def catmull(P, n):
    P = [P[0] + (P[0] - P[1])] + P + [P[-1] + (P[-1] - P[-2])]
    out = []
    for i in range(1, len(P) - 2):
        for k in range(n):
            t = k / n; t2 = t * t; t3 = t2 * t
            p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    out.append(P[-2]); return out

def loft(bm, pts, rad, side, seg=24, samples=24, cap=0.7):
    """elliptic tube with round caps added to bmesh bm. rad(t)->(rx,ry), side(t)->Vector"""
    C = catmull([Vector(p) for p in pts], max(2, samples // max(1, len(pts) - 1)))
    n = len(C); rings = []
    def ring(c, tg, t, scale=1.0):
        sd = perp(side(t), tg).normalized(); ot = tg.cross(sd)
        rx, ry = rad(t)
        return [bm.verts.new(c + (sd * math.cos(2 * math.pi * j / seg) * rx + ot * math.sin(2 * math.pi * j / seg) * ry) * scale) for j in range(seg)]
    tans = [(C[min(i + 1, n - 1)] - C[max(i - 1, 0)]).normalized() for i in range(n)]
    caps0 = []; r0 = sum(rad(0.0)) / 2
    for k in range(4, 0, -1):
        a = math.pi / 2 * k / 5
        caps0.append(ring(C[0] - tans[0] * r0 * cap * math.sin(a), tans[0], 0.0, math.cos(a)))
    body = [ring(C[i], tans[i], i / (n - 1)) for i in range(n)]
    caps1 = []; r1 = sum(rad(1.0)) / 2
    for k in range(1, 5):
        a = math.pi / 2 * k / 5
        caps1.append(ring(C[-1] + tans[-1] * r1 * cap * math.sin(a), tans[-1], 1.0, math.cos(a)))
    rings = caps0 + body + caps1
    for i in range(len(rings) - 1):
        for j in range(seg):
            bm.faces.new((rings[i][j], rings[i][(j + 1) % seg], rings[i + 1][(j + 1) % seg], rings[i + 1][j]))
    bm.faces.new(list(reversed(rings[0]))); bm.faces.new(rings[-1])

def blob(bm, p0, p1, side, rx, ry):
    loft(bm, [p0, p1], lambda t: (rx * max(0.15, math.sqrt(max(0.0001, math.sin(math.pi * (0.08 + t * 0.84))))), ry * max(0.15, math.sqrt(max(0.0001, math.sin(math.pi * (0.08 + t * 0.84)))))), lambda t: side, seg=16, samples=8, cap=0.6)

SKIN = [0.89, 0.67, 0.54]; NAIL = (0.95, 0.80, 0.74)
def tones(skin):
    return {'skin': skin, 'pink': mixc(skin, [0.93, 0.52, 0.47], 0.32), 'shade': mixc(skin, [0.62, 0.40, 0.32], 0.35),
            'palm': mixc(skin, [1, 0.86, 0.78], 0.35)}

def akey(W): return 'arm_' + '_'.join(str(int(math.floor(x * 1000 + 0.5))).replace('-', 'm') for x in W)

def build_arm(o, name):
    tn = tones(o.get('skin') or SKIN)
    h = o['hand']; E = V3(o['E']); W = V3(h['W'])
    f = V3(h['f']).normalized(); b = perp(V3(h['b']), f).normalized(); s = b.cross(f).normalized()
    if s.dot(V3(h['s'])) < 0: s = -s
    dF = (W - E).normalized()
    fingers = [[V3(p) for p in fp] for fp in h['fingers']]; thumb = [V3(p) for p in h['thumb']]
    bm = bmesh.new()
    # forearm: thick near the elbow, flat and thin at the wrist
    sE = (s * 0.55 + b * 0.85).normalized()
    sm = lambda t: t * t * (3 - 2 * t)
    loft(bm, [E - dF * 0.03, E.lerp(W, 0.35) + b * 0.004, E.lerp(W, 0.75) + b * 0.002, W + f * 0.006],
         lambda t: (keys([[0, 0.037], [0.22, 0.0415], [0.55, 0.0345], [0.85, 0.0275], [1, 0.0255]], t), keys([[0, 0.035], [0.22, 0.038], [0.55, 0.031], [0.85, 0.0215], [1, 0.0172]], t)),
         lambda t: (sE * (1 - sm(t)) + s * sm(t)).normalized(), seg=28, samples=30)
    ub = W - f * 0.016 - s * 0.021 + b * 0.007
    blob(bm, ub - dF * 0.008, ub + dF * 0.007, s, 0.0085, 0.007)
    S = None
    if o.get('S'):
        S = V3(o['S']); dU = (E - S).normalized()
        loft(bm, [S - dU * 0.06, S.lerp(E, 0.45), E + dU * 0.02],
             lambda t: (keys([[0, 0.047], [0.45, 0.049], [0.85, 0.04], [1, 0.037]], t), keys([[0, 0.045], [0.45, 0.047], [0.85, 0.038], [1, 0.036]], t)),
             lambda t: perp(b, dU).normalized(), seg=26, samples=20)
        blob(bm, E - dU * 0.01, E + dU * 0.02, perp(b, dU).normalized(), 0.02, 0.02)
    # palm
    K = [fp[0] for fp in fingers]; Km = (K[0] + K[1] + K[2] + K[3]) / 4
    pe = Km - f * 0.004; pm = W.lerp(pe, 0.5) - b * 0.002 + s * 0.003
    loft(bm, [W, pm, pe], lambda t: (keys([[0, 0.027], [0.45, 0.037], [0.85, 0.042], [1, 0.04]], t), keys([[0, 0.015], [0.5, 0.0145], [1, 0.0115]], t)), lambda t: s, seg=26, samples=16, cap=0.55)
    blob(bm, W + f * 0.006 + s * 0.016 - b * 0.009, W + f * 0.052 + s * 0.024 - b * 0.006, s, 0.017, 0.0135)   # thumb muscle
    blob(bm, W + f * 0.012 - s * 0.022 - b * 0.007, W + f * 0.06 - s * 0.026 - b * 0.006, s, 0.012, 0.009)     # pinky pad
    nails = []
    def finger(pts, r0, thumb_=False):
        segL = [(pts[i] - pts[i - 1]).length for i in range(1, len(pts))]; tot = sum(segL)
        jt = []; acc = 0
        for l in segL: acc += l; jt.append(acc / tot)
        d0 = (pts[1] - pts[0]).normalized(); dl = (pts[-1] - pts[-2]).normalized()
        ax = d0.cross(dl)
        ax = b.cross(d0).normalized() if ax.length < 0.05 else ax.normalized()
        def rad(t):
            r = r0 * (1 - 0.26 * t)
            for j in jt[:-1]: r += r0 * 0.07 * math.exp(-((t - j) * 14) ** 2)
            return (r * 1.06, r * 0.9)
        loft(bm, [pts[0] - d0 * r0 * 0.6] + pts, rad, lambda t: ax, seg=16, samples=len(pts) * 8, cap=0.85)
        tip = pts[-1]; prev = pts[-2]; dn = (tip - prev).normalized(); nb = dn.cross(ax).normalized()
        rt = r0 * 0.74
        c0 = tip - dn * rt * 1.9 + nb * rt * 0.78; c1 = tip + dn * rt * 0.15 + nb * rt * 0.62
        nails.append(((c0 + c1) / 2, dn, ax, nb, (c1 - c0).length / 2 + 0.0008, rt * 0.82, rt * 0.3))
    R0 = [0.0087, 0.0091, 0.0086, 0.0075]
    for i, fp in enumerate(fingers): finger(fp, R0[i])
    finger(thumb, 0.0112, True)
    skin = from_bm(name + '_skin', bm, fix=False)
    rm = skin.modifiers.new('rm', 'REMESH'); rm.mode = 'VOXEL'; rm.voxel_size = 0.0011; rm.adaptivity = 0.0
    sm_ = skin.modifiers.new('sm', 'CORRECTIVE_SMOOTH'); sm_.iterations = 6; sm_.factor = 0.5
    dg = bpy.context.evaluated_depsgraph_get(); npoly = len(skin.evaluated_get(dg).data.polygons)
    dc = skin.modifiers.new('dc', 'DECIMATE'); dc.ratio = min(1.0, 9000.0 / max(1, npoly))
    paint(skin, tuple(tn['skin']), var=0.035, scale=60, rough=0.55, ao=1.0)
    parts = [skin]
    for (c, dn, ax, nb, L, wx, wy) in nails:
        nl = sphere('nail', 1.0, seg=14, rings=8)
        M = Matrix(((dn.x * L, ax.x * wx, nb.x * wy, c.x), (dn.y * L, ax.y * wx, nb.y * wy, c.y), (dn.z * L, ax.z * wx, nb.z * wy, c.z), (0, 0, 0, 1)))
        nl.matrix_world = M
        parts.append(paint(nl, NAIL, var=0.03, rough=0.25, ao=0.5))
    if S is not None and o.get('sleeve'):
        sv = o['sleeve']; to = sv.get('to', 0.5); dU = (E - S).normalized()
        P0 = S - dU * 0.09; P1 = S.lerp(E, to)
        side = perp(b, dU).normalized()
        A_ = P0; B_ = P0.lerp(P1, 0.9)
        def srad(t):
            w = 0.054 + 0.003 * math.sin(t * 9); return (w, w * 0.97)
        bms = bmesh.new(); loft(bms, [A_, A_.lerp(B_, 0.5), B_], srad, lambda t: side, seg=28, samples=16, cap=0.3)
        parts.append(paint(from_bm('sleeve', bms, fix=False), tuple(sv['color']), var=0.08, scale=25, rough=0.85, ao=1.0))
        bmh = bmesh.new(); loft(bmh, [B_ - dU * 0.004, P1], lambda t: (0.0565, 0.0555), lambda t: side, seg=28, samples=4, cap=0.3)
        parts.append(paint(from_bm('hem', bmh, fix=False), tuple(sv.get('color2') or sv['color']), var=0.06, scale=25, rough=0.85))
    joints = [p for fp in fingers for p in fp[:3]] + thumb[:3]
    tips = [fp[-1] for fp in fingers] + [thumb[-1]]
    base = Vector(tn['skin'])
    def colfn(ob, p, n):
        if not ob.name.startswith(name + '_skin'): return None
        c = list(tn['skin'])
        along = (p - W).dot(f)
        if along > -0.03:
            sn = n.dot(b)
            if sn < 0: c = mixc(c, tn['palm'], min(1.0, -sn * 0.45))
            for j in joints:
                d = (p - j).length
                if d < 0.013 and sn > 0: c = mixc(c, tn['pink'], 0.22 * (1 - d / 0.013) * sn)
            for tp in tips:
                d = (p - tp).length
                if d < 0.016: c = mixc(c, tn['pink'], 0.35 * (1 - d / 0.016))
        if (p - E).length < 0.035: c = mixc(c, tn['shade'], 0.25 * (1 - (p - E).length / 0.035))
        return [c[i] / base[i] for i in range(3)]
    fin = finalize(parts, rays=14, maxd=0.03, colfn=colfn)
    return fin

made = {}
for game, L in POSES.items():
    if ONLY and game not in ONLY: continue
    for i, o in enumerate(L):
        clear()
        k = akey(o['W'])
        fin = build_arm(o, k)
        made[k] = export(k, fin)
        if i < 2:
            render(game + '_arm%d' % i, fin, views=((200 if i == 0 else 160, 25),), dist=2.4, samples=32)
result = made
