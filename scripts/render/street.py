"""The street of the homepage (components/home/day, components/home/GlobalPresence.tsx): one corner, one camera, five
hours. The shop sells lamps; at night the camera leaves its place, reads the sign and goes on to the window.

pip install bpy. Archivo Bold (Google Fonts) has to lie next to this file as archivo700.ttf, or ARCHIVO names it.

  python3 street.py night 28 1600 900 out/%03d.png all wide     the way to the shop, 58 pictures (tall: 720 1280)
  python3 street.py dusk 56 1920 1080 dusk.png still wide       one hour of the day, from the first place
  python3 street.py night 1 1600 900 shots.ts shots wide        where lamp, sign and screen stand in each picture

What is already there is not made again. Convert to WebP: quality 76 for the way, 80 for the hours. The website on
the screen in the window is a picture of components/home/day/Site.tsx."""
import bpy, sys, math, random, os
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
which, spp, W, H, out, want, shape = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5], sys.argv[6], sys.argv[7]
HERE = os.path.dirname(os.path.abspath(__file__)); FONT = os.environ.get('ARCHIVO', HERE+'/archivo700.ttf'); SITE = HERE+('/shop-site.webp' if shape == 'wide' else '/shop-site-tall.webp')
T = {'dawn': (5,62,2.4,(1,.52,.3),(.95,.46,.36),(.09,.17,.42),.5,.8), 'morning': (30,48,4.2,(1,.9,.76),(.80,.84,.95),(.16,.36,.82),.6,.05), 'noon': (56,-8,4.6,(1,.97,.9),(.62,.80,1),(.10,.30,.80),.62,0),
     'dusk': (5,-66,2.6,(1,.42,.16),(1,.34,.16),(.13,.10,.36),.5,.9), 'night': (38,-40,.16,(.5,.65,1),(.030,.055,.15),(.004,.008,.03),.6,1.0)}
el, az, ss, sc_, lo, hi, ws, on = T[which]; NIGHT = which == 'night'
clamp = lambda v, a=0., b=1.: max(a, min(b, v))
def ease(v): v = clamp(v); return v*v*(3-2*v)
span = lambda t, a, b: ease((t-a)/(b-a))
mix = lambda a, b, k: a+(b-a)*k
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.samples = spp; cy.use_denoising = True; cy.max_bounces = 6; cy.diffuse_bounces = 3; cy.glossy_bounces = 2; cy.transparent_max_bounces = 8; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .015; cy.seed = 3
sc.render.use_persistent_data = True; sc.render.threads_mode = 'FIXED'; sc.render.threads = int(os.environ.get('THREADS', 4))
sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.image_settings.file_format = 'PNG'
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .25
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']; bg.inputs[1].default_value = ws
tc = nt.nodes.new('ShaderNodeTexCoord'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); cr = nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'], sx.inputs[0]); nt.links.new(sx.outputs[2], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
cr.color_ramp.elements[0].position = 0; cr.color_ramp.elements[0].color = (*lo, 1); cr.color_ramp.elements[1].position = .24; cr.color_ramp.elements[1].color = (*hi, 1)
def mat(n, c, r=.6, m=0, e=None, es=0):
    M = bpy.data.materials.new(n); M.use_nodes = True; b = M.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = m
    if e: b.inputs['Emission Color'].default_value = (*e, 1); b.inputs['Emission Strength'].default_value = es
    return M
def shine(m, s): m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = s
def box(x, y, z, a, b, c, m, bev=.02, rot=0):
    me = bpy.data.meshes.new('b'); s = [(-a/2,-b/2,0),(a/2,-b/2,0),(a/2,b/2,0),(-a/2,b/2,0),(-a/2,-b/2,c),(a/2,-b/2,c),(a/2,b/2,c),(-a/2,b/2,c)]
    me.from_pydata(s, [], [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]); me.materials.append(m)
    o = bpy.data.objects.new('b', me); o.location = (x, y, z); o.rotation_euler = (0, 0, rot); sc.collection.objects.link(o)
    if bev: q = o.modifiers.new('b', 'BEVEL'); q.width = min(bev, a/3, b/3, c/3); q.segments = 2
    return o
