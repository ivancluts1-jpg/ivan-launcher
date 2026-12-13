# EMPOWER model kit for Blender: build parts, paint them, bake shading into vertex colours,
# render previews and export to the games' vertex format (x y z, nx ny nz, r g b; Y up).
import bpy, bmesh, math, json, os, random
from mathutils import Vector, Matrix, noise
from mathutils.bvhtree import BVHTree

D = os.path.join(os.path.expanduser('~'), 'Documents', 'EMPOWER Models')

def srgb2lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

def hexc(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i+2], 16) / 255 for i in (0, 2, 4))

def clear():
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for m in list(bpy.data.meshes):
        bpy.data.meshes.remove(m)
    for c in list(bpy.data.curves):
        bpy.data.curves.remove(c)
    for m in list(bpy.data.materials):
        bpy.data.materials.remove(m)

def link(o):
    bpy.context.scene.collection.objects.link(o)
    return o

def paint(o, color, var=0.07, scale=6.0, rough=0.6, metal=0.0, ao=1.0, grime=0.0, edge=0.0, edgecol=None):
    """colour settings used when the model is finalised"""
    o['emp_col'] = list(hexc(color) if isinstance(color, str) else color)
    o['emp_var'] = var; o['emp_scale'] = scale; o['emp_rough'] = rough; o['emp_metal'] = metal
    o['emp_ao'] = ao; o['emp_grime'] = grime; o['emp_edge'] = edge
    o['emp_edgecol'] = list(hexc(edgecol) if isinstance(edgecol, str) else (edgecol or (1, 1, 1)))
    return o

def from_bm(name, bm, fix=True):
    if fix:
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    return link(bpy.data.objects.new(name, me))

def bevel(o, w=0.01, seg=3, angle=40):
    m = o.modifiers.new('bev', 'BEVEL'); m.width = w; m.segments = seg
    m.limit_method = 'ANGLE'; m.angle_limit = math.radians(angle); m.harden_normals = False
    return o

def subsurf(o, lv=2):
    m = o.modifiers.new('sub', 'SUBSURF'); m.levels = lv; m.render_levels = lv
    return o

def box(name, size, loc=(0, 0, 0), rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    o = from_bm(name, bm); o.location = loc; o.rotation_euler = rot
    return o

def sphere(name, r, loc=(0, 0, 0), seg=48, rings=24, scale=(1, 1, 1)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r)
    o = from_bm(name, bm); o.location = loc; o.scale = scale
    return o

def cyl(name, r1, r2, depth, loc=(0, 0, 0), rot=(0, 0, 0), seg=32, caps=True):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=caps, cap_tris=False, segments=seg, radius1=r1, radius2=r2, depth=depth)
    o = from_bm(name, bm); o.location = loc; o.rotation_euler = rot
    return o

def torus(name, R, r, loc=(0, 0, 0), rot=(0, 0, 0), seg=40, mseg=14):
    bm = bmesh.new()
    verts = []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        ring = []
        for j in range(mseg):
            b = 2 * math.pi * j / mseg
            ring.append(bm.verts.new(((R + r * math.cos(b)) * math.cos(a), (R + r * math.cos(b)) * math.sin(a), r * math.sin(b))))
        verts.append(ring)
    for i in range(seg):
        for j in range(mseg):
            a, b = verts[i][j], verts[(i + 1) % seg][j]
            c, d = verts[(i + 1) % seg][(j + 1) % mseg], verts[i][(j + 1) % mseg]
            bm.faces.new((a, b, c, d))
    o = from_bm(name, bm); o.location = loc; o.rotation_euler = rot
    return o

def tube(name, pts, r, seg=12, caps=True, twist=0.0):
    """a round tube along a list of points (rope, cable, pipe). r can be a number or a list"""
    bm = bmesh.new()
    pts = [Vector(p) for p in pts]
    rings = []
    prev_n = None
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        if prev_n is None:
            up = Vector((0, 0, 1)) if abs(t.z) < 0.9 else Vector((1, 0, 0))
            n = t.cross(up).normalized()
        else:
            n = (prev_n - t * prev_n.dot(t)).normalized()
        prev_n = n
        b = t.cross(n)
        rr = r[i] if isinstance(r, (list, tuple)) else r
        ring = []
        for j in range(seg):
            a = 2 * math.pi * j / seg + twist * i
            ring.append(bm.verts.new(p + (n * math.cos(a) + b * math.sin(a)) * rr))
        rings.append(ring)
    for i in range(len(rings) - 1):
        for j in range(seg):
            bm.faces.new((rings[i][j], rings[i + 1][j], rings[i + 1][(j + 1) % seg], rings[i][(j + 1) % seg]))
    if caps:
        bm.faces.new(list(reversed(rings[0])))
        bm.faces.new(rings[-1])
    return from_bm(name, bm)

