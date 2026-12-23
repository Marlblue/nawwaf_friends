# Sumber gambar public/musim/: gerbang berkubah untuk tampilan Ramadhan dan Lebaran, dimodelkan
# lewat kode supaya bisa dirender ulang tanpa berkas .blend. Lengkungnya meniru jendela kubah di
# hang tag dan kartu ucapan Gift Set, ukirannya bintang delapan dari dinding private room.
#
# Perlu Blender 5.x.
#   blender -b --factory-startup -P scripts/gerbang-render.py -- <objek> <suasana> <keluar.png> <px> <sampel>
# <objek>:   gerbang-lebar, gerbang-sempit, daun-lebar, daun-sempit, pelataran
# <suasana>: pagi (Lebaran) atau magrib (Ramadhan)
# <px>:      tinggi gambar; lebarnya mengikuti bidang pandang tiap objek
#
# Satuan: tinggi bidang pandang gerbang selalu 8, lantai di z=0. Angka ini dipakai juga oleh
# .gerbang di app/globals.css untuk menaruh isi tepat di dalam lengkungnya.
import bpy, sys, math, random
from mathutils import Vector
objek, suasana, keluar, px, sampel = sys.argv[sys.argv.index('--') + 1:][:5]
px, sampel = int(px), int(sampel)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
magrib = suasana == 'magrib'
sempit = objek.endswith('sempit')
A = 1.95 if sempit else 3.3        # setengah lebar bukaan
J = 4.75 if sempit else 3.35       # tinggi tiang sebelum lengkung
PINGGIR = .5 if sempit else 1.05   # lebar bingkai berukir di kiri kanan bukaan
KEP = .94                          # tinggi lengkung per setengah lebar

def bahan(nama, warna, kasar=.5, logam=0., lapis=0., benjol=0., skala=6., belang=0.):
    m = bpy.data.materials.new(nama); m.use_nodes = True; t = m.node_tree
    b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*warna, 1); b.inputs['Roughness'].default_value = kasar
    b.inputs['Metallic'].default_value = logam; b.inputs['Coat Weight'].default_value = lapis
    b.inputs['Coat Roughness'].default_value = .18
    if benjol or belang:
        k = t.nodes.new('ShaderNodeTexCoord'); n = t.nodes.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value = skala; n.inputs['Detail'].default_value = 9; n.inputs['Roughness'].default_value = .62
        t.links.new(k.outputs['Object'], n.inputs['Vector'])
        bp = t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = benjol; bp.inputs['Distance'].default_value = .05
        t.links.new(n.outputs[0], bp.inputs['Height']); t.links.new(bp.outputs[0], b.inputs['Normal'])
        if belang:
            n2 = t.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = .55; n2.inputs['Detail'].default_value = 6
            t.links.new(k.outputs['Object'], n2.inputs['Vector'])
            r = t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .72
            r.color_ramp.elements[0].color = (*[c * (1 - belang) for c in warna], 1); r.color_ramp.elements[1].color = (*[min(1, c * (1 + belang * .5)) for c in warna], 1)
            t.links.new(n2.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], b.inputs['Base Color'])
    return m

DINDING = bahan('dinding', (.23, .035, .04) if magrib else (.84, .61, .39), .9, benjol=.25, skala=5, belang=.28)
MAROON = bahan('maroon', (.095, .0035, .008), .42, lapis=.3, benjol=.06, skala=14, belang=.25)
EMAS = bahan('emas', (1., .60, .20), .26, logam=1)
BATU = bahan('batu', (.55, .33, .22) if magrib else (.86, .74, .60), .7, benjol=.2, skala=9, belang=.2)

def lengkung(a, j, z0=0., n=56):
    """Garis bukaan dari kaki kiri ke kaki kanan, lewat puncak kubah."""
    p = []
    for i in range(n + 1):
        t = i / n; b0, b1, b2, b3 = (1 - t)**3, 3 * t * (1 - t)**2, 3 * t * t * (1 - t), t**3
        p.append((a * (b0 + b1 + .50 * b2), j + a * (.46 * b1 + .60 * b2 + KEP * b3)))
    kiri = [(-x, z) for x, z in p]
    return [(-a, z0)] + kiri + [(x, z) for x, z in reversed(p[:-1])] + [(a, z0)]

