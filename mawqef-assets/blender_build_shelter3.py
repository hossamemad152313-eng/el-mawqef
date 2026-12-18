import bpy, math, os
bpy.ops.wm.read_factory_settings(use_empty=True)
OUT='/tmp/kit2'
objs=[]

def mat(name,rgb,rough=0.7,metal=0.0):
    m=bpy.data.materials.new(name); m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*rgb,1)
    b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; return m
def mattex(name,path):
    m=bpy.data.materials.new(name); m.use_nodes=True
    nt=m.node_tree; b=nt.nodes['Principled BSDF']
    t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(path)
    t.image.pack(); nt.links.new(t.outputs['Color'],b.inputs['Base Color'])
    b.inputs['Roughness'].default_value=0.85; return m

GREEN=mat('paint_green',(0.055,0.115,0.075),0.55,0.25)
GREEN2=mat('paint_green2',(0.075,0.145,0.095),0.6,0.2)
STEEL=mat('steel',(0.30,0.30,0.31),0.5,0.8)
ROOF=mat('roof',(0.26,0.28,0.27),0.55,0.5)
WOOD=mat('wood',(0.42,0.30,0.18),0.8)
AD=mattex('advert','/tmp/kit/tex_advert.png')
RB=mattex('route','/tmp/kit/tex_route.png')

def bev(o,w=0.012,seg=3):
    m=o.modifiers.new('b','BEVEL'); m.width=w; m.segments=seg; m.limit_method='ANGLE'; m.angle_limit=0.55
    try: o.modifiers.new('wn','WEIGHTED_NORMAL')
    except Exception: pass
    bpy.context.view_layer.objects.active=o
    try: bpy.ops.object.shade_smooth()
    except Exception: pass
def box(sz,loc,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot)
    o=bpy.context.object; o.scale=sz; o.data.materials.append(m)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); bev(o); objs.append(o); return o
def cyl(r,h,loc,m,rot=(0,0,0),v=10):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=loc,rotation=rot,vertices=v)
    o=bpy.context.object; o.data.materials.append(m); bev(o,0.008,2); objs.append(o); return o
def plane(sz,loc,rot,m):
    bpy.ops.mesh.primitive_plane_add(size=1,location=loc,rotation=rot)
    o=bpy.context.object; o.scale=(sz[0],sz[1],1); o.data.materials.append(m)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); objs.append(o); return o

W,D,H=4.2,2.2,2.5
# 6 posts, 80mm square, with base plates
xs=[-W/2+0.09,-W/6, W/6, W/2-0.09]
for x in xs:
    for y in(-D/2+0.09,D/2-0.09):
        box((0.08,0.08,H),(x,y,H/2),GREEN)
        box((0.18,0.18,0.02),(x,y,0.01),STEEL)
# roof: single slab sloping back, fascia
rz=H+0.10
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,rz),rotation=(math.radians(-2.2),0,0))
r=bpy.context.object; r.scale=(W+0.5, D+0.45, 0.07); r.data.materials.append(ROOF)
bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); objs.append(r)
box((W+0.52,0.06,0.16),(0,-(D+0.45)/2+0.03,rz-0.10),GREEN)      # front fascia
box((W+0.52,0.05,0.12),(0,(D+0.45)/2-0.03,rz+0.10),GREEN)        # back upstand
# purlins under the roof
for y in(-0.55,0.55):
    box((W+0.1,0.06,0.06),(0,y,rz-0.10),STEEL)
# bays along x: [-2.1..-0.7] advert, [-0.7..0.7] open+bench, [0.7..2.1] route board
# advert panel: back face of the first bay
plane((1.35,1.35),( -1.4, D/2+0.012, 1.45),(math.pi/2,0,math.pi),AD)
box((1.48,0.04,1.48),(-1.4,D/2-0.02,1.45),GREEN2)               # frame behind
# route board bay
plane((1.15,1.35),(1.4, D/2+0.012, 1.55),(math.pi/2,0,math.pi),RB)
box((1.28,0.04,1.48),(1.4,D/2-0.02,1.55),GREEN2)
# low panels closing the ends and the back of the middle bay
for x in(-2.05,2.05):
    box((0.06,1.6,1.05),(x,0,0.60),GREEN2)
box((1.4,0.06,1.1),(0,D/2-0.05,0.62),GREEN2)
# bench in the open bay
box((1.25,0.42,0.06),(0,0.35,0.45),WOOD)
box((1.25,0.06,0.30),(0,0.14,0.62),WOOD)
for x in(-0.5,0.5):
    box((0.05,0.34,0.44),(x,0.35,0.22),STEEL)
# bin at the end
cyl(0.20,0.62,(2.35,0.55,0.31),STEEL,v=12)
cyl(0.22,0.04,(2.35,0.55,0.63),GREEN2,v=12)
# timetable case on a post
cyl(0.03,1.35,(2.45,-0.55,0.68),STEEL,v=8)
box((0.44,0.05,0.58),(2.45,-0.55,1.45),STEEL)
plane((0.38,0.5),(2.45,-0.51,1.45),(math.pi/2,0,0),RB)

for o in objs: o.select_set(True)
bpy.context.view_layer.objects.active=objs[0]
bpy.ops.object.join(); o=bpy.context.object; o.name='kit_shelter'; o.location=(0,0,0)
bpy.ops.object.shade_smooth()
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,'kit_shelter.glb'),export_format='GLB',
                          use_selection=True,export_apply=True,export_yup=True)
print('EXPORT kit_shelter tris', len(o.data.polygons))