def lathe(points, m, x=0, y=0, z=0, n=48, s=1.):
    vs, fs = [], []
    for r, h in points:
        for i in range(n): a = 2*math.pi*i/n; vs.append((r*math.cos(a)*s, r*math.sin(a)*s, h*s))
    for k in range(len(points)-1):
        for i in range(n): j = (i+1) % n; fs.append((k*n+i, k*n+j, (k+1)*n+j, (k+1)*n+i))
    me = bpy.data.meshes.new('l'); me.from_pydata(vs, [], fs); me.materials.append(m)
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new('l', me); o.location = (x, y, z); sc.collection.objects.link(o); return o
def light(kind, loc, power, col, size=.1, to=None):
    d = bpy.data.lights.new('l', kind); d.energy = power; d.color = col
    if kind == 'AREA': d.size = size
    elif kind == 'POINT': d.shadow_soft_size = size
    o = bpy.data.objects.new('l', d); o.location = loc; sc.collection.objects.link(o)
    if to: o.rotation_euler = (Vector(to)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o
R = random.Random(4)
white = mat('w', (.78,.78,.77), .55); pale = mat('p', (.60,.61,.63), .7); stone = mat('s', (.42,.43,.46), .8); road = mat('r', (.07,.075,.09), .75); grd = mat('g', (.50,.51,.53), .85); dark = mat('d', (.025,.028,.035), .35); line = mat('l', (.75,.75,.75), .6)
red = mat('red', (.72,.02,.02), .4, 0, (1,.05,.04), .5*on); leaf = mat('leaf', (.10,.17,.12), .9); wood = mat('wood', (.34,.2,.11), .6)
def glow(n, c, s): return mat(n, (.03,.035,.05), .08, .0, c, s*on)
warm = glow('warm', (1,.56,.22), 1.15); cool = glow('cool', (.42,.62,1), 1.0); dimw = glow('dimw', (1,.6,.3), .5); off = mat('off', (.03,.035,.05), .06)
lampm = mat('lm', (.9,.9,.9), .4, 0, (1,.72,.42), 26*on)
box(0,0,-.2,90,90,.2,grd,0); box(0,-3.1,0,90,2.5,.012,road,0); box(-5.6,20,.002,2.3,44,.012,road,0)
for i in range(-22,23): box(i*1.5,-3.1,.012,.62,.05,.006,line,0)
for i in range(7): box(-3.9,-4.05+i*.31,.012,.9,.15,.006,line,0)
box(3.4,.1,0,15.6,3.6,.07,pale,.02)
def windows(x0,x1,y,z0,z1,nx,nz,pick,gap=.09):
    dx = (x1-x0)/nx; dz = (z1-z0)/nz
    for i in range(nx):
        for k in range(nz): box(x0+dx*(i+.5),y,z0+dz*k+gap/2,dx-gap,.05,dz-gap,pick(i,k),0)

# --- the shop on the corner: lamps
inside = mat('inside', (.62,.60,.56), .8); floor = mat('floor', (.30,.21,.14), .55); shade = mat('shade', (.82,.80,.76), .45); brass = mat('brass', (.62,.42,.18), .3, .85); steel = mat('steel', (.14,.15,.18), .4, .5); smoke = mat('smoke', (.20,.24,.34), .35)
glass = bpy.data.materials.new('glass'); glass.use_nodes = True; g = glass.node_tree; g.nodes.clear(); o_ = g.nodes.new('ShaderNodeOutputMaterial'); mx = g.nodes.new('ShaderNodeMixShader'); tr = g.nodes.new('ShaderNodeBsdfTransparent'); gl = g.nodes.new('ShaderNodeBsdfGlossy'); lw = g.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; pw = g.nodes.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 3.2; ml = g.nodes.new('ShaderNodeMath'); ml.operation = 'MULTIPLY_ADD'; ml.inputs[1].default_value = .55; ml.inputs[2].default_value = .035
gl.inputs['Roughness'].default_value = .03; gl.inputs['Color'].default_value = (.8,.85,.95,1); tr.inputs[0].default_value = (.95,.965,.98,1)
g.links.new(lw.outputs['Facing'], pw.inputs[0]); g.links.new(pw.outputs[0], ml.inputs[0]); g.links.new(ml.outputs[0], mx.inputs[0]); g.links.new(tr.outputs[0], mx.inputs[1]); g.links.new(gl.outputs[0], mx.inputs[2]); g.links.new(mx.outputs[0], o_.inputs[0])
def pane(x0, x1, y, z0, z1):
    me = bpy.data.meshes.new('g'); me.from_pydata([(x0,y,z0),(x1,y,z0),(x1,y,z1),(x0,y,z1)], [], [(0,1,2,3)]); me.materials.append(glass); sc.collection.objects.link(bpy.data.objects.new('g', me))
box(0,.55,.07,4.6,2.5,.03,floor,0); box(0,1.77,.07,4.6,.06,1.75,inside,0); box(-2.27,.55,.07,.06,2.5,1.75,white,0); box(2.27,.55,.07,.06,2.5,1.75,white,0)
box(0,.55,1.82,4.75,2.65,.12,pale); box(0,.55,1.79,4.52,2.42,.03,inside,0)
box(0,-.67,1.32,4.6,.06,.5,white,.006); box(-.475,-.67,.07,3.5,.06,.08,white,.006); box(-2.225,-.67,.07,.15,.06,1.26,white,.006); box(1.26,-.67,.07,.13,.06,1.26,white,.006); box(2.17,-.67,.07,.26,.06,1.26,white,.006)
for x in (-.81,.53): box(x,-.67,.14,.045,.06,1.19,white,.006)
pane(-2.15,1.2,-.66,.14,1.33)
pane(1.34,2.02,-.66,.08,1.32); [box(a,-.665,.08,b,.05,c,steel,.004) for a,b,c in ((1.36,.05,1.24),(2.0,.05,1.24))]; box(1.68,-.665,1.27,.7,.05,.05,steel,.004); box(1.68,-.665,.08,.7,.05,.07,steel,.004); box(1.45,-.71,.62,.025,.03,.22,brass,.004)
box(0,-.95,1.42,4.6,.55,.07,red,.02); plate = box(-1.2,-.73,1.525,1.62,.06,.27,red,.01)
# the name, letter by letter, and a round sign at the corner
font = bpy.data.fonts.load(FONT); letters = []
def text(t, size, m, depth=.006):
    c = bpy.data.curves.new('x', 'FONT'); c.body = t; c.size = size; c.extrude = depth; c.align_x = 'LEFT'; c.font = font; c.materials.append(m); o = bpy.data.objects.new('x', c); sc.collection.objects.link(o); return o
SIZE = .222; probe = text('', SIZE, white); wide = {}
def width(s): probe.data.body = s; bpy.context.view_layer.update(); return probe.dimensions.x
NAME = 'Corner Lamps'; total = width(NAME); x = -1.2-total/2
for i, ch in enumerate(NAME):
    if ch != ' ':
        m = mat('letter%d' % i, (.92,.92,.92), .5, 0, (1,.93,.84), .0); o = text(ch, SIZE, m); o.rotation_euler = (math.pi/2,0,0); o.location = (x+width(NAME[:i+1])-width(ch), -.764, 1.582); letters.append(m)
probe.hide_render = True
disc = mat('disc', (.93,.93,.93), .5, 0, (1,.93,.84), 0); ring = mat('ring', (.72,.02,.02), .4, 0, (1,.05,.04), .5*on)
def round_sign(x, y, z, r):
    for m, rr, t in ((ring, r, .05), (disc, r*.88, .062)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=rr, depth=t, location=(x,y,z), rotation=(0,math.pi/2,0)); bpy.context.object.data.materials.append(m)
    for s in (-1, 1):   # a lamp on both faces: a dome on a stem
        vs = [(x+s*.034, y+math.cos(a)*r*.5, z+r*.02+math.sin(a)*r*.46) for a in [math.pi*k/24 for k in range(25)]]
        me = bpy.data.meshes.new('d'); me.from_pydata(vs, [], [tuple(range(25))]); me.materials.append(ring); q = bpy.data.objects.new('d', me); sc.collection.objects.link(q)
        box(x+s*.032, y, z-r*.48, .005, r*.14, r*.5, ring, 0); box(x+s*.032, y, z-r*.5, .005, r*.44, r*.1, ring, 0)
round_sign(-2.36, -.98, 1.62, .2); box(-2.36,-.84,1.6,.03,.3,.03,dark,0)
# what stands and hangs inside
MUSH = [(0,0),(.085,0),(.088,.012),(.07,.022),(.036,.045),(.027,.1),(.027,.2),(.036,.262)]
DOME = [(.150,.238),(.162,.236)]+[(.167*math.cos(a), .244+.158*math.sin(a)) for a in [math.pi/2*k/22 for k in range(23)]]
def table(x, y, z, m, m2, s=1.): lathe(MUSH, m2, x, y, z, s=s); return lathe(DOME, m, x, y, z, s=s)
CONE = [(.148,.004),(.15,0),(.152,.008),(.05,.17),(.03,.19),(0,.195)]; GLOBE = [(.112*math.sin(a), .1-.1*math.cos(a)) for a in [math.pi*k/24 for k in range(25)]]; BELL = [(.13,0)]+[(.132*math.cos(a), .172*math.sin(a)) for a in [math.pi/2*k/18 for k in range(19)]]
bulb = mat('bulb', (.85,.82,.76), .3, 0, (1,.72,.42), {'dawn':2.2,'morning':1.2,'noon':1.0,'dusk':5.0,'night':.0}[which])
for x, y, z, P, m in ((-1.86,.05,1.12,CONE,shade),(-1.42,.55,1.28,BELL,smoke),(-1.02,.0,1.24,GLOBE,bulb),(-.52,.62,1.3,CONE,smoke),(.12,.75,1.22,GLOBE,bulb),(.62,.1,1.16,BELL,shade),(1.05,.6,1.28,CONE,shade),(1.75,.35,1.3,GLOBE,bulb)):
    lathe(P, m, x, y, z); box(x, y, z+.17, .008, .008, 1.79-z-.17, dark, 0)
    if P is not GLOBE: lathe([(0,0),(.035,.015),(.045,.05),(.02,.085)], bulb, x, y, z+.02)
box(-.5,-.36,.1,3.3,.46,.26,shade,.012)                                     # the window display
for x, h in ((-1.92,.12),(-1.52,.26),(-1.16,.06),(.74,.22),(1.02,.08)): lathe([(0,0),(.115,0),(.115,h),(0,h)], inside, x, -.36, .36)
table(-1.52,-.36,.62,shade,brass,.9); lathe(GLOBE, shade, -1.92,-.36,.5,s=.95); lathe([(.1,0),(.1,.02),(.02,.03),(.02,.02)], brass, -1.92,-.36,.48); table(-1.16,-.36,.42,smoke,steel,.8); table(.74,-.36,.58,shade,brass,.78); lathe(CONE, smoke, 1.02,-.36,.62,s=.85); lathe([(.07,0),(.07,.015),(.012,.02),(.012,.2)], steel, 1.02,-.36,.44)
for k, z in enumerate((.72,1.12)):                                                          # shelves on the wall
    box(-.5,1.62,z,3.4,.24,.025,wood,.004)
    for i in range(8): (table if (i+k) % 3 else lambda a,b,c,m,n,s: lathe(GLOBE, m, a, b, c, s=s*1.2))(-2.0+i*.44, 1.6, z+.025, (shade,smoke,shade,brass)[(i*3+k) % 4], (brass,steel)[i % 2], .62)
box(1.45,1.0,.1,1.2,.42,.48,wood,.01); box(1.45,1.0,.58,1.26,.48,.03,shade,.006); box(1.6,1.0,.61,.2,.14,.12,steel,.01)
# the red one, still on
RX, RY, RZ = -.57, -.40, .56
lathe([(0,0),(.13,0),(.13,.2),(0,.2)], inside, RX, RY, .36)
hot = mat('hot', (.76,.010,.012), .26, 0, (1,.03,.02), {'dawn':.34,'morning':.05,'noon':.03,'dusk':.4,'night':.50}[which]); redstem = mat('redstem', (.74,.010,.012), .3)
def curve(points, k=10):
    P = [points[0]]+points+[points[-1]]; r = []
    for i in range(1, len(P)-2):
        a, b, c, d = P[i-1:i+3]
        for j in range(k): f = j/k; r.append(tuple(max(0, .5*((2*b[q])+(-a[q]+c[q])*f+(2*a[q]-5*b[q]+4*c[q]-d[q])*f*f+(-a[q]+3*b[q]-3*c[q]+d[q])*f**3)) for q in (0, 1)))
    return r+[points[-1]]
lathe([(0,0),(.090,0),(.095,.004),(.095,.009)]+curve([(.093,.012),(.080,.022),(.050,.040),(.033,.075),(.028,.13),(.029,.19),(.040,.245)]), redstem, RX, RY, RZ, n=72)
lathe([(.161,.240),(.167,.240)]+[(.167*math.cos(a), .244+.158*math.sin(a)) for a in [math.pi/2*k/30 for k in range(31)]], hot, RX, RY, RZ, n=96)
lathe([(0,.235),(.05,.234),(.150,.239),(.162,.243)], mat('fil', (1,.9,.8), .4, 0, (1,.74,.46), {'night':9,'dusk':7,'dawn':6}.get(which,2.5)), RX, RY, RZ, n=72)
light('POINT', (RX,RY,RZ+.205), {'night':2.2,'dusk':1.4,'dawn':1.2}.get(which,.2), (1,.66,.36), .09)
# the screen in the window: the shop's website
SX, SY, SZ, SW = .055, -.33, .87, .84; SH = SW*.625
box(SX, SY+.02, SZ-SH/2-.02, SW+.045, .03, SH+.04, dark, .008); box(SX, SY+.05, .36, .06, .04, SZ-SH/2-.36, steel, .004); box(SX, SY+.02, .355, .3, .16, .012, steel, .003)
scr = bpy.data.materials.new('scr'); scr.use_nodes = True; n = scr.node_tree; b = n.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.02,.02,.02,1); b.inputs['Roughness'].default_value = .2
if os.path.exists(SITE):
    im = n.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(SITE); n.links.new(im.outputs[0], b.inputs['Emission Color'])
