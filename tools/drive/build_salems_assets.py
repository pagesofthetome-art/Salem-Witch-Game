import bpy, math, os, csv, zipfile
from mathutils import Vector
from math import sin, cos, pi

OUT = "/workspace/scratch/d845cfc79ee4/salem_3d_batch_001"
MODELS = os.path.join(OUT, "models")
os.makedirs(MODELS, exist_ok=True)

# Reset scene and define a metric, game-ready source file.
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
for datablocks in (bpy.data.collections,):
    for block in list(datablocks):
        if block.name != "Collection":
            try: datablocks.remove(block)
            except: pass
scene = bpy.context.scene
scene.unit_settings.system = "METRIC"
scene.render.engine = "BLENDER_EEVEE_NEXT"
scene.render.resolution_x = 1800
scene.render.resolution_y = 1800
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.film_transparent = False
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "Standard"
scene.view_settings.look = "Medium High Contrast"
scene.view_settings.exposure = 0
scene.view_settings.gamma = 1
scene.world.color = (0.018, 0.018, 0.024)

root = bpy.context.scene.collection
asset_root = bpy.data.collections.new("SALEM_RPG_ASSET_LIBRARY_BATCH_001")
root.children.link(asset_root)
preview_coll = bpy.data.collections.new("PREVIEW_ONLY_LIGHTS_AND_GROUND")
root.children.link(preview_coll)
CURRENT = None
MATS = {}

def make_mat(name, color, rough=0.9, metallic=0.0, emission=None):
    if name in MATS:
        return MATS[name]
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1.0)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metallic
    if emission:
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = 1.2
    MATS[name] = m
    return m

WOOD = make_mat("MAT_Wood_AshBrown", (0.22, 0.145, 0.09))
WOOD_DARK = make_mat("MAT_Wood_Dark", (0.09, 0.065, 0.045))
WOOD_PALE = make_mat("MAT_Wood_Weathered", (0.36, 0.31, 0.23))
ROOF = make_mat("MAT_Roof_Slate", (0.105, 0.13, 0.15))
WALL = make_mat("MAT_Plaster_Gray", (0.39, 0.37, 0.31))
BRICK = make_mat("MAT_Brick_Oxide", (0.30, 0.105, 0.075))
STONE = make_mat("MAT_Fieldstone", (0.28, 0.28, 0.25))
STONE_LIGHT = make_mat("MAT_Gravestone", (0.42, 0.40, 0.34))
MOSS = make_mat("MAT_Moss_Dark", (0.10, 0.16, 0.085))
IRON = make_mat("MAT_Iron_Rusted", (0.18, 0.12, 0.09), metallic=0.35)
GLASS = make_mat("MAT_Glass_Smoke", (0.10, 0.16, 0.17), rough=0.45)
FLAME = make_mat("MAT_Flame_Sickly", (0.36, 0.78, 0.42), rough=0.35, emission=(0.22, 0.7, 0.32))
PAPER = make_mat("MAT_Paper_Old", (0.55, 0.44, 0.29))
RED = make_mat("MAT_Wax_Red", (0.36, 0.035, 0.025))
HERB = make_mat("MAT_Herb_Dried", (0.29, 0.30, 0.12))
CLOTH = make_mat("MAT_Cloth_Dark", (0.16, 0.15, 0.13))
APPLE = make_mat("MAT_Apple_DullRed", (0.40, 0.085, 0.045))
BLACK = make_mat("MAT_Shadow", (0.025, 0.03, 0.03))

def set_current(name):
    global CURRENT
    CURRENT = bpy.data.collections.new(name)
    asset_root.children.link(CURRENT)
    return CURRENT

def link_current(obj):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    CURRENT.objects.link(obj)
    return obj

def assign(obj, material):
    if material:
        obj.data.materials.append(material)
    return obj

