import bpy, math, os, sys
from mathutils import Vector
OUT='/downloads'
ARGS=sys.argv[sys.argv.index('--')+1:]

def nodes_for(m, name):
    nt=m.node_tree
    img=None
    for nd in nt.nodes:
        if nd.type=='TEX_IMAGE' and nd.image: img=nd.image
    nt.nodes.clear()
    out=nt.nodes.new('ShaderNodeOutputMaterial')
    bsdf=nt.nodes.new('ShaderNodeBsdfPrincipled')
    nt.links.new(bsdf.outputs['BSDF'], out.inputs['Surface'])
    def tex(kind, scale, detail=6):
        t=nt.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale; t.inputs['Detail'].default_value=detail; return t
    def ramp(a,b,lo=0.35,hi=0.65):
        r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=lo; r.color_ramp.elements[0].color=(*a,1)
        r.color_ramp.elements[1].position=hi; r.color_ramp.elements[1].color=(*b,1); return r
    def mix(a,b,fac):
        mx=nt.nodes.new('ShaderNodeMixRGB'); mx.blend_type='MIX'; mx.inputs['Fac'].default_value=fac
        mx.inputs['Color1'].default_value=(*a,1); mx.inputs['Color2'].default_value=(*b,1); return mx
    n=name.lower()
    if 'advert' in n or 'route' in n or 'paving' in n or 'kerbpaint' in n:
        # keep the image that the GLB already carries
        if img:
            t=nt.nodes.new('ShaderNodeTexImage'); t.image=img
            nt.links.new(t.outputs['Color'], bsdf.inputs['Base Color'])
        bsdf.inputs['Roughness'].default_value=0.85
        if 'kerbpaint' in n: bsdf.inputs['Roughness'].default_value=0.7
        return
    if 'wood' in n:
        w=nt.nodes.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value=14; w.inputs['Distortion'].default_value=6
        r=ramp((0.18,0.10,0.05),(0.42,0.27,0.14),0.25,0.8)
        nt.links.new(w.outputs['Fac'], r.inputs['Fac']); nt.links.new(r.outputs['Color'], bsdf.inputs['Base Color'])
        bsdf.inputs['Roughness'].default_value=0.75
        return
    if 'roof' in n:
        t=tex(40,8); r=ramp((0.22,0.24,0.23),(0.34,0.36,0.34),0.3,0.7)
        nt.links.new(t.outputs['Fac'], r.inputs['Fac']); nt.links.new(r.outputs['Color'], bsdf.inputs['Base Color'])
        bsdf.inputs['Metallic'].default_value=0.6; bsdf.inputs['Roughness'].default_value=0.5
        return
    if 'steel' in n or 'metal' in n:
        t=tex(60,8); r=ramp((0.24,0.24,0.26),(0.55,0.55,0.57),0.3,0.7)
        nt.links.new(t.outputs['Fac'], r.inputs['Fac']); nt.links.new(r.outputs['Color'], bsdf.inputs['Base Color'])
        bsdf.inputs['Metallic'].default_value=0.85; bsdf.inputs['Roughness'].default_value=0.42
        return
    if 'paint_green' in n:
        base=(0.055,0.135,0.085)
        t=tex(24,10); r=ramp(base,(0.075,0.17,0.105),0.35,0.7)
        nt.links.new(t.outputs['Fac'], r.inputs['Fac'])
        # rust: voronoi-ish streaks
        v=nt.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=26
        mr=ramp((0.0,0.0,0.0),(0.40,0.17,0.07),0.70,0.88)
        nt.links.new(v.outputs['Distance'], mr.inputs['Fac'])
        mx=nt.nodes.new('ShaderNodeMixRGB'); mx.blend_type='MIX'; mx.inputs['Fac'].default_value=0.22
        nt.links.new(r.outputs['Color'], mx.inputs['Color1']); nt.links.new(mr.outputs['Color'], mx.inputs['Color2'])
        nt.links.new(mx.outputs['Color'], bsdf.inputs['Base Color'])
        # edge wear
        geo=nt.nodes.new('ShaderNodeNewGeometry'); p=nt.nodes.new('ShaderNodeMapRange')
        p.inputs['From Min'].default_value=0.58; p.inputs['From Max'].default_value=0.66
        nt.links.new(geo.outputs['Pointiness'], p.inputs['Value'])
        wear=nt.nodes.new('ShaderNodeMixRGB'); wear.blend_type='MIX'; wear.inputs['Color2'].default_value=(0.22,0.24,0.20,1)
        nt.links.new(p.outputs['Result'], wear.inputs['Fac']); nt.links.new(mx.outputs['Color'], wear.inputs['Color1'])
        nt.links.new(wear.outputs['Color'], bsdf.inputs['Base Color'])
        bsdf.inputs['Metallic'].default_value=0.25; bsdf.inputs['Roughness'].default_value=0.55
        return
    # concrete / dark / plastic / default
    t=tex(18,12); r=ramp((0.21,0.205,0.19),(0.36,0.35,0.33),0.3,0.7)
    nt.links.new(t.outputs['Fac'], r.inputs['Fac'])
    t2=tex(3.2,4); r2=ramp((0.0,0.0,0.0),(0.30,0.28,0.25),0.5,0.85)
    nt.links.new(t2.outputs['Fac'], r2.inputs['Fac'])
    mx=nt.nodes.new('ShaderNodeMixRGB'); mx.blend_type='MULTIPLY'; mx.inputs['Fac'].default_value=0.22
    nt.links.new(r.outputs['Color'], mx.inputs['Color1']); nt.links.new(r2.outputs['Color'], mx.inputs['Color2'])
    nt.links.new(mx.outputs['Color'], bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value=0.9
    geo=nt.nodes.new('ShaderNodeNewGeometry'); p=nt.nodes.new('ShaderNodeMapRange')
    p.inputs['From Min'].default_value=0.5; p.inputs['From Max'].default_value=0.58
    nt.links.new(geo.outputs['Pointiness'], p.inputs['Value'])
    dark=nt.nodes.new('ShaderNodeMixRGB'); dark.blend_type='MULTIPLY'; dark.inputs['Fac'].default_value=0.0
    nt.links.new(p.outputs['Result'], dark.inputs['Fac']); nt.links.new(mx.outputs['Color'], dark.inputs['Color1'])
    dark.inputs['Color2'].default_value=(0.55,0.53,0.5,1)
    nt.links.new(dark.outputs['Color'], bsdf.inputs['Base Color'])

def setup(backdrop=0.35):
    sc=bpy.context.scene
    sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=12; sc.cycles.use_denoising=True
    sc.render.resolution_x=1200; sc.render.resolution_y=1200
    sc.render.image_settings.file_format='PNG'
    w=bpy.data.worlds.new('W'); sc.world=w; w.use_nodes=True
    bg=w.node_tree.nodes['Background']; bg.inputs['Color'].default_value=(backdrop,backdrop,backdrop*1.05,1); bg.inputs['Strength'].default_value=1.2
    bpy.ops.mesh.primitive_plane_add(size=400, location=(0,0,0))
    fl=bpy.context.object; fl.name='Floor'
    m=bpy.data.materials.new('floor'); m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(0.30,0.30,0.32,1); b.inputs['Roughness'].default_value=0.95
    fl.data.materials.append(m)
    def area(loc,rot,size,power):
        bpy.ops.object.light_add(type='AREA', location=loc, rotation=rot)
        L=bpy.context.object; L.data.size=size; L.data.energy=power; return L
    area((5,-6,8),(math.radians(48),0,math.radians(40)),7,1400)
    area((-7,-4,5),(math.radians(62),0,math.radians(-52)),8,500)
    area((0,8,6),(math.radians(-52),0,0),8,420)
    return sc

for spec in ARGS:
    name=spec.split(':')[0]; side=spec.split(':')[1] if ':' in spec else 'front'
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=setup()
    bpy.ops.import_scene.gltf(filepath='/tmp/kit2/%s.glb'%name)
    objs=[o for o in sc.objects if o.type=='MESH' and o.name!='Floor']
    for o in objs:
        for i,m in enumerate(o.data.materials):
            if m and m.use_nodes: nodes_for(m, m.name)
    bb=[o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
    mn=Vector((min(v.x for v in bb),min(v.y for v in bb),min(v.z for v in bb)))
    mx=Vector((max(v.x for v in bb),max(v.y for v in bb),max(v.z for v in bb)))
    for o in objs: o.location.z -= mn.z
    ctr=(mn+mx)/2; ctr.z-=mn.z
    dim=max((mx-mn).x,(mx-mn).y,(mx-mn).z)
    if name=='kit_balcony':
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0.02, (mx.z-mn.z)*0.5))
        wb=bpy.context.object; wb.scale=(3.2,0.28,(mx.z-mn.z)*1.1)
        wm=bpy.data.materials.new('wall'); wm.use_nodes=True
        wb.data.materials.append(wm); nodes_for(wm,'concrete')
    bpy.ops.object.camera_add(); cam=bpy.context.object; sc.camera=cam; cam.data.lens=60
    r=max(dim*1.45,0.55)
    if name=='kit_platform':
        cam.location=ctr+Vector((-13.0,17.0,8.0)); cam.data.lens=50
    elif side=='back' or name in ('kit_balcony','kit_ac','kit_dish'):
        cam.location=ctr+Vector((-r*0.80,r*1.05,r*0.55))
    else:
        cam.location=ctr+Vector((r*0.85,-r*1.05,r*0.5))
    d=ctr-cam.location; cam.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=os.path.join(OUT,'%s.png'%name.replace('kit_','kit-'))
    bpy.ops.render.render(write_still=True)
    print('RENDER',name)