else: b.inputs['Emission Color'].default_value = (.95,.88,.78,1)
b.inputs['Emission Strength'].default_value = {'night':.95,'dusk':.9,'dawn':.8}.get(which, .8)
me = bpy.data.meshes.new('scr'); me.from_pydata([(SX-SW/2,SY,SZ-SH/2),(SX+SW/2,SY,SZ-SH/2),(SX+SW/2,SY,SZ+SH/2),(SX-SW/2,SY,SZ+SH/2)], [], [(0,1,2,3)]); uv = me.uv_layers.new(); [setattr(uv.data[i], 'uv', c) for i, c in enumerate(((0,0),(1,0),(1,1),(0,1)))]; me.materials.append(scr); sc.collection.objects.link(bpy.data.objects.new('scr', me))
light('AREA', (0,.5,1.76), {'dawn':2.2,'morning':7,'noon':8,'dusk':9,'night':.35}[which], (1,.80,.58) if not NIGHT else (.5,.62,1), 2.2, (0,.5,0))

# --- the office above and behind
box(3.95,.75,.07,3.0,2.7,4.3,white); box(3.95,.75,4.37,3.1,2.8,.1,pale); box(4.6,1,4.47,.9,.8,.35,stone)
windows(2.62,5.28,-.62,.5,4.2,5,5,lambda i,k: [cool,warm,off,dimw,cool][R.randrange(5)])
for k in range(5):
    for j in range(3): box(2.43,-.2+j*.8,.55+k*.74,.05,.62,.55,[cool,warm,off][R.randrange(3)],0)