def cube(name, loc, dims, material, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    o.name = name
    o.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        mod = o.modifiers.new("single_edge_chamfer", "BEVEL")
        mod.width = bevel
        mod.segments = 1
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.modifier_apply(modifier=mod.name)
    assign(o, material)
    return link_current(o)

def cylinder(name, loc, radius, depth, material, verts=8, rotation=None, radius2=None):
    if radius2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=radius, radius2=radius2, depth=depth, location=loc)
    o = bpy.context.object
    o.name = name
    if rotation:
        o.rotation_euler = rotation
    assign(o, material)
    return link_current(o)

def ico(name, loc, scale, material, subdivisions=1):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=subdivisions, radius=1, location=loc)
    o = bpy.context.object
    o.name = name
    o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    assign(o, material)
    return link_current(o)

def mesh_obj(name, verts, faces, material):
    me = bpy.data.meshes.new(name + "_Mesh")
    me.from_pydata(verts, [], faces)
    me.materials.append(material)
    me.update()
    o = bpy.data.objects.new(name, me)
    CURRENT.objects.link(o)
    return o

def beam(name, p1, p2, width, material, depth=None):
    a, b = Vector(p1), Vector(p2)
    vec = b - a
    o = cube(name, (a+b)/2, (width, depth or width, vec.length), material)
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = Vector((0,0,1)).rotation_difference(vec.normalized())
    return o

def cylinder_beam(name, p1, p2, radius, material, verts=6):
    a, b = Vector(p1), Vector(p2)
    vec = b - a
    o = cylinder(name, (a+b)/2, radius, vec.length, material, verts=verts)
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = Vector((0,0,1)).rotation_difference(vec.normalized())
    return o

def roof_pair(name, halfw, halfd, eavez, ridgez, material):
    # Two simple polygon roof planes; front faces toward negative Y.
    v1=[(-halfw,-halfd,eavez),(0,-halfd,ridgez),(0,halfd,ridgez),(-halfw,halfd,eavez)]
    v2=[(0,-halfd,ridgez),(halfw,-halfd,eavez),(halfw,halfd,eavez),(0,halfd,ridgez)]
    mesh_obj(name+"_Left",v1,[(0,1,2,3)],material)
    mesh_obj(name+"_Right",v2,[(0,1,2,3)],material)

def gable(name, halfw, y, eavez, ridgez, material):
    verts=[(-halfw,y,eavez),(halfw,y,eavez),(0,y,ridgez)]
    mesh_obj(name,verts,[(0,1,2)],material)

def start_asset(name, build_fn, category, summary):
    set_current("ASSET_" + name)
    build_fn()
    objs=[o for o in CURRENT.objects if o.type=="MESH"]
    if not objs:
        raise RuntimeError("No mesh geometry in " + name)
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    if len(objs)>1:
        bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active
    o.name=name
    o.data.name=name+"_Mesh"
    bpy.context.scene.cursor.location=(0,0,0)
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
    o.location=(0,0,0)
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active=o
    filepath=os.path.join(MODELS,name+".glb")
    bpy.ops.export_scene.gltf(filepath=filepath,export_format="GLB",use_selection=True,export_apply=True,export_materials="EXPORT",export_cameras=False,export_lights=False)
    tri=sum(max(0,len(p.vertices)-2) for p in o.data.polygons)
    dims=tuple(round(float(v),2) for v in o.dimensions)
    # Grid layout in the source .blend is for inspection only; each GLB stays at ground origin.
    idx=len(ASSETS)
    col=idx%4
    row=idx//4
    o.location=(col*14.0,row*14.0,0)
    ASSETS.append({"name":name,"category":category,"summary":summary,"triangles":tri,"dimensions_m":dims,"filename":name+".glb","object":o})
    return o

