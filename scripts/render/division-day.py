# The Studio plane and Intelligence tree for the white theme (public/images/divisions/*-day.webp).
# pip install bpy; python3 division-day.py <plane|tree> <samples> <width> <out.png>, then convert to WebP keeping alpha.
import bpy,sys,math,random
from mathutils import Vector,Euler
which,spp,W,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
sc.render.engine='CYCLES'; sc.cycles.samples=spp; sc.cycles.use_denoising=True; sc.cycles.max_bounces=6
sc.render.resolution_x=W; sc.render.resolution_y=W*3//4; sc.render.filepath=out; sc.render.image_settings.file_format='PNG'
sc.view_settings.view_transform='Standard'; sc.view_settings.exposure=0
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.93,.955,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.42
def mat(n,c,r=.5,m=0,e=None,es=0,tr=0):
    M=bpy.data.materials.new(n); M.use_nodes=True; b=M.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m
    if e: b.inputs['Emission Color'].default_value=(*e,1); b.inputs['Emission Strength'].default_value=es
    if tr: b.inputs['Transmission Weight'].default_value=tr
    return M
def box(loc,size,m,bev=.02,seg=3,parent=None,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=bpy.context.object; o.scale=size; bpy.ops.object.transform_apply(location=False,rotation=False)
    if bev: q=o.modifiers.new('b','BEVEL'); q.width=bev; q.segments=seg
    o.data.materials.append(m); o.parent=parent; return o
def area(loc,to,size,power,col=(1,1,1)):
    d=bpy.data.lights.new('a','AREA'); d.size=size; d.energy=power; d.color=col; o=bpy.data.objects.new('a',d); sc.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
# a shadow catcher over white: the floor is the page
bpy.ops.mesh.primitive_plane_add(size=60); fl=bpy.context.object; fl.is_shadow_catcher=True
sc.render.film_transparent=True; sc.render.image_settings.color_mode='RGBA'
silver=mat('silver',(.80,.82,.86),.28,.85); white=mat('paper',(.97,.98,1),.75,0,(.9,.94,1),.2); keym=mat('key',(.20,.22,.27),.5); deck=mat('deck',(.70,.73,.78),.35,.8)
red=mat('red',(.85,.03,.03),.4,0,(1,.06,.05),2.2); blue=mat('blue',(.03,.14,.75),.3,0,(.04,.2,1),.9)
R=random.Random(9)
if which=='plane':
    box((0,0,.06),(3.5,2.35,.11),silver,.05)
    box((0,.28,.118),(3.05,1.12,.006),deck,.0)
    for r in range(5):
        for c in range(14): box((-1.4+c*.2155,.72-r*.215,.128),(.185,.18,.022),keym,.012,2)
    box((0,-.72,.118),(1.15,.68,.006),mat('pad',(.75,.78,.83),.3,.6),.0)
    hinge=bpy.data.objects.new('h',None); sc.collection.objects.link(hinge); hinge.location=(0,1.16,.1); hinge.rotation_euler=(math.radians(-16),0,0)
    box((0,0,1.12),(3.5,.07,2.25),silver,.045,3,hinge)
    scr=bpy.data.materials.new('scr'); scr.use_nodes=True; nt=scr.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.12
    tc=nt.nodes.new('ShaderNodeTexCoord'); sx=nt.nodes.new('ShaderNodeSeparateXYZ'); cr=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'],sx.inputs[0]); nt.links.new(sx.outputs[2],cr.inputs[0]); cr.color_ramp.elements[0].color=(.62,.75,1,1); cr.color_ramp.elements[1].color=(.05,.16,.62,1)
    nt.links.new(cr.outputs[0],b.inputs['Base Color']); nt.links.new(cr.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.55
    box((0,-.04,1.13),(3.32,.012,2.06),scr,0,1,hinge)
    # the plane, folded from one sheet: nose, two wings, a keel
    N=Vector((-.95,-.2,3.45)); T=Vector((.25,.3,.72))
    ax=(N-T).normalized(); side=ax.cross(Vector((.35,-1,.25))).normalized(); up=side.cross(ax).normalized()
    L=(N-T).length
    foldL=T+side*.17+up*.30; foldR=T-side*.17+up*.30; keel=T-up*.42+ax*.25
    wl=T+side*1.75+up*.62+ax*.25; wr=T-side*1.62+up*.50+ax*.15
    vs=[N,wl,foldL,keel,foldR,wr]; me=bpy.data.meshes.new('p'); me.from_pydata([tuple(v) for v in vs],[],[(0,1,2),(0,2,3),(0,3,4),(0,4,5)]); me.update()
    o=bpy.data.objects.new('p',me); sc.collection.objects.link(o); o.data.materials.append(white); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.014
    def tube(a,b,r,m):
        cu=bpy.data.curves.new('c','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; s=cu.splines.new('POLY'); s.points.add(1); s.points[0].co=(*a,1); s.points[1].co=(*b,1); oo=bpy.data.objects.new('c',cu); sc.collection.objects.link(oo); oo.data.materials.append(m)
    tube(N.lerp(foldL,.12)+up*.012,foldL+up*.012,.012,red); tube(N.lerp(foldR,.12)+up*.012,foldR+up*.012,.012,red)
    cam_at,cam_to=(-3.4,-8.6,4.1),(.05,.2,1.35); lens=47
else:
    box((0,0,.09),(3.1,3.1,.16),white,.05); box((0,0,.2),(2.0,2.0,.08),silver,.03); box((0,0,.26),(1.15,1.15,.06),mat('core',(.05,.17,.62),.25,.2,(.05,.22,1),.35),.03)
    gold=mat('pin',(.55,.62,.75),.3,.9)
    for i in range(12):
        for sx,sy in((1,0),(-1,0),(0,1),(0,-1)):
            t=-.88+i*.16; x,y=(sx*1.12,t) if sx else (t,sy*1.12); box((x,y,.18),(.22 if sx else .06,.06 if sx else .22,.03),gold,.008,1)
    for i in range(16):
        a=i/16*2*math.pi; 
    tm=mat('trace',(.035,.12,.62),.3,.15); tm2=mat('trace2',(.30,.42,.74),.3,.4); wn=mat('wn',(.95,.96,1),.3)
    cu={}
    for k,m in(('a',tm),('b',tm2)):
        c=bpy.data.curves.new(k,'CURVE'); c.dimensions='3D'; c.bevel_depth=1; c.bevel_resolution=2; c.use_fill_caps=True; o=bpy.data.objects.new(k,c); sc.collection.objects.link(o); o.data.materials.append(m); cu[k]=c
    nodes=[]
    def branch(p,d,l,r,depth):
        # circuit limbs: straight runs with clipped bends
        pts=[p]; q=p
        for s in range(3):
            dd=(d+Vector((R.uniform(-.34,.34),R.uniform(-.34,.34),R.uniform(-.1,.26)))).normalized(); q=q+dd*l/3; pts.append(q.copy()); d=(d*.55+dd*.45).normalized()
        s=cu['a' if R.random()<.72 else 'b'].splines.new('POLY'); s.points.add(3)
        for i,v in enumerate(pts): s.points[i].co=(*v,1); s.points[i].radius=r*(1-.12*i)
        if depth==0 or l<.22: nodes.append((q,r)); return
        if depth<5 and R.random()<.4: nodes.append((q,r))
        n=2 if R.random()<.55 else 3
        for i in range(n):
            a=R.uniform(0,6.28); sp=R.uniform(.42,.85); perp=d.orthogonal().normalized(); perp.rotate(__import__('mathutils').Quaternion(d,a+i*6.28/n))
            nd=(d+perp*sp+Vector((0,0,.12))).normalized(); branch(q,nd,l*R.uniform(.70,.84),r*.66,depth-1)
    # one trunk, then five limbs out of its top
    t0=Vector((0,0,.26)); t1=Vector((.05,-.02,.85)); t2=Vector((-.02,.03,1.3))
    sp=cu['a'].splines.new('POLY'); sp.points.add(2)
    for i,(v,rr) in enumerate(((t0,.15),(t1,.115),(t2,.10))): sp.points[i].co=(*v,1); sp.points[i].radius=rr
    for i in range(5):
        a=i/5*6.28+.3; branch(t1.lerp(t2,.35+.16*i),Vector((.62*math.cos(a),.62*math.sin(a),1)).normalized(),.92,.066,5)
    meshes=[]
    for m in (blue,wn,red):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=1,location=(0,0,-50)); q=bpy.context.object; q.data.materials.append(m); bpy.ops.object.shade_smooth(); meshes.append(q.data)
    R.shuffle(nodes); nodes=nodes[:900]
    for p,r in nodes:
        k=R.random(); o=bpy.data.objects.new('n',meshes[0 if k<.45 else 1 if k<.94 else 2]); o.location=p; o.scale=(R.uniform(.026,.052),)*3; sc.collection.objects.link(o)
    print('nodes',len(nodes))
    cam_at,cam_to=(-2.8,-9.6,4.0),(0,0,1.95); lens=46
area((-5,-4,8),(0,0,1),4,330); area((6,-3,4),(0,0,1.5),4,55,(.72,.84,1)); area((1,6,6),(0,0,1.5),4,120)
c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); o.location=cam_at; o.rotation_euler=(Vector(cam_to)-Vector(cam_at)).to_track_quat('-Z','Y').to_euler(); sc.camera=o
bpy.ops.render.render(write_still=True)