# --- the warehouse, doors to the street
box(8.2,.7,.07,4.6,2.7,2.1,pale); box(8.2,.7,2.17,4.7,2.8,.1,stone)
for i in range(3):
    box(6.75+i*1.42,-.68,.07,1.12,.06,1.35,dimw if i == 1 else stone,0)
    for k in range(5): box(6.75+i*1.42,-.72,.2+k*.25,1.12,.02,.02,pale,0)
box(8.2,-.72,1.72,4.2,.05,.1,red,.01)
# --- background town
for i in range(64):
    x = R.uniform(-26,30); y = R.uniform(5,30)
    if -7.6 < x < -3.6: continue
    h = R.uniform(1.0,3.4)*(1+max(0,(y-12))*.035); a = R.uniform(1.4,3.2); b = R.uniform(1.4,2.8); box(x,y,0,a,b,h,[white,pale,stone][R.randrange(3)],.02)
    for q in range(R.randrange(2,9)): box(x+R.uniform(-.42,.42)*a,y-b/2-.01,R.uniform(.2,h-.4),.17,.03,.22,[warm,cool,dimw,off][R.randrange(4)],0)
for i in range(9): box(-9-i*2.6,.6+R.uniform(-.2,.4),0,2,2.4,R.uniform(1.3,2.8),[white,pale][i%2],.02); windows(-9.9-i*2.6,-8.1-i*2.6,-.72,.3,1.2,3,1,lambda a,b: [warm,off,dimw][R.randrange(3)])
# --- trees and lamps
tx = bpy.data.textures.new('leaves', 'VORONOI'); tx.noise_scale = .05; tx.distance_metric = 'DISTANCE'; tx2 = bpy.data.textures.new('twigs', 'CLOUDS'); tx2.noise_scale = .22
tx3 = bpy.data.textures.new('small', 'VORONOI'); tx3.noise_scale = .02
def bushy(o, s, fine=None):
    for t, k in ((tx2, .16), (fine or tx, .07)): q = o.modifiers.new('d', 'DISPLACE'); q.texture = t; q.strength = k*s; q.mid_level = .5; q.texture_coords = 'GLOBAL'