def build_meetinghouse():
    cube("Stone_Foundation",(0,0,0.25),(9.0,6.4,0.5),STONE)
    cube("Main_Wall",(0,0,2.45),(8.6,6.0,4.0),WALL)
    roof_pair("Main_Roof",4.7,3.35,4.45,6.2,ROOF)
    gable("Front_Gable",4.3,-3.02,4.4,6.0,WALL)
    gable("Rear_Gable",4.3,3.02,4.4,6.0,WALL)
    # Timber frame and braces.
    for x in (-4.0,4.0):
        beam("Corner_Post",(x,-3.08,0.5),(x,-3.08,4.35),0.22,WOOD_DARK)
        beam("Side_Post",(x,3.08,0.5),(x,3.08,4.35),0.22,WOOD_DARK)
        beam("Front_Brace",(x,-3.09,1.2),(x*0.72,-3.09,3.1),0.16,WOOD_DARK)
    beam("Front_Header",(-4.2,-3.1,3.9),(4.2,-3.1,3.9),0.2,WOOD_DARK)
    # Windows and frame.
    for x in (-2.6,-1.3,1.3,2.6):
        cube("Window_Glass",(x,-3.08,2.6),(0.7,0.08,1.0),GLASS)
        for dx in (-0.4,0.4):
            cube("Window_Stile",(x+dx,-3.14,2.6),(0.08,0.12,1.15),WOOD_DARK)
        for z in (2.05,3.15):
            cube("Window_Rail",(x,-3.14,z),(0.88,0.12,0.08),WOOD_DARK)
        cube("Window_Mullion",(x,-3.15,2.6),(0.06,0.12,1.0),WOOD_PALE)
    # Door, porch, steps.
    cube("Entry_Door",(0,-3.12,1.65),(1.25,0.14,2.3),WOOD)
    cube("Door_Lintel",(0,-3.22,2.85),(1.5,0.15,0.16),WOOD_DARK)
    for x in (-1.2,1.2):
        beam("Porch_Post",(x,-3.8,0.5),(x,-3.8,3.0),0.16,WOOD_DARK)
    cube("Porch_Roof",(0,-3.65,3.05),(3.0,1.25,0.18),ROOF)
    cube("Front_Step",(0,-3.75,0.25),(2.0,0.75,0.25),STONE_LIGHT)
    # Bell cupola.
    cube("Cupola_Base",(0,0,6.25),(1.8,1.7,0.75),WOOD_DARK)
    cube("Cupola_Open_Front",(0,-0.87,6.35),(1.0,0.06,0.5),BLACK)
    roof_pair("Cupola_Roof",1.15,1.05,6.7,7.55,ROOF)
    cylinder("Meetinghouse_Bell",(0,-0.05,6.25),0.28,0.35,IRON,verts=8,radius2=0.15)
    beam("Bell_Rope",(0,-0.1,6.1),(0,-0.1,4.9),0.035,WOOD_PALE)

def build_tavern():
    cube("Stone_Foundation",(0,0,0.22),(7.5,5.5,0.44),STONE)
    cube("Tavern_Wall",(0,0,1.95),(7.2,5.2,3.0),WOOD_PALE)
    roof_pair("Tavern_Roof",3.9,2.95,3.45,4.8,ROOF)
    gable("Tavern_Gable",3.6,-2.62,3.42,4.65,WOOD_PALE)
    gable("Tavern_Gable_Rear",3.6,2.62,3.42,4.65,WOOD_PALE)
    for x in (-3.3,3.3):
        beam("Corner_Timber",(x,-2.66,0.45),(x,-2.66,3.35),0.18,WOOD_DARK)
    cube("Store_Door",(-1.2,-2.68,1.25),(1.0,0.12,2.0),WOOD_DARK)
    for x in (0.7,2.3):
        cube("Shop_Window",(x,-2.67,1.95),(0.85,0.08,1.0),GLASS)
        for dx in (-0.47,0.47):
            cube("Window_Frame",(x+dx,-2.73,1.95),(0.08,0.1,1.12),WOOD_DARK)
        for z in (1.39,2.51):
            cube("Window_Frame",(x,-2.73,z),(1.0,0.1,0.08),WOOD_DARK)
    beam("Sign_Bracket",(2.8,-2.7,3.0),(3.8,-2.7,3.0),0.12,IRON)
    cube("Blank_Hanging_Sign",(3.8,-2.8,2.6),(0.75,0.12,0.65),WOOD)
    for x in (-2.5,2.5):
        beam("Porch_Post",(x,-3.25,0.4),(x,-3.25,2.9),0.14,WOOD_DARK)
    cube("Porch_Deck",(0,-3.0,0.35),(5.5,0.9,0.18),WOOD)
    cube("Cellar_Bulkhead",(2.7,0.9,0.45),(1.2,1.4,0.7),WOOD_DARK)

