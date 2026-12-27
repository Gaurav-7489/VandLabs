"""The lamps of the shop on the homepage (public/images/night/lamp*.webp), as product pictures. pip install bpy.
python3 lamp.py <scene|cut|cone|globe|bell> <samples> <w> <h> <out.png>, then convert to WebP keeping alpha."""
import bpy, sys, math
from mathutils import Vector
which, spp, W, H, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.samples = spp; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 8; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2
sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = out
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .2
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']
def mat(n, c, r=.5, m=0, e=None, es=0, coat=0):
    M = bpy.data.materials.new(n); M.use_nodes = True; b = M.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = m; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .08
    if e: b.inputs['Emission Color'].default_value = (*e, 1); b.inputs['Emission Strength'].default_value = es
    return M
def lathe(points, m, n=128, z=0, x=0, y=0, thick=0):
    vs, fs = [], []
    for r, h in points:
        for i in range(n): a = 2*math.pi*i/n; vs.append((r*math.cos(a), r*math.sin(a), h))
    for k in range(len(points)-1):
        for i in range(n): j = (i+1) % n; fs.append((k*n+i, k*n+j, (k+1)*n+j, (k+1)*n+i))
    me = bpy.data.meshes.new('l'); me.from_pydata(vs, [], fs); me.materials.append(m)
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new('l', me); o.location = (x, y, z); sc.collection.objects.link(o)
    if thick: q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = thick; q.offset = -1
    return o
def smooth(points, k=14):   # a round line through a few points
    P = [points[0]]+points+[points[-1]]; r = []
    for i in range(1, len(P)-2):
        a, b, c, d = P[i-1:i+3]
        for j in range(k):
            f = j/k; r.append(tuple(max(0, .5*((2*b[q])+(-a[q]+c[q])*f+(2*a[q]-5*b[q]+4*c[q]-d[q])*f*f+(-a[q]+3*b[q]-3*c[q]+d[q])*f**3)) for q in (0, 1)))
    return r+[points[-1]]
def area(loc, to, size, power, col=(1, 1, 1)):
    d = bpy.data.lights.new('a', 'AREA'); d.size = size; d.energy = power; d.color = col; o = bpy.data.objects.new('a', d); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(to)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
def point(loc, p, col, r):
    d = bpy.data.lights.new('p', 'POINT'); d.energy = p; d.color = col; d.shadow_soft_size = r; o = bpy.data.objects.new('p', d); o.location = loc; sc.collection.objects.link(o)
red = mat('red', (.74, .010, .012), .28, 0, None, 0, .7); white = mat('white', (.86, .84, .80), .4, 0, None, 0, .3); smoke = mat('smoke', (.10, .13, .20), .3, 0, None, 0, .6); brass = mat('brass', (.72, .48, .2), .22, 1)
glow = mat('glow', (1, .9, .8), .4, 0, (1, .70, .40), 7)
if which in ('scene', 'cut'):
    STEM = smooth([(.093, .012), (.080, .022), (.050, .040), (.033, .075), (.028, .13), (.029, .19), (.040, .245)])
    lathe([(0, 0), (.090, 0), (.095, .004), (.095, .009)]+STEM, red)
    lathe([(.167, .240)]+[(.167*math.cos(a), .244+.158*math.sin(a)) for a in [math.pi/2*k/40 for k in range(41)]], red, thick=.004)
    lathe([(0, .236), (.05, .235), (.150, .240), (.161, .245)], glow)            # light comes out of the underside
    lathe([(.030, .243), (.041, .236), (.030, .228)], brass)
    point((0, 0, .215), 1.1, (1, .66, .36), .10)
if which == 'scene':
    bg.inputs[0].default_value = (.02, .025, .05, 1); bg.inputs[1].default_value = .6
    wood = mat('wood', (.30, .19, .12), .42); wall = mat('wall', (.33, .29, .27), .9)
    bpy.ops.mesh.primitive_plane_add(size=8, location=(0, 0, 0)); bpy.context.object.data.materials.append(wood)
    bpy.ops.mesh.primitive_plane_add(size=8, location=(0, .62, 0), rotation=(math.pi/2, 0, 0)); bpy.context.object.data.materials.append(wall)
    area((-1.1, -1.1, 1.3), (0, 0, .25), .8, 9, (.80, .88, 1)); area((1.4, -.3, .7), (0, 0, .3), .5, 3.4, (1, .85, .7))
    cam, to, lens = (.30, -1.55, .36), (0, 0, .20), 62
elif which == 'cut':
    sc.render.film_transparent = True; sc.render.image_settings.color_mode = 'RGBA'; bg.inputs[0].default_value = (.7, .75, .85, 1); bg.inputs[1].default_value = .32
    area((-1.1, -1.1, 1.3), (0, 0, .25), .8, 13, (.9, .94, 1)); area((1.4, -.3, .7), (0, 0, .3), .5, 5, (1, .9, .8)); area((0, 1.2, .9), (0, 0, .3), .8, 6)
    cam, to, lens = (0, -1.9, .33), (0, 0, .2005), 128
else:
    bg.inputs[0].default_value = (.93, .89, .84, 1); bg.inputs[1].default_value = .75; wall = mat('wall', (.40, .345, .305), .9)
    bpy.ops.mesh.primitive_plane_add(size=8, location=(0, .5, 0), rotation=(math.pi/2, 0, 0)); bpy.context.object.data.materials.append(wall)
    dark = mat('d', (.02, .02, .025), .4); P = {'cone': [(.172, 0), (.055, .175), (.034, .20), (.0, .205)], 'globe': [(.125*math.sin(a), .11-.11*math.cos(a)) for a in [math.pi*k/48 for k in range(49)]], 'bell': [(.15, 0)]+[(.15*math.cos(a), .19*math.sin(a)) for a in [math.pi/2*k/36 for k in range(37)]]}[which]
    lathe(P, {'cone': white, 'globe': mat('milk', (.95, .92, .86), .35, 0, (1, .85, .65), .9), 'bell': smoke}[which], z=.08, thick=0 if which == 'globe' else .005)
    lathe([(.022, .27), (.022, .31), (.004, .325), (.004, 1.2)], brass if which != 'cone' else dark)
    area((-1.1, -1.1, 1.2), (0, 0, .2), .9, 16); area((1.4, -.4, .5), (0, 0, .2), .5, 4, (1, .9, .8))
    cam, to, lens = (0, -1.6, .16), (0, 0, .235), 78
c = bpy.data.cameras.new('c'); c.lens = lens; o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); o.location = cam; o.rotation_euler = (Vector(to)-Vector(cam)).to_track_quat('-Z', 'Y').to_euler(); sc.camera = o
if which == 'scene': c.dof.use_dof = True; c.dof.aperture_fstop = 1.6; c.dof.focus_distance = (Vector(cam)-Vector((0, -.15, .3))).length
bpy.ops.render.render(write_still=True)
