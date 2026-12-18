# mawqef-assets

Everything needed to rebuild the «الموقف» art assets. Nothing here is loaded by the game
yet; the characters still have to replace the three Mixamo-derived GLBs in `models2/`.

## What is here

- `blender_*.py` — the Blender/MPFB scripts. `blender_batch2.py` builds the twelve characters,
  `blender_rc.py` renders one GLB in the studio setup, `blender_build*.py` and `blender_studio.py`
  build and render the street-furniture kit.
- `patch_g_*.js`, `patch_boot*.js` — the game patch chain, in order of application
  (head, cairo, street, stop, char, kiosk, kit, plat, bus, trim).
- `kit_*.glb` — the eight street-furniture pieces (shelter, balcony, unfinished, platform,
  ac, dish, tank, bulkhead).
- `characters/c00.glb` … `c11.glb` — the twelve MPFB characters, Draco-compressed, 512px JPEG
  textures, feet at z=0, relaxed A-pose.

## Rebuilding the characters

1. Blender 4.2.3 (tested with the official Linux tarball).
2. Install MPFB inside Blender:
   `blender --background --python-expr "import bpy;bpy.context.preferences.system.use_online_access=True;bpy.ops.preferences.addon_enable(module='bl_ext.blender_org.mpfb')"`
   then `blender --command extension install mpfb` (46 MB).
3. Download the CC0 asset pack (280,737,770 bytes):
   https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip
   Unzip into the MPFB user data root, which is
   `~/.config/blender/4.2/extensions/.user/blender_org/mpfb/data` on Linux.
   `system_assets_pack_is_installed()` then returns True, with 20 clothes, 10 hair, 23 skins.
4. `blender --background --python blender_batch2.py` writes `/tmp/chars2/c00.glb` … `c11.glb`.
   Set `ONLY=0,3` in the environment to build a subset.
5. `RES=900 SPP=16 blender --background --python blender_rc.py -- /tmp/chars2/c00.glb out.png`
   renders one character.

## Things that cost time, so they are written down

- `load_library_clothes` needs the absolute `full_path` from the asset list, not the `fragment`.
- Clothes and hair only load after `add_standard_rig`, otherwise "could not find a rig to attach to".
- Object names use underscores (`Human.male_casualsuit02`). Matching a garment by name with a
  space in it silently fails and every garment falls through to the default colour.
- The body carries shape keys from the MakeHuman targets. Removing them to allow a decimate
  reverts the mesh to the base body and the clothes no longer fit: skin through sleeves,
  hands out of cuffs. A correct decimate is apply-shape-keys, then decimate, then refit.
- The CC0 female garments (`Female casualsuit01`, `Female casualsuit02`) have body masks that
  delete the torso and arms under them. Those two are unusable as-is; the women wear the
  men's long garments instead.
- `Braid01`, `Bob01`, `Bob02` hair sits over the face. Use `Long01`, `Ponytail01`, `Short0x`, `Afro01`.
- Export: `export_format='GLB'`, `export_draco_mesh_compression_enable=True`,
  `export_image_format='JPEG'`, images scaled to 512px. That takes a character from ~9 MB to ~2 MB.
- Ground the character before export by shifting every parentless object by -min(z).