def build_gate():
    for x in (-2.7,2.7):
        cube("Stone_Gate_Post",(x,0,1.2),(0.55,0.65,2.4),STONE_LIGHT)
        cube("Post_Cap",(x,0,2.48),(0.8,0.85,0.22),STONE)
    # Open iron leaf hinged on right post.
    beam("Gate_Top",(2.35,-0.4,2.2),(0.1,-1.6,2.2),0.1,IRON)
    beam("Gate_Bottom",(2.35,-0.4,0.25),(0.1,-1.6,0.25),0.1,IRON)
    for i in range(6):
        x=2.25-i*0.42
        y=-0.48-i*0.20
        beam("Gate_Bar",(x,y,0.28),(x,y,2.16),0.065,IRON)
        cylinder("Gate_Spike",(x,y,2.24),0.09,0.18,IRON,verts=4,radius2=0.0)
    beam("Gate_Diagonal",(2.3,-0.5,0.35),(0.2,-1.55,1.95),0.08,IRON)
    cube("Wall_Left",(-4.4,0,0.55),(2.9,0.45,1.1),STONE)
    cube("Wall_Right",(4.4,0,0.55),(2.9,0.45,1.1),STONE)

def build_marker_cracked():
    cube("Grave_Base",(0,0,0.18),(0.95,0.65,0.36),STONE)
    cube("Marker_Slab",(0,0,0.85),(0.72,0.24,1.25),STONE_LIGHT)
    ico("Rounded_Top",(0,0,1.45),(0.36,0.13,0.32),STONE_LIGHT,subdivisions=1)
    cube("Crack_Inset",(0.08,-0.135,0.93),(0.05,0.025,0.72),BLACK)

def build_marker_leaning():
    cube("Grave_Base",(0,0,0.16),(0.9,0.65,0.32),STONE)
    o=cube("Leaning_Slab",(0,0,0.78),(0.65,0.22,1.25),STONE_LIGHT)
    o.rotation_euler[1]=math.radians(9)
    ico("Uneven_Top",(0,0,1.4),(0.32,0.12,0.27),STONE_LIGHT,subdivisions=1)

def build_marker_tablet():
    cube("Grave_Base",(0,0,0.16),(0.82,0.6,0.32),STONE)
    cube("Rough_Tablet",(0,0,0.82),(0.56,0.24,1.22),STONE_LIGHT)
    cube("Weathered_Inscription",(0,-0.126,0.95),(0.22,0.025,0.04),MOSS)
    cube("Weathered_Inscription",(0,-0.126,0.78),(0.28,0.025,0.035),MOSS)

def build_stocks():
    for x in (-1.25,1.25):
        beam("Support_Post",(x,0,0),(x,0,2.1),0.22,WOOD_DARK)
        beam("Foot",(x-0.35,0,0.12),(x+0.35,0,0.12),0.2,WOOD)
    cube("Lower_Board",(0,-0.06,0.72),(2.9,0.22,0.38),WOOD)
    cube("Upper_Board",(0,-0.06,1.46),(2.9,0.22,0.38),WOOD_PALE)
    # Dark circular impressions imply the openings without a costly boolean cut.
    for x in (-0.56,0,0.56):
        cylinder("Opening_Shadow",(x,-0.19,1.08),0.17,0.035,WOOD_DARK,verts=8,rotation=(math.radians(90),0,0))
    beam("Top_Crossbar",(-1.45,0,2.1),(1.45,0,2.1),0.2,WOOD_DARK)

