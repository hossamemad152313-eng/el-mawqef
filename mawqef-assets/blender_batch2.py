import bpy, sys, os, random
OUT='/tmp/chars2'
os.makedirs(OUT, exist_ok=True)
random.seed(11)
# slot: gender, skin, garment, garment colour (muted street palette), hair, hair colour, shoes
PLAN=[
 (1,'young african male','Male casualsuit02',(0.21,0.32,0.43),'Short02',(0.11,0.10,0.09),'Shoes02'),
 (1,'middleage african male','Male worksuit01',(0.14,0.18,0.27),'Short01',(0.09,0.08,0.07),'Shoes04'),
 (1,'old african male','Male casualsuit05',(0.78,0.72,0.60),'Short04',(0.55,0.55,0.55),'Shoes01'),
 (1,'young african male','Male casualsuit04',(0.55,0.23,0.20),'Short03',(0.12,0.10,0.09),'Shoes03'),
 (1,'middleage african male','Male casualsuit01',(0.43,0.43,0.43),'Afro01',(0.09,0.08,0.07),'Shoes05'),
 (1,'old african male','Male casualsuit06',(0.42,0.42,0.29),'Short01',(0.60,0.60,0.60),'Shoes06'),
 (0,'young african female','Male casualsuit02',(0.30,0.22,0.28),'Long01',(0.12,0.10,0.09),'Shoes01'),
 (0,'middleage african female','Male casualsuit05',(0.85,0.83,0.80),'Ponytail01',(0.10,0.09,0.08),'Shoes02'),
 (0,'old african female','Male casualsuit06',(0.35,0.24,0.17),'Long01',(0.55,0.55,0.56),'Shoes03'),
 (0,'young african female','Male casualsuit03',(0.25,0.35,0.30),'Ponytail01',(0.11,0.10,0.09),'Shoes04'),
 (1,'young african male','Male casualsuit03',(0.85,0.83,0.80),'Short02',(0.12,0.10,0.09),'Shoes05'),
 (0,'middleage african female','Male casualsuit04',(0.30,0.36,0.45),'Long01',(0.10,0.09,0.08),'Shoes06'),
]
def find(lst,key):
    for k in lst:
        if key.lower()==k.lower(): return lst[k]['full_path']
    for k in lst:
        if key.lower() in k.lower(): return lst[k]['full_path']
    return None
def flat_mat(name, rgb, rough=0.85):
    m=bpy.data.materials.get(name)
    if m: return m
    m=bpy.data.materials.new(name); m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*rgb,1); b.inputs['Roughness'].default_value=rough
    return m