def tree(x,y,s):
    bpy.ops.mesh.primitive_cylinder_add(radius=.035*s,depth=.6*s,location=(x,y,.3*s)); bpy.context.object.data.materials.append(wood)
    for k in range(4):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6 if (x,y) in ((-3.0,1.15),(-3,-5.1),(2.15,-1.5)) else 5,radius=(.36-.04*k)*s,location=(x+R.uniform(-.14,.14)*s,y+R.uniform(-.14,.14)*s,(.68+.17*k)*s)); bpy.ops.object.shade_smooth(); bpy.context.object.data.materials.append(leaf); bushy(bpy.context.object, s)
for x,s in ((2.15,1.1),(6.0,1.25),(10.9,1.15),(-8,1.3),(-12,1.2)): tree(x,-1.5,s)
for x,s in ((-10,1.2),(-3,1.1),(1.5,1.3),(5.2,1.1),(9.4,1.3)): tree(x,-5.1,s)
tree(-3.0,1.15,1.3)
for i in range(4):                                                   # planters along the window
    x = -1.8+i*.72; box(x,-1.45,.07,.36,.34,.2,pale,.015); box(x,-1.45,.262,.31,.29,.012,dark,0)
    for k in range(3):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6,radius=.1-.012*k,location=(x-.09+k*.09,-1.45+(k%2)*.03,.30)); bpy.context.object.data.materials.append(leaf); bushy(bpy.context.object,.36,tx3)