def finalize(objs, rays=24, maxd=0.15, seed=1, colfn=None):
    """bake modifiers, smooth normals with sharp edges, AO + colour variation into a 'Col' colour attribute"""
    random.seed(seed)
    dg = bpy.context.evaluated_depsgraph_get()
    out = []
    for o in objs:
        oe = o.evaluated_get(dg)
        me = bpy.data.meshes.new_from_object(oe)
        me.transform(o.matrix_world)
        n = bpy.data.objects.new(o.name + '_f', me)
        for k in o.keys():
            n[k] = o[k]
        link(n)
        bm = bmesh.new(); bm.from_mesh(me)
        for f in bm.faces: f.smooth = True
        for e in bm.edges:
            if len(e.link_faces) == 2:
                e.smooth = e.calc_face_angle(0) < math.radians(o.get('emp_sharp', 38))
        bm.to_mesh(me); bm.free()
        out.append(n)
    for o in objs:
        bpy.data.objects.remove(o, do_unlink=True)
    # one BVH for the whole model so parts shade each other
    V = []; P = []
    for o in out:
        base = len(V)
        V += [v.co.copy() for v in o.data.vertices]
        P += [[base + i for i in p.vertices] for p in o.data.polygons]
    tree = BVHTree.FromPolygons(V, P)
    dirs = []
    for i in range(rays):
        u = (i + 0.5) / rays; a = i * 2.39996
        r = math.sqrt(u); dirs.append((r * math.cos(a), r * math.sin(a), math.sqrt(1 - u)))
    for o in out:
        me = o.data
        if 'Col' in me.color_attributes:
            me.color_attributes.remove(me.color_attributes['Col'])
        ca = me.color_attributes.new('Col', 'BYTE_COLOR', 'CORNER')
        cn = me.corner_normals
        base = Vector(o['emp_col']); var = o['emp_var']; sc = o['emp_scale']; aok = o['emp_ao']
        grime = o['emp_grime']; edge = o['emp_edge']; ec = Vector(o['emp_edgecol'])
        cache = {}
        fc = me.attributes.get('fcol')
        fcd = [Vector(x.color[:3]) for x in fc.data] if (fc and fc.domain == 'FACE') else None
        l2f = [0] * len(me.loops)
        for poly in me.polygons:
            for li in poly.loop_indices: l2f[li] = poly.index
        for li, loop in enumerate(me.loops):
            p = me.vertices[loop.vertex_index].co
            nv = Vector(cn[li].vector)
            key = (round(p.x, 4), round(p.y, 4), round(p.z, 4), round(nv.x, 2), round(nv.y, 2), round(nv.z, 2))
            if key not in cache:
                t = nv.orthogonal().normalized(); b = nv.cross(t)
                hit = 0.0
                org = p + nv * 0.0015
                for (x, y, z) in dirs:
                    d = t * x + b * y + nv * z
                    loc, _, _, dist = tree.ray_cast(org, d, maxd)
                    if loc is not None:
                        hit += 1.0 - (dist / maxd) ** 0.7
                ao = 1.0 - hit / rays
                # convexity: how much the neighbours bend away (for edge wear)
                cache[key] = ao
            ao = cache[key]
            nz = noise.noise(p * sc); nz2 = noise.noise(p * sc * 4.7 + Vector((3, 1, 7)))
            b0 = base if fcd is None else Vector([base[i] * fcd[l2f[li]][i] for i in range(3)])
            if colfn is not None:
                cm = colfn(o, p, nv)
                if cm is not None: b0 = Vector([b0[i] * cm[i] for i in range(3)])
            c = b0 * (1.0 + var * (0.75 * nz + 0.35 * nz2))
            c = c * (1.0 - aok * 0.62 * (1.0 - ao) ** 1.2)
            if grime > 0:
                g = max(0.0, 0.5 - nv.z * 0.5) * grime * (0.6 + 0.4 * nz)
                c = c.lerp(c * 0.55, min(1.0, g))
            if edge > 0:
                w = max(0.0, noise.noise(p * sc * 9) - (1 - edge))
                c = c.lerp(ec, min(1.0, w * 2.5))
            c = Vector([min(0.97, max(0.02, x)) for x in c])
            ca.data[li].color_srgb = (c.x, c.y, c.z, 1.0)
        # material that shows the baked colours (for the preview renders)
        mt = bpy.data.materials.new(o.name + '_m'); mt.use_nodes = True
        nt = mt.node_tree; bsdf = nt.nodes.get('Principled BSDF')
        at = nt.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'Col'
        nt.links.new(at.outputs['Color'], bsdf.inputs['Base Color'])
        bsdf.inputs['Roughness'].default_value = o['emp_rough']
        bsdf.inputs['Metallic'].default_value = min(0.25, o['emp_metal'])
        me.materials.clear(); me.materials.append(mt)
    return out

