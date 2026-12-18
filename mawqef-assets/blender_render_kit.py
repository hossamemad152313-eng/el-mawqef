import bpy, math, os, sys
from mathutils import Vector
OUT='/downloads'
PIECES=sys.argv[sys.argv.index('--')+1:]

def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)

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
    area((4,-5,7),(math.radians(52),0,math.radians(38)),6,900)
    area((-6,-3,4),(math.radians(65),0,math.radians(-55)),7,320)
    area((0,7,5),(math.radians(-58),0,0),7,260)
    return sc

for name in PIECES:
    clear(); sc=studio()
    bpy.ops.import_scene.gltf(filepath='/tmp/kit2/%s.glb'%name)
    objs=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.name!='Plane']
    bb=[o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
    mn=Vector((min(v.x for v in bb),min(v.y for v in bb),min(v.z for v in bb)))
    mx=Vector((max(v.x for v in bb),max(v.y for v in bb),max(v.z for v in bb)))
    for o in objs: o.location.z -= mn.z
    ctr=(mn+mx)/2; ctr.z-=mn.z
    dim=max((mx-mn).x,(mx-mn).y,(mx-mn).z)
    bpy.ops.object.camera_add()
    cam=bpy.context.object; sc.camera=cam; cam.data.lens=52
    if name=='kit_platform':
        cam.location=Vector((7.5,-9.5,6.0)); cam.data.lens=50
    else:
        r=max(dim*1.35,0.6); cam.location=ctr+Vector((r*0.85,-r*1.05,r*0.62))
    d=ctr-cam.location; cam.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=os.path.join(OUT,'%s.png'%name.replace('kit_','kit-'))
    bpy.ops.render.render(write_still=True)
    print('RENDER',name)
