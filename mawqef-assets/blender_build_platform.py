import bpy, math, os
bpy.ops.wm.read_factory_settings(use_empty=True)
OUT='/tmp/kit2'; objs=[]
def mat(name,rgb,rough=0.85,metal=0.0):
    m=bpy.data.materials.new(name); m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*rgb,1)
    b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; return m
def mattex(name,path,scale=(1,1)):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree
    b=nt.nodes['Principled BSDF']; t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(path); t.image.pack()
    mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(scale[0],scale[1],1)
    tc=nt.nodes.new('ShaderNodeTexCoord')
    nt.links.new(tc.outputs['UV'],mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'],t.inputs['Vector'])
    nt.links.new(t.outputs['Color'],b.inputs['Base Color']); b.inputs['Roughness'].default_value=0.9
    return m
PAVE=mattex('paving','/tmp/kit/tex_paving.png',(13,3))
KERB=mattex('kerbpaint','/tmp/kit/tex_kerb.png',(14,1))
CONC=mat('conc_dark',(0.42,0.40,0.37),0.9)
DARK=mat('dark',(0.10,0.10,0.11),0.85)
STEEL=mat('steel',(0.32,0.32,0.33),0.55,0.7)

def bev(o,w=0.02,seg=3):
    m=o.modifiers.new('b','BEVEL'); m.width=w; m.segments=seg; m.limit_method='ANGLE'; m.angle_limit=0.55
    try: o.modifiers.new('wn','WEIGHTED_NORMAL')
    except Exception: pass
    bpy.context.view_layer.objects.active=o
    try: bpy.ops.object.shade_smooth()
    except Exception: pass
def box(sz,loc,m,b=0.02,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot)
    o=bpy.context.object; o.scale=sz; o.data.materials.append(m)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); bev(o,b); objs.append(o); return o
def cyl(r,h,loc,m,b=0.01,rot=(0,0,0),v=16):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=loc,rotation=rot,vertices=v)
    o=bpy.context.object; o.data.materials.append(m); bev(o,b); objs.append(o); return o

L,W,Hh=18.0,3.6,0.18
# NOTE: box(sz) takes (x, y=depth, z=height) in Blender axes, z is up.
box((L,W,Hh),(0,0,Hh/2),PAVE,0.025)
box((L,W+0.06,0.22),(0,W/2,0.11),CONC,0.02)
box((L-0.3,0.10,0.02),(0,W/2+0.03,0.11),KERB,0.004)
box((0.55,0.55,0.03),(-3.2,0.05,Hh+0.002),DARK,0.006)
for i in range(6):
    box((0.46,0.045,0.02),(-3.2,0.05-0.24+i*0.095,Hh+0.01),STEEL,0.002)
cyl(0.32,0.03,(4.6,0.0,Hh+0.005),DARK,0.004,v=20)
cyl(0.30,0.032,(4.6,0.0,Hh+0.006),STEEL,0.004,v=20)
box((1.4,0.9,0.02),(-6.5,0.0,Hh+0.002),CONC,0.01)
box((0.9,0.6,0.02),(2.0,0.2,Hh+0.002),CONC,0.01)
for o in objs: o.select_set(True)
bpy.context.view_layer.objects.active=objs[0]
bpy.ops.object.join(); o=bpy.context.object; o.name='kit_platform'; o.location=(0,0,0)
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,'kit_platform.glb'),export_format='GLB',
                          use_selection=True,export_apply=True,export_yup=True)
print('EXPORT platform faces', len(o.data.polygons))