ONLY=os.environ.get('ONLY','')
for i,(g,skin,cloth,ccol,hair,hcol,shoe) in enumerate(PLAN):
    if ONLY and str(i) not in ONLY.split(','): continue
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.preferences.addon_enable(module='bl_ext.blender_org.mpfb')
    from bl_ext.blender_org.mpfb.services.assetservice import AssetService as A
    A.update_all_asset_lists()
    CL=A.get_asset_list('clothes'); SK=A.get_asset_list('skins','mhmat'); HR=A.get_asset_list('hair')
    h=None
    for attempt in range(8):
        bpy.ops.mpfb.create_random_human()
        cand=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.get('MhObjectType')=='Basemesh']
        if not cand: continue
        gg=cand[0].get('MPFB_HUM_gender',0.5)
        if (gg>0.5)==(g==1): h=cand[0]; break
        for o in list(bpy.context.scene.objects):
            if o.type in ('MESH','ARMATURE'): bpy.data.objects.remove(o, do_unlink=True)
    if not h: print('SKIP',i); continue
    for o in list(bpy.context.scene.objects):
        if o.type=='MESH' and o.get('MhObjectType') in ('Clothes','Hair'):
            bpy.data.objects.remove(o, do_unlink=True)
    bpy.ops.object.select_all(action='DESELECT'); h.select_set(True); bpy.context.view_layer.objects.active=h
    sp=find(SK,skin)
    if sp: bpy.ops.mpfb.load_library_skin(filepath=sp)
    bpy.ops.object.select_all(action='DESELECT'); h.select_set(True); bpy.context.view_layer.objects.active=h
    bpy.ops.mpfb.add_standard_rig()
    loaded=[]
    for nm,col in ((cloth,ccol),(shoe,(0.12,0.11,0.10))):
        p=find(CL,nm)
        if not p: continue
        try:
            bpy.ops.mpfb.load_library_clothes(filepath=p)
            loaded.append((nm,col))
        except Exception as e: print('CLOTH_ERR',i,nm,e)
    hp=find(HR,hair)
    if hp:
        try: bpy.ops.mpfb.load_library_clothes(filepath=hp)
        except Exception as e: print('HAIR_ERR',i,e)
    # plain fabric textures (no logos) and dark hair, keeping each material's normal/roughness
    import random as _r
    def fabric(name,rgb,n=512):
        rgb=tuple(min(1.0,max(0.0,c)) for c in rgb)
        img=bpy.data.images.new(name,n,n,alpha=False)
        px=[0.0]*(n*n*4)
        for j in range(n*n):
            v=0.88+0.24*((j*2654435761)%1000)/1000.0
            px[j*4]=rgb[0]*v; px[j*4+1]=rgb[1]*v; px[j*4+2]=rgb[2]*v; px[j*4+3]=1.0
        img.pixels=px; img.file_format='JPEG'; img.pack()
        return img
    for o in bpy.context.scene.objects:
        if o.type!='MESH': continue
        t=o.get('MhObjectType')
        if t not in ('Clothes','Hair'): continue
        col=(0.12,0.11,0.10)
        if t=='Clothes':
            for nm,c in loaded:
                if nm.lower().replace(' ','_')[:7] in o.name.lower(): col=c
        else:
            col=hcol
        for m in o.data.materials:
            if not m or not m.use_nodes: continue
            nt=m.node_tree; bsdf=None
            for nd in nt.nodes:
                if nd.type=='BSDF_PRINCIPLED': bsdf=nd
            if not bsdf: continue
            if t=='Clothes':
                img=fabric('fab_%d_%s'%(i,o.name[-8:]),col)
                tex=nt.nodes.new('ShaderNodeTexImage'); tex.image=img
                nt.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
            else:
                src=None
                for nd in nt.nodes:
                    if nd.type=='TEX_IMAGE': src=nd
                mix=nt.nodes.new('ShaderNodeMixRGB'); mix.blend_type='MULTIPLY'
                mix.inputs['Fac'].default_value=1.0; mix.inputs['Color2'].default_value=(*col,1)
                if src: nt.links.new(src.outputs['Color'], mix.inputs['Color1'])
                nt.links.new(mix.outputs['Color'], bsdf.inputs['Base Color'])
    # relaxed A-pose: swing the upper arms down about the world Y axis
    import mathutils
    rig=[o for o in bpy.context.scene.objects if o.type=='ARMATURE']
    if rig:
        rig=rig[0]
        bpy.context.view_layer.objects.active=rig
        bpy.ops.object.mode_set(mode='POSE')
        for side,ang in (('L',-0.62),('R',0.62)):
            pb=rig.pose.bones.get('upperarm01.'+side)
            if not pb: continue
            R=mathutils.Matrix.Rotation(ang,4,'Y')
            pb.matrix = R @ pb.matrix
            bpy.context.view_layer.update()
        bpy.ops.object.mode_set(mode='OBJECT')
    # NOTE: no decimation. Removing the body's shape keys reverts it to the base mesh and
    # breaks the garment fit (skin through sleeves, hands out of cuffs), so the body is left
    # intact until a proper bake-then-decimate pass exists.
    # textures to 512
    for img in bpy.data.images:
        if img.size[0]>512:
            img.scale(512,512)
            img.file_format='JPEG'
    # feet on the ground: shift the whole rig
    meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
    mnz=min((o.matrix_world @ v.co).z for o in meshes for v in o.data.vertices)
    for o in bpy.context.scene.objects:
        if o.parent is None: o.location.z -= mnz
    objs=[o for o in bpy.context.scene.objects if o.type in ('MESH','ARMATURE')]
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    path=os.path.join(OUT,'c%02d.glb'%i)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True,
                              export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6,
                              export_image_format='JPEG')
    tris=sum(len(o.data.polygons) for o in objs if o.type=='MESH')
    print('CHAR %02d %-22s tris=%d kb=%d'%(i,cloth,tris,os.path.getsize(path)//1024))
