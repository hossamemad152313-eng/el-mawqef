import bpy, bmesh, math, os
from mathutils import Vector

OUT='/tmp/kit2'

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    global CONC,CONC2,STEEL,METAL,PLAST,DARK
    CONC=mat('concrete',(0.62,0.60,0.57),0.95)
    CONC2=mat('concrete_dark',(0.50,0.49,0.47),0.95)
    STEEL=mat('steel',(0.35,0.30,0.26),0.75,0.6)
    METAL=mat('metal',(0.68,0.68,0.66),0.45,0.8)
    PLAST=mat('plastic',(0.86,0.86,0.83),0.6)
    DARK=mat('dark',(0.12,0.12,0.13),0.8)

def mat(name, rgb, rough=0.9, metal=0.0):
    m=bpy.data.materials.new(name); m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*rgb,1)
    b.inputs['Roughness'].default_value=rough
    b.inputs['Metallic'].default_value=metal
    return m

CONC=mat('concrete',(0.62,0.60,0.57),0.95)
CONC2=mat('concrete_dark',(0.50,0.49,0.47),0.95)
STEEL=mat('steel',(0.35,0.30,0.26),0.75,0.6)
METAL=mat('metal',(0.68,0.68,0.66),0.45,0.8)
PLAST=mat('plastic',(0.86,0.86,0.83),0.6)
DARK=mat('dark',(0.12,0.12,0.13),0.8)

objs=[]
def box(size, loc, m, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o=bpy.context.object; o.scale=(size[0],size[1],size[2]); o.data.materials.append(m)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bevel(o); objs.append(o); return o
def cyl(r, h, loc, m, rot=(0,0,0), v=12):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, rotation=rot, vertices=v)
    o=bpy.context.object; o.data.materials.append(m); bevel(o); objs.append(o); return o
def torus(R, r, loc, m, rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(location=loc, rotation=rot, major_radius=R, minor_radius=r, major_segments=16, minor_segments=6)
    o=bpy.context.object; o.data.materials.append(m); bevel(o); objs.append(o); return o
def bevel(o, w=0.012, seg=2):
    m=o.modifiers.new('bev','BEVEL'); m.width=w; m.segments=seg; m.limit_method='ANGLE'; m.angle_limit=0.55
    try:
        wn=o.modifiers.new('wn','WEIGHTED_NORMAL'); wn.keep_sharp=True
    except Exception: pass
    try:
        bpy.context.view_layer.objects.active=o
        bpy.ops.object.shade_smooth()
    except Exception: pass

def export(name):
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    bpy.ops.object.join()
    o=bpy.context.object; o.name=name
    o.location=(0,0,0)
    bpy.ops.object.shade_smooth()
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,name+'.glb'), export_format='GLB',
                              use_selection=True, export_apply=True, export_yup=True)
    print('EXPORT', name, len(o.data.polygons))

# ---------- 1. unfinished floor (2x2 bays) ----------
reset(); objs.clear()
S=3.2; H=3.0; col=0.30
for i in range(3):
    for j in range(3):
        x=(i-1)*S; y=(j-1)*S
        c=box((col,col,H),(x,0+0,y+H/2),CONC)
        # rebar stubs out of each column
        for dx in(-0.07,0.07):
            for dy in(-0.07,0.07):
                cyl(0.012,0.55,(x+dx,y+dy,H+0.27),STEEL,v=6)
slab=box((2*S+col+0.12,2*S+col+0.12,0.14),(0,0,H+0.07),CONC)
# rough edge: a few chipped blocks along one side
for k in range(6):
    box((0.35,0.10,0.10),(-S-0.05+k*0.5,S+col/2+0.06,H+0.02),CONC2,rot=(0,0,0.12*(k%3-1)))
# slab edge rebar
for k in range(9):
    cyl(0.008,0.42,(-S+k*0.8, S+col/2+0.05, H+0.35),STEEL,v=5)
# formwork seams on the slab underside
for k in range(3):
    box((2*S,0.02,0.02),(0,-S+0.6+k*2.6,H-0.02),CONC2)
export('kit_unfinished')

