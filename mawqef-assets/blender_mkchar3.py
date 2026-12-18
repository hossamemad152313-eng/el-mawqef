import bpy, sys, os
bpy.ops.preferences.addon_enable(module='bl_ext.blender_org.mpfb')
from bl_ext.blender_org.mpfb.services.assetservice import AssetService as A
A.update_all_asset_lists()
CL=A.get_asset_list('clothes'); SK=A.get_asset_list('skins','mhmat'); HR=A.get_asset_list('hair')
bpy.ops.mpfb.create_human()
h=bpy.context.object
print('HUMAN', h.name, len(h.data.vertices))
# skin: young african male
skin=[k for k in SK if 'african' in k.lower() and 'young' in k.lower()]
print('SKINPICK', skin[:3])
if skin:
    r=bpy.ops.mpfb.load_library_skin(filepath=SK[skin[0]]['fragment'])
    print('SKIN_RES', r)
bpy.ops.object.select_all(action='DESELECT')
h.select_set(True); bpy.context.view_layer.objects.active=h
r=bpy.ops.mpfb.add_standard_rig(); print('RIG', r)
picks=[k for k in CL if 'casualsuit01' in k.lower()][:1]
print('CLOTHPICK', picks)
for p in picks:
    try:
        r=bpy.ops.mpfb.load_library_clothes(filepath=CL[p]['full_path'])
        print('CLOTH_RES', p, r)
    except Exception as e:
        print('CLOTH_ERR', p, e)
HAIRP=[k for k in HR if 'short' in k.lower()][:1]
print('HAIRPICK', HAIRP)
for p in HAIRP:
    try:
        r=bpy.ops.mpfb.load_library_clothes(filepath=HR[p]['full_path'])
        print('HAIR_RES', p, r)
    except Exception as e:
        print('HAIR_ERR', p, e)
print('SCENE', [(o.name,o.type) for o in bpy.context.scene.objects][:8])
bpy.ops.export_scene.gltf(filepath='/tmp/chars/test_mh.glb', export_format='GLB', use_selection=False, export_apply=True)
print('EXPORTED', os.path.getsize('/tmp/chars/test_mh.glb'))