def pelat(cincin, tebal, y, mat, siku=.02):
    cu = bpy.data.curves.new('pelat', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = tebal / 2; cu.bevel_depth = siku
    for titik in cincin:
        s = cu.splines.new('POLY'); s.points.add(len(titik) - 1); s.use_cyclic_u = True
        for q, (x, z) in zip(s.points, titik): q.co = (x, z, 0, 1)
    o = bpy.data.objects.new('pelat', cu); sc.collection.objects.link(o); cu.materials.append(mat)
    o.rotation_euler = (math.pi / 2, 0, 0); o.location = (0, y, 0)
    return o

def garis(titik, r, y, mat=None, tutup=False):
    cu = bpy.data.curves.new('garis', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 4
    s = cu.splines.new('POLY'); s.points.add(len(titik) - 1); s.use_cyclic_u = tutup
    for q, (x, z) in zip(s.points, titik): q.co = (x, y, z, 1)
    o = bpy.data.objects.new('garis', cu); sc.collection.objects.link(o); cu.materials.append(mat or EMAS)
    return o

def dalam(x, z, poli):
    k = False
    for i in range(len(poli)):
        (x1, z1), (x2, z2) = poli[i - 1], poli[i]
        if (z1 > z) != (z2 > z) and x < (x2 - x1) * (z - z1) / (z2 - z1) + x1: k = not k
    return k

def ukiran(uji, kotak, ubin, r, y, geser=(0, 0)):
    """Bintang delapan berselang salib, dipotong menurut uji(x, z)."""
    R, q = ubin / 2, ubin / 2 * math.cos(math.pi / 4) / math.cos(math.pi / 8)
    x0, z0, x1, z1 = kotak
    for i in range(math.floor((x0 - geser[0]) / ubin) - 1, math.ceil((x1 - geser[0]) / ubin) + 2):
        for k in range(math.floor((z0 - geser[1]) / ubin) - 1, math.ceil((z1 - geser[1]) / ubin) + 2):
            cx, cz = geser[0] + i * ubin, geser[1] + k * ubin
            sudut = [(cx + (R if s % 2 == 0 else q) * math.cos(s * math.pi / 8), cz + (R if s % 2 == 0 else q) * math.sin(s * math.pi / 8)) for s in range(17)]
            kecil = [(cx + .46 * R * math.cos(s * math.pi / 4 + math.pi / 8), cz + .46 * R * math.sin(s * math.pi / 4 + math.pi / 8)) for s in range(9)]
            for bentuk, tb in ((sudut, r), (kecil, r * .75)):
                jalan = []
                for (ax, az), (bx, bz) in zip(bentuk, bentuk[1:]):
                    for t in range(8): jalan.append((ax + (bx - ax) * t / 8, az + (bz - az) * t / 8))
                jalan.append(bentuk[-1]); potong = []
                for p in jalan + [None]:
                    if p and uji(*p): potong.append(p)
                    else:
                        if len(potong) > 1: garis(potong, tb, y)
                        potong = []

def lampu(jenis, lok, ke, daya, warna, uk):
    l = bpy.data.lights.new('l', jenis); l.energy = daya; l.color = warna
    if jenis == 'SUN': l.angle = uk
    elif jenis == 'AREA': l.size = uk
    else: l.shadow_soft_size = uk
    o = bpy.data.objects.new('l', l); sc.collection.objects.link(o); o.location = lok
    o.rotation_euler = (Vector(ke) - Vector(lok)).to_track_quat('-Z', 'Y').to_euler()
    return o

def lentera(x, y, u):
    """Lentera kuningan berdiri di ambang, u = tinggi badannya."""
    kaca = bpy.data.materials.new('kaca'); kaca.use_nodes = True; b = next(n for n in kaca.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (1, .5, .15, 1); b.inputs['Emission Color'].default_value = (1, .42, .10, 1); b.inputs['Emission Strength'].default_value = 2.6
    def tabung(r1, r2, z, t, m, sisi=8):
        bpy.ops.mesh.primitive_cone_add(vertices=sisi, radius1=r1 * u, radius2=r2 * u, depth=t * u, location=(x, y, (z + t / 2) * u), rotation=(0, 0, math.pi / 8))
        o = bpy.context.object; o.data.materials.append(m); v = o.modifiers.new('b', 'BEVEL'); v.width = .012 * u; v.segments = 2
    tabung(.36, .36, 0, .07, EMAS); tabung(.30, .26, .07, .06, EMAS); tabung(.25, .25, .13, .62, kaca)
    tabung(.36, .34, .75, .06, EMAS); tabung(.32, .10, .81, .26, EMAS); tabung(.10, .10, 1.07, .06, EMAS); tabung(.13, .01, 1.13, .14, EMAS)
    for i in range(8):
        a = i * math.pi / 4 + math.pi / 8; px_, py = x + .275 * u * math.cos(a), y + .275 * u * math.sin(a)
        bpy.ops.mesh.primitive_cylinder_add(radius=.022 * u, depth=.62 * u, location=(px_, py, .44 * u)); bpy.context.object.data.materials.append(EMAS)
        c = (x + .275 * u * math.cos(a + math.pi / 4), y + .275 * u * math.sin(a + math.pi / 4))
        for z1, z2 in ((.14, .74), (.74, .14)):   # silang di tiap sisi kaca
            cu = bpy.data.curves.new('s', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .011 * u; g = cu.splines.new('POLY'); g.points.add(1)
            g.points[0].co = (px_, py, z1 * u, 1); g.points[1].co = (*c, z2 * u, 1); o = bpy.data.objects.new('s', cu); sc.collection.objects.link(o); cu.materials.append(EMAS)
    bpy.ops.mesh.primitive_torus_add(major_radius=.12 * u, minor_radius=.02 * u, location=(x, y, 1.36 * u), rotation=(math.pi / 2, 0, 0)); bpy.context.object.data.materials.append(EMAS)

def kamera(cx, cz, lebar, tinggi, orto=False):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); sc.camera = o
    o.location = (cx, -40, cz); o.rotation_euler = (math.pi / 2, 0, 0); c.sensor_fit = 'VERTICAL'; c.sensor_height = 24
    if orto: c.type = 'ORTHO'; c.ortho_scale = tinggi
    else: c.lens = 24 * 40 / tinggi
    sc.render.resolution_y = px; sc.render.resolution_x = round(px * lebar / tinggi)

def pelepah(x, z, arah, y, panjang):
    """Bayangan daun palem: bilahnya sendiri tidak terlihat kamera."""
    v, f = [], []; random.seed(int(x * 10 + z))
    for i in range(34):
        t = i / 33; bx = x + arah * panjang * t; bz = z + panjang * (.35 * t - .75 * t * t)
        for s in (1, -1):
            pj = panjang * .42 * math.sin(math.pi * (.12 + .86 * t)) * random.uniform(.85, 1.1); sd = math.atan2(.35 - 1.5 * t, 1) + s * 1.0
            dx, dz = math.cos(sd) * arah, math.sin(sd); n = len(v); lb = .06
            v += [(bx, y, bz), (bx + dx * pj * .5 - dz * lb, y, bz + dz * pj * .5 + dx * lb), (bx + dx * pj, y, bz + dz * pj - pj * .18), (bx + dx * pj * .5 + dz * lb, y, bz + dz * pj * .5 - dx * lb)]
            f.append((n, n + 1, n + 2, n + 3))
    me = bpy.data.meshes.new('palem'); me.from_pydata(v, [], f); o = bpy.data.objects.new('palem', me); sc.collection.objects.link(o); o.visible_camera = False

w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
bg.inputs[0].default_value = (.50, .20, .24, 1) if magrib else (.95, .86, .76, 1); bg.inputs[1].default_value = .42 if magrib else .55
sc.render.engine = 'CYCLES'; sc.cycles.samples = sampel; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6
sc.view_settings.view_transform = 'AgX'
try: sc.view_settings.look = 'AgX - Medium High Contrast'
except TypeError as e: print(e)
sc.render.film_transparent = True; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = keluar

PUNCAK = J + A * KEP
if objek.startswith('gerbang'):
    L = 6 if sempit else 16
    buka = lengkung(A, J, -1)
    pelat([[(-L, -1), (-L, 10), (L, 10), (L, -1)], buka], .9, .45, DINDING, 0)
    # bingkai segi empat berukir di sekeliling kubah
    B, T = A + PINGGIR, PUNCAK + (.42 if sempit else .5)
    pelat([[(-B, -1), (-B, T), (B, T), (B, -1)], buka], .16, -.06, MAROON)
    luar = lengkung(A + .16, J + .02, -1)
    ukiran(lambda x, z: abs(x) < B - .13 and z < T - .13 and not dalam(x, z, luar), (-B, -.3, B, T), .5 if sempit else .62, .017, -.15, (0, T - (.25 if sempit else .31) - .13))
    for m, r in ((0, .035), (.13, .026)): garis([(-B + m, -1), (-B + m, T - m), (B - m, T - m), (B - m, -1)], r, -.15)
    for m, r in ((.0, .06), (.13, .026)): garis(lengkung(A + m, J, -1), r, -.16)
    if not sempit:
        # pelisir bawah berukir di dinding, seperti di private room
        for s in (-1, 1):
            k = sorted((s * (B + .02), s * L)); pelat([[(k[0], -1), (k[0], 1.62), (k[1], 1.62), (k[1], -1)]], .08, -.02, MAROON, 0)
            ukiran(lambda x, z: k[0] + .04 < x < k[1] and .1 < z < 1.5, (k[0], 0, k[1], 1.5), .7, .016, -.07, (s * (B + .4), .8))
            for z, r in ((1.62, .04), (1.5, .018), (.1, .018)): garis([(k[0], z), (k[1], z)], r, -.07)
    # ambang batu
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -.05, -.55)); o = bpy.context.object; o.scale = (2 * L, 1.8, 1.1); o.data.materials.append(BATU)
    if magrib:
        lampu('SUN', (0, 0, 10), (.45, 1, 7.4), .55, (.75, .55, 1), .3)
        for s in (-1, 1):
            if sempit: lentera(s * 1.98, -.5, .8); lampu('POINT', (s * 2.0, -1.1, .9), (0, 0, 0), 60, (1, .48, .16), .5)
            else:
                lentera(s * (B + .75), -.45, 1.45); lentera(s * (B - .35), -.55, .85)
                lampu('POINT', (s * (B + .75), -1.5, 1.5), (0, 0, 0), 120, (1, .48, .16), .7)
        lampu('AREA', (0, 5, 3.4), (0, 0, 3.4), 900, (1, .40, .16), 5)
        lampu('AREA', (0, -9, 9), (0, 0, 4), 330, (1, .55, .45), 7)
        sc.view_settings.exposure = .1
    else:
        lampu('SUN', (-7, -9, 9.5), (0, 0, 1.5), 4.2, (1, .83, .62), .035)
        pelepah(-9.5, 7.6, 1, -2.2, 5.2); pelepah(-10.5, 5.2, 1, -2.0, 4.6); pelepah(4.2, 9.6, 1, -2.1, 5.0)
        lampu('AREA', (0, 6, 4), (0, 0, 3), 500, (1, .9, .75), 5)
        sc.view_settings.exposure = .1
    if sempit: kamera(0, 3.65, 6.4, 8)
    elif magrib: kamera(-3.4, 3.65, 22.4, 8)
    else: kamera(0, 3.65, 21, 8)
elif objek.startswith('daun'):
    # Daun kiri; yang kanan dicerminkan CSS.
    utuh = lengkung(A, J); s = [p for p in utuh if p[0] <= 1e-6] + [(0, 0)]
    pelat([s], .14, 0, MAROON, .015)
    def susut(m): return [(max(-A + m, min(-m, x)) if True else x, z) for x, z in lengkung(A - m * .4, J - m, m) if x <= -m] + [(-m, m)]
    garis(susut(.07), .03, -.09, tutup=True); garis(susut(.2), .018, -.09, tutup=True)
    isi = susut(.26); rel = [.27 * J, .36 * J]
    for z in rel: garis([(-A + .2, z), (-.2, z)], .024, -.09)
    ub = .42 if sempit else .55
    ukiran(lambda x, z: dalam(x, z, isi) and not rel[0] - .05 < z < rel[1] + .05, (-A, 0, 0, PUNCAK), ub, .015, -.09, (-A / 2, 0))
    c = (-A / 2, (rel[0] + rel[1]) / 2)
    n = 5 if sempit else 7
    for i in range(n):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.055, location=(-A + .34 + (A - .68) * i / (n - 1), -.09, c[1])); bpy.context.object.data.materials.append(EMAS); bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_torus_add(major_radius=.17, minor_radius=.032, location=(-.36, -.2, .5 * J), rotation=(math.pi / 2 - .15, 0, 0)); bpy.context.object.data.materials.append(EMAS); bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.08, location=(-.36, -.14, .5 * J + .18)); bpy.context.object.data.materials.append(EMAS); bpy.ops.object.shade_smooth()
    lampu('AREA', (-5, -9, 9), (-A / 2, 0, 3), 820, (1, .86, .68), 4); lampu('AREA', (5, -7, 2), (-A / 2, 0, 3), 260, (1, .6, .4), 5)
    sc.view_settings.exposure = .1; kamera(-A / 2, PUNCAK / 2, A, PUNCAK, True)