def build_lantern():
    cube("Foot",(0,0,0.12),(0.48,0.48,0.2),IRON)
    cube("Glass_Cage",(0,0,0.72),(0.34,0.34,0.9),GLASS)
    for x in (-0.2,0.2):
        for y in (-0.2,0.2):
            beam("Cage_Bar",(x,y,0.25),(x,y,1.2),0.045,IRON)
    cube("Top_Cap",(0,0,1.24),(0.55,0.55,0.16),IRON)
    cylinder("Roof",(0,0,1.38),0.36,0.2,IRON,verts=6,radius2=0.08)
    ico("Sickly_Flame",(0,0,0.72),(0.10,0.10,0.28),FLAME,subdivisions=1)
    # Hanging handle.
    cylinder("Handle_Crown",(0,0,1.62),0.27,0.04,IRON,verts=8)
    beam("Handle_Left",(-0.26,0,1.6),(-0.22,0,1.9),0.04,IRON)
    beam("Handle_Right",(0.26,0,1.6),(0.22,0,1.9),0.04,IRON)
    beam("Handle_Top",(-0.22,0,1.9),(0.22,0,1.9),0.04,IRON)

def build_hand_pump():
    cylinder("Stone_Footing",(0,0,0.18),0.62,0.36,STONE,verts=8)
    cylinder("Pump_Base",(0,0,0.55),0.28,0.45,IRON,verts=8)
    cylinder("Pump_Column",(0,0,1.25),0.18,1.1,IRON,verts=8)
    cylinder("Pump_Cap",(0,0,1.85),0.25,0.16,IRON,verts=8)
    cylinder_beam("Spout",(0,0,1.5),(0,-0.72,1.5),0.09,IRON,verts=6)
    beam("Handle_Arm",(0,0,1.75),(0.75,0,2.05),0.10,IRON)
    cylinder_beam("Handle_Grip",(0.72,0,2.05),(1.05,0,2.05),0.085,WOOD)
    cube("Trough",(0,-1.1,0.25),(1.65,0.65,0.5),WOOD_PALE)

def build_herb_rack():
    for x in (-1.2,1.2):
        beam("Rack_Post",(x,0,0),(x,0,2.25),0.13,WOOD_DARK)
    beam("Rack_Top",(-1.35,0,2.2),(1.35,0,2.2),0.14,WOOD)
    for x in (-0.85,-0.3,0.3,0.85):
        beam("Hanging_Twine",(x,0,2.18),(x,0,1.72),0.035,WOOD_PALE)
        ico("Herb_Bundle",(x,0,1.53),(0.17,0.12,0.42),HERB,subdivisions=1)
        for dx in (-0.1,0.1):
            cylinder_beam("Leaf",(x,0,1.55),(x+dx,0,1.15),0.035,MOSS,verts=5)
    beam("Lower_Support",(-1.2,0,0.55),(1.2,0,0.55),0.1,WOOD)

def build_cabinet():
    cube("Cabinet_Back",(0,0.05,1.35),(2.3,0.18,2.7),WOOD_DARK)
    for x in (-1.08,1.08):
        cube("Side",(x,0,1.35),(0.18,0.7,2.7),WOOD)
    for z in (0.15,0.9,1.65,2.4):
        cube("Shelf",(0,-0.03,z),(2.3,0.72,0.12),WOOD_PALE)
    for z in (0.48,1.22,1.98):
        for x in (-0.72,0.0,0.72):
            cylinder("Jar",(x,-0.15,z),0.16,0.34,GLASS,verts=6)
            cylinder("Jar_Lid",(x,-0.15,z+0.2),0.12,0.06,WOOD_DARK,verts=6)
    cube("Bottom_Drawer",(0,-0.4,0.5),(1.8,0.12,0.42),WOOD_DARK)
    cube("Drawer_Pull",(0,-0.49,0.5),(0.16,0.08,0.08),IRON)

