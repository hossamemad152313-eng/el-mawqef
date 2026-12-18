import bpy, math, sys, os
from mathutils import Vector
src=sys.argv[sys.argv.index('--')+1]; out=sys.argv[sys.argv.index('--')+2]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples = 24; sc.cycles.use_denoising=True
import os as _o
RES=int(_o.environ.get('RES','900'))
sc.render.resolution_x=RES; sc.render.resolution_y=RES
sc.cycles.samples=int(_o.environ.get('SPP','16'))
w=bpy.data.worlds.new('W'); sc.world=w; w.use_nodes=True
bg=w.node_tree.nodes['Background']; bg.inputs['Color'].default_value=(0.55,0.56,0.58,1); bg.inputs['Strength'].default_value=1.1
bpy.ops.mesh.primitive_plane_add(size=60, location=(0,0,0))
fl=bpy.context.object
m=bpy.data.materials.new('floor'); m.use_nodes=True
b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(0.32,0.32,0.34,1); b.inputs['Roughness'].default_value=0.9
fl.data.materials.append(m)
def area(loc,rot,size,power):
    bpy.ops.object.light_add(type='AREA', location=loc, rotation=rot)
    L=bpy.context.object; L.data.size=size; L.data.energy=power
area((2.2,-3.2,3.6),(math.radians(55),0,math.radians(35)),3,420)
area((-3,-2,2.4),(math.radians(70),0,math.radians(-55)),4,180)
area((0,3.5,3),(math.radians(-60),0,0),4,150)
bpy.ops.import_scene.gltf(filepath=src)
objs=[o for o in sc.objects if o.type=='MESH' and o.name!='Plane']
bb=[o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
mnz=min(v.z for v in bb); top=max(v.z for v in bb)
cx=sum(v.x for v in bb)/len(bb); cy=sum(v.y for v in bb)/len(bb)
fl.location.z = 0.0

h=top-mnz; ctr=Vector((cx,cy,mnz+h*0.50))
bpy.ops.object.camera_add(); cam=bpy.context.object; sc.camera=cam; cam.data.lens=50
r=max(h*1.45,2.1)
cam.location=ctr+Vector((r*0.42,-r*0.92,0))
d=ctr-cam.location; cam.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
sc.render.filepath=out
bpy.ops.render.render(write_still=True)
tris=sum(len(o.data.polygons) for o in objs)
print('RENDERED', out, 'tris', tris, 'h=%.2f'%h)