for x in (-6.9,-3.4,.9,5.1,9.3):
    box(x,-1.72,0,.04,.04,1.75,dark,0); box(x,-1.95,1.72,.05,.5,.03,dark,0); box(x,-2.1,1.7,.1,.22,.025,lampm,0)
    if on > .3:
        L = bpy.data.lights.new('l','SPOT'); L.energy = 55*on; L.color = (1,.7,.4); L.spot_size = 2.2; L.spot_blend = .9; o = bpy.data.objects.new('l',L); o.location = (x,-2.1,1.66); sc.collection.objects.link(o)
# --- people, and vehicles, by the time of day
BODY = [(0,0),(.105,0),(.112,.02),(.098,.1),(.066,.36),(.052,.5),(.058,.545),(.045,.58),(0,.585)]; HEAD = [(0,.585),(.045,.6),(.072,.65),(.076,.69),(.066,.735),(.036,.77),(0,.778)]
def pawn(x, y, m, s=1.12): return [lathe(p, m, x, y, .07 if y > -1.75 else .012, s=s, n=32) for p in (BODY, HEAD)]
who = mat('who', (.70,.71,.74), .6); who2 = mat('who2', (.16,.19,.28), .6)
for x, y, m in {'dawn': [(3.4,-1.2,who2)], 'morning': [(1.62,-1.0,who),(-2.75,-1.05,who2),(5.6,-1.15,who)], 'noon': [(-.62,-1.02,who),(-.32,-1.08,who2),(1.72,-1.15,who),(3.1,-1.2,who),(-4.0,-1.2,who2),(6.9,-1.2,who)], 'dusk': [(1.95,-1.25,who),(4.6,-1.1,who2),(-1.3,-1.0,who)]}.get(which, []): pawn(x, y, m)
guest = pawn(0, 0, who) if NIGHT else []
hl = mat('hl',(.9,.9,.9),.3,0,(1,.9,.72),18*max(on,.05)); tl = mat('tl',(.5,.01,.01),.3,0,(1,.03,.02),12*max(on,.08))
def van(x,y,d=1,c=white):
    box(x,y,.12,1.35,.58,.62,c,.05); box(x+.82*d,y,.12,.42,.56,.42,c,.06); box(x+.80*d,y,.42,.26,.5,.2,off,.03); box(x-.1*d,y-.292,.4,.5,.01,.12,red,0)
    for a in (-.45,.75):
        for b in (-.27,.27):
            bpy.ops.mesh.primitive_cylinder_add(radius=.13,depth=.09,location=(x+a*d,y+b,.13),rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(dark)
    for b in (-.18,.18): box(x+1.035*d,y+b,.25,.02,.1,.07,hl,0); box(x-.685*d,y+b,.25,.02,.09,.08,tl,0)
def car(x,y,d,c):
    box(x,y,.1,1.0,.46,.2,c,.05); box(x-.04*d,y,.28,.56,.41,.17,off,.06)
    for b in (-.15,.15): box(x+.505*d,y+b,.18,.02,.1,.06,hl,0); box(x-.505*d,y+b,.18,.02,.1,.05,tl,0)
{'dawn':lambda:(van(8.2,-1.35,1),),'morning':lambda:(van(8.2,-1.35,1),car(-1.2,-2.55,-1,pale),car(4.4,-3.7,1,dark)),'noon':lambda:(van(3.4,-3.7,-1),car(-7.8,-2.55,-1,white),car(.6,-2.5,-1,red),car(9.6,-3.7,1,stone)),'dusk':lambda:(van(5.2,-2.5,1),car(-2.4,-3.7,1,dark),car(1.2,-3.7,1,white)),'night':lambda:(van(8.2,-1.35,1),)}[which]()
S = bpy.data.lights.new('sun','SUN'); S.energy = ss; S.color = sc_; S.angle = .025; o = bpy.data.objects.new('sun',S); d = Vector((math.sin(math.radians(az))*math.cos(math.radians(el)),-math.cos(math.radians(az))*math.cos(math.radians(el))*.8,math.sin(math.radians(el)))); o.rotation_euler = (-d).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)