def build_ledger():
    cube("Page_Block",(0,0,0.24),(1.15,0.28,1.55),PAPER)
    cube("Front_Cover",(0,-0.18,0.24),(1.25,0.12,1.65),WOOD_DARK)
    cube("Back_Cover",(0,0.18,0.24),(1.25,0.12,1.65),WOOD)
    beam("Leather_Strap",(0,-0.25,-0.52),(0,-0.25,1.0),0.08,RED)
    ico("Wax_Seal",(0.22,-0.32,-0.35),(0.2,0.07,0.2),RED,subdivisions=1)
    # Paper tab from a loose page.
    cube("Loose_Page",(0.55,-0.2,0.85),(0.24,0.04,0.36),PAPER)

def build_apple_tree():
    cylinder_beam("Main_Trunk",(0,0,0.1),(0.25,0,4.2),0.34,WOOD_DARK,verts=7)
    cylinder_beam("Main_Fork",(0.25,0,3.2),(-1.5,0,5.4),0.22,WOOD,verts=6)
    cylinder_beam("Right_Fork",(0.25,0,3.3),(1.7,0.1,5.1),0.20,WOOD,verts=6)
    cylinder_beam("Top_Fork",(0.15,0,3.8),(0.5,0.1,6.2),0.18,WOOD_DARK,verts=6)
    for p1,p2,r in [
        ((-0.65,0,4.35),(-1.9,0.1,4.7),0.12),
        ((-1.2,0,4.9),(-2.0,0.1,5.3),0.09),
        ((1.0,0.1,4.1),(2.25,0.2,4.6),0.11),
        ((1.3,0.1,4.7),(2.0,0.2,5.5),0.08),
        ((0.45,0.1,5.3),(0.15,0.2,6.5),0.08)
    ]:
        cylinder_beam("Bare_Branch",p1,p2,r,WOOD,verts=5)
    for x,y,z in ((-1.8,0.1,4.7),(2.1,0.2,4.7),(0.3,0.2,6.0)):
        ico("Dull_Apple",(x,y,z),(0.16,0.16,0.16),APPLE,subdivisions=1)
    for p1,p2 in [((0,0,0.4),(-0.9,-0.2,0.05)),((0,0,0.35),(0.8,-0.25,0.05)),((0,0,0.4),(0.2,0.6,0.04))]:
        cylinder_beam("Surface_Root",p1,p2,0.13,WOOD_DARK,verts=5)

def build_root_shrine():
    for loc,scale in [((-0.9,0,0.55),(0.4,0.35,0.65)),((0,0,0.8),(0.42,0.36,0.95)),((0.9,0,0.55),(0.38,0.34,0.62))]:
        ico("Standing_Stone",loc,scale,STONE_LIGHT,subdivisions=1)
    cylinder("Offering_Bowl",(0,-0.65,0.28),0.38,0.32,STONE,verts=7)
    for p1,p2 in [((-1.5,0.3,0.2),(-0.7,0.2,1.2)),((1.5,0.25,0.15),(0.7,0.2,1.3)),((-0.7,0.2,1.2),(0.6,0.2,1.35))]:
        cylinder_beam("Root_Arch",p1,p2,0.12,WOOD_DARK,verts=5)
    for x in (-0.25,0.25):
        cylinder("Small_Candle",(x,-0.68,0.52),0.07,0.38,PAPER,verts=6)
        ico("Candle_Flame",(x,-0.68,0.77),(0.05,0.05,0.12),FLAME,subdivisions=1)