# ---------- 2. balcony ----------
reset(); objs.clear()
W=2.4; D=1.05; T=0.13
sl=box((W,T,D),(0,D/2,0),CONC)
box((W,0.10,0.10),(0,D-0.05,-0.10),CONC)      # front fascia
# railing: bottom rail, top rail, vertical bars
box((W,0.05,0.05),(0,D-0.06,0.95),METAL)
box((W,0.04,0.04),(0,D-0.06,0.14),METAL)
n=17
for i in range(n):
    x=-W/2+0.075+i*(W-0.15)/(n-1)
    cyl(0.014,0.85,(x,D-0.06,0.55),METAL,v=6)
for sx in(-W/2+0.02,W/2-0.02):
    cyl(0.02,0.95,(sx,D-0.06,0.52),METAL,v=8)
# side rails
for sy in (0.25,0.65):
    box((0.04,0.04,D-0.1),(W/2-0.02,D/2,sy+0.45),METAL)
# drain pipe down the corner
cyl(0.035,2.6,(-W/2+0.08,0.10,-1.2),PLAST,v=8)
cyl(0.045,0.10,(-W/2+0.08,0.10,0.06),PLAST,v=8)
# laundry line hooks
for x in(-0.7,0.7):
    cyl(0.008,0.05,(x,D-0.06,1.02),STEEL,v=4)
export('kit_balcony')

# ---------- 3. AC unit ----------
reset(); objs.clear()
box((0.85,0.30,0.55),(0,0.15,0),PLAST)
box((0.80,0.02,0.50),(0,0.30,0),DARK)
torus(0.19,0.012,(0,0.315,0),METAL,rot=(math.pi/2,0,0))
torus(0.13,0.010,(0,0.315,0),METAL,rot=(math.pi/2,0,0))
torus(0.07,0.008,(0,0.315,0),METAL,rot=(math.pi/2,0,0))
cyl(0.03,0.05,(0,0.33,0),METAL,rot=(math.pi/2,0,0),v=8)
for sx in(-0.32,0.32):
    box((0.05,0.30,0.05),(sx,0.15,-0.30),STEEL)
    box((0.05,0.05,0.30),(sx,0.02,-0.15),STEEL)
cyl(0.018,0.55,(0.30,0.28,-0.42),PLAST,v=6)
export('kit_ac')

# ---------- 4. satellite dish ----------
reset(); objs.clear()
bpy.ops.mesh.primitive_cone_add(radius1=0.36, radius2=0.10, depth=0.13, location=(0,0.28,0), rotation=(math.pi/2,0,0), vertices=20)
d=bpy.context.object; d.data.materials.append(METAL); objs.append(d)
torus(0.34,0.012,(0,0.35,0),METAL,rot=(math.pi/2,0,0))
cyl(0.018,0.40,(0,0.52,0),STEEL,rot=(math.pi/2,0,0),v=6)
box((0.06,0.09,0.06),(0,0.72,0),DARK)
box((0.05,0.16,0.05),(0,0.10,0),STEEL)
cyl(0.03,0.35,(0,0.02,-0.16),STEEL,v=6)
export('kit_dish')

# ---------- 5. water tank ----------
reset(); objs.clear()
cyl(0.55,1.10,(0,0,0.55),PLAST,v=18)
cyl(0.57,0.06,(0,0,1.12),PLAST,v=18)
cyl(0.10,0.10,(0,0,1.18),PLAST,v=10)
for a in range(4):
    ang=a*math.pi/2+math.pi/4
    cyl(0.04,0.35,(0.38*math.cos(ang),0.38*math.sin(ang),-0.17),STEEL,v=6)
torus(0.40,0.025,(0,0,-0.02),STEEL,rot=(0,0,0))
export('kit_tank')

# ---------- 6. stair bulkhead ----------
reset(); objs.clear()
box((2.6,2.2,2.30),(0,0,1.15),CONC)
box((2.72,2.32,0.12),(0,0,2.36),CONC2)
box((0.95,0.06,2.05),(0,-1.12,1.02),CONC2)          # door recess
box((0.85,0.05,1.95),(0,-1.16,0.98),DARK)
for sx in(-1.25,1.25):
    for sy in(-1.05,1.05):
        cyl(0.05,0.45,(sx,sy,2.55),STEEL,v=6)
export('kit_bulkhead')
print('DONE')