# --- the camera: its place in the day, the sign, the window
c = bpy.data.cameras.new('c'); c.lens = 33; c.sensor_fit = 'HORIZONTAL' if shape == 'wide' else 'VERTICAL'; c.sensor_width = 36; cam = bpy.data.objects.new('c', c); sc.collection.objects.link(cam); sc.camera = cam; c.clip_start = .02
if shape == 'tall': c.sensor_height = 36*9/16
P0, L0 = Vector((-5.2,-12.4,4.5)), Vector((.35,.6,2.05)); F0 = Vector((2,-.8,1))
if shape == 'wide':
    L1, A1, L2, A2 = Vector((-1.98,-.73,1.40)), (-25, -2.5, 2.75), Vector((-.46,SY,.845)), (0, 0, 2.1)      # look at, and from: degrees round, degrees up, distance
else:
    L1, A1, L2, A2 = Vector((-1.24,-.73,1.10)), (-16, -2, 4.3), Vector((.045,SY,.60)), (0, 0, 3.3)
def polar(a): r, e = math.radians(a[0]), math.radians(a[1]); return Vector((math.sin(r)*math.cos(e), -math.cos(r)*math.cos(e), math.sin(e)))*a[2]
off0 = P0-L0; A0 = (math.degrees(math.atan2(off0.x, -off0.y)), math.degrees(math.asin(off0.z/off0.length)), off0.length)
NA, NB, NC = 26, 10, 22; N = NA+NB+NC                                                      # to the sign, the sign lights up, to the window
def shot(i):
    if i <= NA:
        s = i/NA; s = s*s*(3-2*s)*.55+s*.45 if False else s-(math.sin(2*math.pi*s)/(2*math.pi))*.72
        d = math.exp(mix(math.log(A0[2]), math.log(A1[2]), s)); k = (d-A1[2])/(A0[2]-A1[2]); L = L1.lerp(L0, k); a = (mix(A0[0],A1[0],ease(s)), mix(A0[1],A1[1],ease(s)), d)
        foc = F0.lerp(Vector((-1.2,-.75,1.6)), min(1,s*1.6))
    elif i <= NA+NB:
        s = (i-NA)/NB; L = L1+Vector((.10,0,-.03))*s; a = (A1[0]+3*s, A1[1], A1[2]-.10*s); foc = Vector((-1.2,-.75,1.6))
    else:
        s = (i-NA-NB)/(N-1-NA-NB); e = s-(math.sin(2*math.pi*s)/(2*math.pi))*.9; La = L1+Vector((.10,0,-.03)); L = La.lerp(L2, e); a = tuple(mix(p,q,e) for p,q in zip((A1[0]+3,A1[1],A1[2]-.10),A2)); foc = Vector((-1.2,-.75,1.6)).lerp(Vector((RX,RY,RZ)), min(1,e*1.4))
    return L+polar(a), L, foc