def build_boundary_wall():
    for i in range(7):
        x=-2.4+i*0.8
        z=0.4+(0.1 if i%2 else 0)
        ico("Fieldstone",(x,0,z),(0.48,0.42,0.42),STONE if i%2 else STONE_LIGHT,subdivisions=1)
        if i%2==0:
            ico("Moss_Patch",(x,-0.36,z+0.12),(0.21,0.08,0.08),MOSS,subdivisions=1)
    for i in range(6):
        x=-2.0+i*0.8
        ico("Upper_Stone",(x,0,0.95),(0.45,0.4,0.35),STONE,subdivisions=1)

def build_boardwalk():
    for x in (-0.85,0.85):
        beam("Support_Beam",(x,-2.0,0.15),(x,2.0,0.15),0.16,WOOD_DARK)
    for i in range(9):
        y=-1.8+i*0.45
        if i==5:
            continue
        cube("Plank",(0,y,0.3),(2.0,0.38,0.16),WOOD_PALE if i%3 else WOOD)
    for x in (-0.85,0.85):
        for y in (-1.8,1.8):
            beam("Stake",(x,y,0),(x,y,0.8),0.11,WOOD_DARK)

ASSETS=[]
start_asset("SAL_Meetinghouse",build_meetinghouse,"Architecture","Modular Salem meetinghouse with bell cupola and repaired timber frame.")
start_asset("SAL_Tavern_GeneralStore",build_tavern,"Architecture","Clapboard tavern/store with porch, hanging sign, and cellar bulkhead.")
start_asset("SAL_Cemetery_Gate",build_gate,"Cemetery","Open iron cemetery gate, stone posts, and low wall returns.")
start_asset("SAL_GraveMarker_Cracked",build_marker_cracked,"Cemetery","Cracked rounded grave marker on a fieldstone base.")
start_asset("SAL_GraveMarker_Leaning",build_marker_leaning,"Cemetery","Leaning stone marker with an uneven top.")
start_asset("SAL_GraveMarker_Tablet",build_marker_tablet,"Cemetery","Plain weathered tablet marker with worn inscription strokes.")
start_asset("SAL_Stocks_Frame",build_stocks,"Town_Prop","Wooden stocks frame and blank notice context.")
start_asset("SAL_OilLantern_SicklyFlame",build_lantern,"Interactive_Prop","Compact iron lantern with emissive sickly flame.")
start_asset("SAL_HandPump_Trough",build_hand_pump,"Interactive_Prop","Iron hand pump on stone footing with wooden trough.")
start_asset("SAL_HerbDryingRack",build_herb_rack,"Interior_Prop","Timber drying rack with hanging herb bundles.")
start_asset("SAL_ApothecaryCabinet",build_cabinet,"Interior_Prop","Shallow cabinet with shelves, jars, and one drawer.")
start_asset("SAL_CourtLedger_Sealed",build_ledger,"Evidence_Prop","Cloth-bound evidence ledger with loose page and wax seal.")
start_asset("SAL_DeadAppleTree",build_apple_tree,"Vegetation","Bare orchard tree with three dull apples and surface roots.")
start_asset("SAL_RootStoneShrine",build_root_shrine,"Supernatural","Three standing stones, root arch, offering bowl, and candles.")
start_asset("SAL_FieldstoneWallSegment",build_boundary_wall,"Environment_Module","Short mossed boundary-wall segment with irregular stones.")
start_asset("SAL_MarshBoardwalkSegment",build_boardwalk,"Environment_Module","Warped plank path segment with a missing board.")

# Preview arrangement in the .blend only.
def move_to_collection(obj, collection):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    collection.objects.link(obj)

# All asset collections are retained; arrange the single joined model object in a 4x4 grid.
for a in ASSETS:
    a["object"].location = tuple(float(v) for v in a["object"].location)

