import bpy, sys, os, random
OUT='/tmp/chars'
random.seed(7)
# slot plan: (gender 0=f 1=m, skin keyword, clothes name, hair name)
PLAN=[
 (1,'young african male','Male casualsuit02','Short02'),
 (1,'middleage african male','Male worksuit01','Short01'),
 (1,'old african male','Male casualsuit05','Short04'),
 (1,'young african male','Male casualsuit04','Short03'),
 (1,'middleage african male','Male casualsuit01','Afro01'),
 (1,'old african male','Male casualsuit06','Short01'),
 (0,'young african female','Female casualsuit01','Long01'),
 (0,'middleage african female','Female casualsuit02','Ponytail01'),
 (0,'old african female','Female casualsuit01','Braid01'),
 (0,'young african female','Female sportsuit01','Bob01'),
 (1,'young african male','Male casualsuit03','Short02'),
 (0,'middleage african female','Female casualsuit02','Bob02'),
]
def find(lst,key):
    for k in lst:
        if key.lower() in k.lower(): return lst[k]['full_path']
    return None
for i,(g,skin,cloth,hair) in enumerate(PLAN):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.preferences.addon_enable(module='bl_ext.blender_org.mpfb')
    from bl_ext.blender_org.mpfb.services.assetservice import AssetService as A
    A.update_all_asset_lists()
    CL=A.get_asset_list('clothes'); SK=A.get_asset_list('skins','mhmat'); HR=A.get_asset_list('hair')
    ok=False
    for attempt in range(6):
        bpy.ops.mpfb.create_random_human()
        h=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.get('MhObjectType')=='Basemesh']
        if not h: continue
        h=h[0]
        gg=h.get('MPFB_HUM_gender',0.5)
        if (gg>0.5)==(g==1): ok=True; break
        for o in list(bpy.context.scene.objects):
            if o.type in ('MESH','ARMATURE') : bpy.data.objects.remove(o, do_unlink=True)
    if not ok: print('SKIP',i); continue
    # strip random clothes/hair
    for o in list(bpy.context.scene.objects):
        if o.type=='MESH' and o.get('MhObjectType') in ('Clothes','Hair'):
            bpy.data.objects.remove(o, do_unlink=True)
    bpy.ops.object.select_all(action='DESELECT')
    h.select_set(True); bpy.context.view_layer.objects.active=h
    sp=find(SK,skin)
    if sp: bpy.ops.mpfb.load_library_skin(filepath=sp)
    bpy.ops.object.select_all(action='DESELECT')
    h.select_set(True); bpy.context.view_layer.objects.active=h
    bpy.ops.mpfb.add_standard_rig()
    cp=find(CL,cloth)
    if cp:
        try: bpy.ops.mpfb.load_library_clothes(filepath=cp)
        except Exception as e: print('CLOTH_ERR',i,e)
    sh=find(CL,'Shoes0%d'%(1+i%6))
    if sh:
        try: bpy.ops.mpfb.load_library_clothes(filepath=sh)
        except Exception as e: print('SHOE_ERR',i,e)
    hp=find(HR,hair)
    if hp:
        try: bpy.ops.mpfb.load_library_clothes(filepath=hp)
        except Exception as e: print('HAIR_ERR',i,e)
    # shrink textures
    for img in bpy.data.images:
        if img.size[0]>1024: img.scale(1024,1024)
    objs=[o for o in bpy.context.scene.objects if o.type in ('MESH','ARMATURE')]
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    path=os.path.join(OUT,'mpfb_%02d.glb'%i)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True)
    tris=sum(len(o.data.polygons) for o in objs if o.type=='MESH')
    print('CHAR %02d %s tris=%d size=%d'%(i,cloth,tris,os.path.getsize(path)))
import bpy, sys, os, random
OUT='/tmp/chars'
random.seed(7)
# slot plan: (gender 0=f 1=m, skin keyword, clothes name, hair name)
PLAN=[
 (1,'young african male','Male casualsuit02','Short02'),
 (1,'middleage african male','Male worksuit01','Short01'),
 (1,'old african male','Male casualsuit05','Short04'),
 (1,'young african male','Male casualsuit04','Short03'),
 (1,'middleage african male','Male casualsuit01','Afro01'),
 (1,'old african male','Male casualsuit06','Short01'),
 (0,'young african female','Female casualsuit01','Long01'),
 (0,'middleage african female','Female casualsuit02','Ponytail01'),
 (0,'old african female','Female casualsuit01','Braid01'),
 (0,'young african female','Female sportsuit01','Bob01'),
 (1,'young african male','Male casualsuit03','Short02'),
 (0,'middleage african female','Female casualsuit02','Bob02'),
]
def find(lst,key):
    for k in lst:
        if key.lower() in k.lower(): return lst[k]['full_path']
    return None
for i,(g,skin,cloth,hair) in enumerate(PLAN):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.preferences.addon_enable(module='bl_ext.blender_org.mpfb')
    from bl_ext.blender_org.mpfb.services.assetservice import AssetService as A
    A.update_all_asset_lists()
    CL=A.get_asset_list('clothes'); SK=A.get_asset_list('skins','mhmat'); HR=A.get_asset_list('hair')
    ok=False
    for attempt in range(6):
        bpy.ops.mpfb.create_random_human()
        h=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.get('MhObjectType')=='Basemesh']
        if not h: continue
        h=h[0]
        gg=h.get('MPFB_HUM_gender',0.5)
        if (gg>0.5)==(g==1): ok=True; break
        for o in list(bpy.context.scene.objects):
            if o.type in ('MESH','ARMATURE') : bpy.data.objects.remove(o, do_unlink=True)
    if not ok: print('SKIP',i); continue
    # strip random clothes/hair
    for o in list(bpy.context.scene.objects):
        if o.type=='MESH' and o.get('MhObjectType') in ('Clothes','Hair'):
            bpy.data.objects.remove(o, do_unlink=True)
    bpy.ops.object.select_all(action='DESELECT')
    h.select_set(True); bpy.context.view_layer.objects.active=h
    sp=find(SK,skin)
    if sp: bpy.ops.mpfb.load_library_skin(filepath=sp)
    bpy.ops.object.select_all(action='DESELECT')
    h.select_set(True); bpy.context.view_layer.objects.active=h
    bpy.ops.mpfb.add_standard_rig()
    cp=find(CL,cloth)
    if cp:
        try: bpy.ops.mpfb.load_library_clothes(filepath=cp)
        except Exception as e: print('CLOTH_ERR',i,e)
    sh=find(CL,'Shoes0%d'%(1+i%6))
    if sh:
        try: bpy.ops.mpfb.load_library_clothes(filepath=sh)
        except Exception as e: print('SHOE_ERR',i,e)
    hp=find(HR,hair)
    if hp:
        try: bpy.ops.mpfb.load_library_clothes(filepath=hp)
        except Exception as e: print('HAIR_ERR',i,e)
    # shrink textures
    for img in bpy.data.images:
        if img.size[0]>1024: img.scale(1024,1024)
    objs=[o for o in bpy.context.scene.objects if o.type in ('MESH','ARMATURE')]
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    path=os.path.join(OUT,'mpfb_%02d.glb'%i)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True)
    tris=sum(len(o.data.polygons) for o in objs if o.type=='MESH')
    print('CHAR %02d %s tris=%d size=%d'%(i,cloth,tris,os.path.getsize(path)))