def pose(i):
    p, L, foc = shot(i); cam.location = p; cam.rotation_euler = (L-p).to_track_quat('-Z','Y').to_euler()
    c.dof.use_dof = True; c.dof.aperture_fstop = mix(1.4, 2.8 if shape == 'wide' else 3.2, clamp(i/NA)); c.dof.focus_distance = (foc-p).length
    bpy.context.view_layer.update()
    if NIGHT:
        for k, m in enumerate(letters): shine(m, 2.6*span(i, NA-3+k*.72, NA-1.6+k*.72))
        shine(disc, 1.3*span(i, NA+6, NA+8.5))
        s = clamp(i/(NA+NB+6)); gx = mix(-4.6, -1.78, s); gy = -1.02
        for o in guest: o.location = (gx, gy, .07); o.rotation_euler = (0, 0, 0)
def spot(v): q = world_to_camera_view(sc, cam, Vector(v)); return [round(q.x, 5), round(1-q.y, 5)]
def told(i):
    pose(i); y = -.76
    return {'sign': [spot((-1.95,y,1.55)), spot((-.45,y,1.55))], 'lamp': spot((RX,RY,RZ+.3)), 'screen': [spot((SX-SW/2,SY,SZ+SH/2)), spot((SX+SW/2,SY,SZ+SH/2)), spot((SX+SW/2,SY,SZ-SH/2)), spot((SX-SW/2,SY,SZ-SH/2))]}
if want == 'shots':                                                                       # one half of components/home/day/shots.ts
    f = lambda v: ('%.4f' % v).rstrip('0').rstrip('.').replace('0.', '.', 1) if abs(v) < 1 else ('%.4f' % v).rstrip('0').rstrip('.')
    all_ = [told(i) for i in range(N)]; mid = lambda p, q, k: (p[k]+q[k])/2
    rows = ['['+', '.join(map(f, (*t['lamp'], mid(*t['sign'], 0), mid(*t['sign'], 1))))+']' for t in all_]; a, b = all_[-1]['screen'][0], all_[-1]['screen'][2]
    open(out, 'w').write(f"export const {shape}: Shots = {{\n  w: {W},\n  h: {H},\n  marks: [\n"+''.join('    '+', '.join(rows[i:i+4])+',\n' for i in range(0, N, 4))+f"  ],\n  screen: [{', '.join(map(f, (*a, *b)))}],\n}};\n"); sys.exit()
if want == 'still': pose(0); sc.render.filepath = out; bpy.ops.render.render(write_still=True); sys.exit()
todo = [i for part in ([f'0-{N-1}'] if want == 'all' else want.split(',')) for i in (range(int(part.split('-')[0]), int(part.split('-')[1])+1) if '-' in part else [int(part)])]
for i in todo:
    f = out % i
    if os.path.exists(f) and not os.environ.get('AGAIN'): continue
    pose(i); sc.render.filepath = f; bpy.ops.render.render(write_still=True); print('did', i, flush=True)