# Ground plane and studio lighting live in a clearly named preview-only collection.
CURRENT=preview_coll
cube("Preview_Ground",(21.0,21.0,-0.18),(60,60,0.25),make_mat("MAT_Preview_Ground",(0.035,0.04,0.045)))
# Primitive is linked to CURRENT.
bpy.ops.object.camera_add(location=(22,-42,53))
cam=bpy.context.object
cam.name="Preview_Camera"
for c in list(cam.users_collection): c.objects.unlink(cam)
preview_coll.objects.link(cam)
target=Vector((21.0,21.0,1.5))
cam.rotation_euler=(target-Vector(cam.location)).to_track_quat("-Z","Y").to_euler()
cam.data.type="ORTHO"
cam.data.ortho_scale=68
scene.camera=cam
for name,loc,power,size in [
    ("Key",(4,-18,35),4200,20),
    ("Fill",(42,10,28),2600,18),
    ("Rim",(16,48,34),3500,16)
]:
    bpy.ops.object.light_add(type="AREA", location=loc)
    l=bpy.context.object
    l.name="Preview_"+name
    l.data.energy=power
    l.data.shape="DISK"
    l.data.size=size
    l.rotation_euler=(Vector((21,21,1))-Vector(loc)).to_track_quat("-Z","Y").to_euler()
    for c in list(l.users_collection): c.objects.unlink(l)
    preview_coll.objects.link(l)
scene.render.filepath=os.path.join(OUT,"Salem_3D_Model_Preview_Batch_001.png")

# Reposition asset models into a clean preview grid only after individual GLBs have been exported.
for idx,a in enumerate(ASSETS):
    col=idx%4
    row=idx//4
    a["object"].location=(col*14.0,row*14.0,0)
    a["object"].select_set(False)

# Store a simple inventory for inspection and handoff.
csv_path=os.path.join(OUT,"Salem_3D_Model_Inventory_Batch_001.csv")
with open(csv_path,"w",newline="",encoding="utf-8") as fp:
    writer=csv.writer(fp)
    writer.writerow(["asset_id","category","file","triangles_estimate","dimensions_m","design_note","format"])
    for a in ASSETS:
        writer.writerow([a["name"],a["category"],a["filename"],a["triangles"]," x ".join(map(str,a["dimensions_m"])),a["summary"],"GLB"])

blend_path=os.path.join(OUT,"Salem_3D_Model_Library_Batch_001.blend")
bpy.ops.wm.save_as_mainfile(filepath=blend_path)

# Render a contact sheet of the actual meshes.
scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG"
bpy.ops.render.render(write_still=True)

readme=os.path.join(OUT,"README.md")
with open(readme,"w",encoding="utf-8") as fp:
    fp.write("# Salem Witchcraft RPG — 3D Model Library Batch 001\n\n")
    fp.write("Original low-poly Salem horror prototypes built as separate, ground-origin GLB models with a Blender source file. Materials use simple flat colors; no source-pack geometry or textures are included. The preview camera, lights, and floor are in a PREVIEW_ONLY collection in the .blend.\n\n")
    fp.write("Target: Android import through GLB/glTF. Triangle counts in the CSV are estimates from the exported mesh topology. Profile and adjust in the selected engine before production.\n\n")
    fp.write("Models: " + ", ".join(a["filename"] for a in ASSETS) + "\n\n")
    fp.write("The design uses a PS1/early-PS2 low-poly horror vocabulary with New England Salem motifs. These are first-pass models, not final textured game assets.\n")

zip_path=os.path.join(OUT,"Salem_3D_Model_Library_Batch_001.zip")
with zipfile.ZipFile(zip_path,"w",zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    z.write(blend_path,os.path.basename(blend_path))
    z.write(csv_path,os.path.basename(csv_path))
    z.write(readme,os.path.basename(readme))
    z.write(scene.render.filepath,os.path.basename(scene.render.filepath))
    for a in ASSETS:
        p=os.path.join(MODELS,a["filename"])
        z.write(p,os.path.join("models",a["filename"]))

print("MODEL_COUNT",len(ASSETS))
print("BLEND",blend_path)
print("ZIP",zip_path)
print("PREVIEW",scene.render.filepath)
for a in ASSETS:
    print(a["name"],a["triangles"],a["dimensions_m"])

