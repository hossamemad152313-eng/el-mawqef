import bpy, math, os, sys
from mathutils import Vector
OUT='/downloads'
NAMES=sys.argv[sys.argv.index('--')+1:]
def studio():
    sc=bpy.context.scene
    sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=20; sc.cycles.use_denoising=True
    sc.render.resolution_x=900; sc.render.resolution_y=900
    sc.render.image_settings.file_format='PNG'
    w=bpy.data.worlds.new('W'); sc.world=w; w.use_nodes=True
    bg=w.node_tree.nodes['Background']; bg.inputs['Color'].default_value=(0.82,0.83,0.85,1); bg.inputs['Strength'].default_value=1.0
    bpy.ops.mesh.primitive_plane_add(size=300, location=(0,0,0))
    fl=bpy.context.object
    m=bpy.data.materials.new('floor'); m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(0.80,0.80,0.81,1); b.inputs['Roughness'].default_value=0.95
    fl.data.materials.append(m)
    def area(loc,rot,size,power):
        bpy.ops.object.light_add(type='AREA', location=loc, rotation=rot)
        L=bpy.context.object; L.data.size=size; L.data.energy=power; return L
    area((3,-4,5),(math.radians(55),0,math.radians(35)),5,500)
    area((-4,-3,3),(math.radians(70),0,math.radians(-55)),6,220)
    area((0,5,4),(math.radians(-60),0,0),6,180)
    return sc
for n in NAMES:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=studio()
    bpy.ops.import_scene.gltf(filepath='/tmp/chars/%s.glb'%n)
    # drop to floor, centre
    objs=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.name!='Plane']
    bb=[o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
    mnz=min(v.z for v in bb); cx=sum(v.x for v in bb)/len(bb); cy=sum(v.y for v in bb)/len(bb)
    top=max(v.z for v in bb)
    for o in objs: o.location.z -= mnz
    h=top-mnz
    ctr=Vector((cx,cy,h*0.52))
    bpy.ops.object.camera_add()
    cam=bpy.context.object; sc.camera=cam; cam.data.lens=55
    r=max(h*1.9,2.6)
    cam.location=ctr+Vector((r*0.62,-r*0.95,h*0.12))
    d=ctr-cam.location; cam.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=os.path.join(OUT,'char-%s.png'%n)
    bpy.ops.render.render(write_still=True)
    print('RENDER char',n,'h=%.2f'%h)