else:
    # Pelataran di balik gerbang: deretan lengkung jauh dan lantai ubin. Langitnya transparan.
    for baris, (y, h) in enumerate(((16, 3.0),)):
        a, jarak = .82, 2.1; bentuk = [[(-13, -1), (-13, h), (13, h), (13, -1)]]
        for i in range(-6, 7): bentuk.append([(x + i * jarak, z) for x, z in lengkung(a, 1.25, -1)])
        pelat(bentuk, .7, y, BATU, .02); garis([(-13, h), (13, h)], .09, y - .4, BATU); garis([(-13, h - .22), (13, h - .22)], .03, y - .38)
        if not magrib: continue
        for i in range(-6, 7): lampu('POINT', (i * jarak, y + 1.1, 1.3), (0, 0, 0), 60, (1, .5, .16), .2)
    pelat([[(-14, -1), (-14, 2.2), (14, 2.2), (14, -1)]], .1, 19, BATU, 0)
    me = bpy.data.meshes.new('lantai'); me.from_pydata([(-14, -2, 0), (14, -2, 0), (14, 19, 0), (-14, 19, 0)], [], [(0, 1, 2, 3)]); o = bpy.data.objects.new('lantai', me); sc.collection.objects.link(o)
    lt = bahan('lantai', (.6, .4, .3), .22, lapis=.3); t = lt.node_tree; b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED')
    tc = t.nodes.new('ShaderNodeTexCoord'); mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, math.pi / 4); ck = t.nodes.new('ShaderNodeTexChecker'); ck.inputs['Scale'].default_value = 1.1
    ck.inputs['Color1'].default_value = (.30, .02, .03, 1); ck.inputs['Color2'].default_value = (.85, .70, .52, 1)
    t.links.new(tc.outputs['Object'], mp.inputs[0]); t.links.new(mp.outputs[0], ck.inputs['Vector']); t.links.new(ck.outputs[0], b.inputs['Base Color']); me.materials.append(lt)
    if magrib: lampu('SUN', (3, 30, 5), (0, 0, 0), 1.2, (1, .42, .2), .1); lampu('AREA', (0, -4, 8), (0, 12, 0), 500, (.8, .45, .7), 8)
    else: lampu('SUN', (-8, 6, 9), (0, 14, 0), 4.0, (1, .85, .66), .05); lampu('AREA', (0, -4, 8), (0, 12, 0), 700, (1, .9, .8), 8)
    c = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', c); sc.collection.objects.link(co); sc.camera = co
    co.location = (0, -11, 3.1); co.rotation_euler = (math.radians(89), 0, 0); c.sensor_fit = 'VERTICAL'; c.sensor_height = 24; c.lens = 62
    sc.render.resolution_y = px; sc.render.resolution_x = round(px * 1.05)
bpy.ops.render.render(write_still=True)
