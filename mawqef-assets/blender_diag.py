import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.preferences.addon_enable(module='bl_ext.blender_org.mpfb')
from bl_ext.blender_org.mpfb.services.assetservice import AssetService as A
A.update_all_asset_lists()
CL=A.get_asset_list('clothes'); SK=A.get_asset_list('skins','mhmat')
print('CLOTHES KEYS', sorted(CL.keys()))
print('SKIN KEYS', sorted(SK.keys())[:30])
def find(lst,key):
    for k in lst:
        if key.lower()==k.lower(): return lst[k]['full_path']
    for k in lst:
        if key.lower() in k.lower(): return lst[k]['full_path']
    return None
bpy.ops.mpfb.create_random_human()
h=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.get('MhObjectType')=='Basemesh'][0]
for o in list(bpy.context.scene.objects):
    if o.type=='MESH' and o.get('MhObjectType') in ('Clothes','Hair'): bpy.data.objects.remove(o, do_unlink=True)
bpy.ops.object.select_all(action='DESELECT'); h.select_set(True); bpy.context.view_layer.objects.active=h
bpy.ops.mpfb.load_library_skin(filepath=find(SK,'young african male'))
bpy.ops.object.select_all(action='DESELECT'); h.select_set(True); bpy.context.view_layer.objects.active=h
bpy.ops.mpfb.add_standard_rig()
p=find(CL,'Male casualsuit02')
bpy.ops.mpfb.load_library_clothes(filepath=p)
for o in bpy.context.scene.objects:
    if o.type=='MESH' and o.get('MhObjectType')=='Clothes':
        print('OBJ', repr(o.name), 'slots', len(o.data.materials))
        for m in o.data.materials:
            print('   MAT', repr(m.name if m else None))
            if m and m.use_nodes:
                bsdf=[n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED']
                print('   BSDF count', len(bsdf))
                if bsdf:
                    bc=bsdf[0].inputs['Base Color']
                    print('   base color linked', bc.is_linked, [ (l.from_node.type, getattr(l.from_node,'image',None) and l.from_node.image.name) for l in bc.links])
                    print('   base color value', tuple(round(v,3) for v in bc.default_value))