def export(name, objs):
    """game layout: x y z nx ny nz r g b with Y up (Blender Z up, Blender -Y = game +Z)"""
    arr = []
    for o in objs:
        me = o.data
        me.calc_loop_triangles()
        cn = me.corner_normals
        col = me.color_attributes['Col'].data
        for tri in me.loop_triangles:
            for li in tri.loops:
                v = me.vertices[me.loops[li].vertex_index].co
                n = cn[li].vector
                c = col[li].color_srgb
                arr += [round(v.x, 5), round(v.z, 5), round(-v.y, 5), round(n.x, 4), round(n.z, 4), round(-n.y, 4),
                        round(c[0], 4), round(c[1], 4), round(c[2], 4)]
    os.makedirs(os.path.join(D, 'out'), exist_ok=True)
    with open(os.path.join(D, 'out', name + '.json'), 'w') as f:
        json.dump({'name': name, 'v': arr}, f, separators=(',', ':'))
    return len(arr) // 27

def render(name, objs, views=((35, 25), (215, 20)), res=900, bg='#20232b', dist=2.6, engine='CYCLES', samples=48):
    sc = bpy.context.scene
    for o in list(sc.objects):
        if o.type in ('CAMERA', 'LIGHT'):
            bpy.data.objects.remove(o, do_unlink=True)
    for o in sc.objects:
        o.hide_render = o not in objs
    mn = Vector((1e9,) * 3); mx = Vector((-1e9,) * 3)
    for o in objs:
        for v in o.data.vertices:
            w = o.matrix_world @ v.co
            mn = Vector(map(min, mn, w)); mx = Vector(map(max, mx, w))
    ctr = (mn + mx) / 2; rad = max((mx - mn).length / 2, 1e-3)
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); link(cam); sc.camera = cam
    cam.data.lens = 50
    key = bpy.data.objects.new('key', bpy.data.lights.new('key', 'AREA')); link(key)
    key.data.energy = 90 * rad * rad * 4; key.data.size = rad * 3
    fill = bpy.data.objects.new('fill', bpy.data.lights.new('fill', 'AREA')); link(fill)
    fill.data.energy = 35 * rad * rad * 4; fill.data.size = rad * 4
    rim = bpy.data.objects.new('rim', bpy.data.lights.new('rim', 'AREA')); link(rim)
    rim.data.energy = 70 * rad * rad * 4; rim.data.size = rad * 2
    w = sc.world or bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bgc = [srgb2lin(x) for x in hexc(bg)]
    w.node_tree.nodes['Background'].inputs[0].default_value = (*bgc, 1)
    w.node_tree.nodes['Background'].inputs[1].default_value = 0.35
    sc.render.engine = engine
    if engine == 'CYCLES':
        sc.cycles.samples = samples; sc.cycles.use_denoising = True
        try: sc.cycles.device = 'GPU'
        except Exception: pass
    sc.render.resolution_x = res; sc.render.resolution_y = res; sc.render.film_transparent = False
    sc.view_settings.view_transform = 'Standard'
    files = []
    for k, (az, el) in enumerate(views):
        a = math.radians(az); e = math.radians(el)
        d = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
        cam.location = ctr + d * rad * dist
        cam.rotation_euler = (ctr - cam.location).to_track_quat('-Z', 'Y').to_euler()
        def place(L, az2, el2, dd):
            a2 = math.radians(az + az2); e2 = math.radians(el2)
            L.location = ctr + Vector((math.sin(a2) * math.cos(e2), -math.cos(a2) * math.cos(e2), math.sin(e2))) * rad * dd
            L.rotation_euler = (ctr - L.location).to_track_quat('-Z', 'Y').to_euler()
        place(key, -40, 45, 4); place(fill, 60, 15, 5); place(rim, 170, 35, 4)
        fp = os.path.join(D, 'renders', '%s_%d.png' % (name, k))
        os.makedirs(os.path.dirname(fp), exist_ok=True)
        sc.render.filepath = fp
        bpy.ops.render.render(write_still=True)
        files.append(fp)
    return files

def face_colors(o, fn):
    """fn(face) -> (r,g,b) multiplier, stored per face"""
    me = o.data
    at = me.attributes.new('fcol', 'FLOAT_COLOR', 'FACE')
    for p in me.polygons:
        c = fn(p); at.data[p.index].color = (c[0], c[1], c[2], 1.0)
    return o
