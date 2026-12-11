import bpy, os, math, csv, json, random, zipfile, shutil
from mathutils import Vector

ROOT = "/workspace/scratch/d845cfc79ee4/Salem_Building_Shells_500"
INDIV = os.path.join(ROOT, "Individual_GLB")
os.makedirs(INDIV, exist_ok=True)
SEED = 1692
COUNT = 500

# The mix follows the architectural range documented for Salem while keeping
# the forms deliberately original and suitable for a low-poly horror RPG.
STYLE_COUNTS = {
    "First_Period": 55,
    "Colonial_Georgian": 60,
    "Federal": 70,
    "Greek_Revival": 55,
    "Italianate_Second_Empire": 65,
    "Victorian_Eclectic": 80,
    "Colonial_Revival": 55,
    "Workers_Vernacular": 40,
    "Commercial_Civic": 20,
}

PALETTES = {
    "clapboard": [
        ("fog_grey", (0.34,0.36,0.35)), ("salt_white", (0.62,0.59,0.50)),
        ("weathered_blue", (0.20,0.29,0.35)), ("drowned_green", (0.25,0.32,0.26)),
        ("old_ochre", (0.43,0.34,0.20)), ("faded_red", (0.39,0.20,0.16)),
        ("plaster_brown", (0.39,0.33,0.27)), ("pale_lilac_grey", (0.38,0.33,0.37)),
    ],
    "brick": [
        ("salem_red", (0.34,0.13,0.09)), ("smoke_brick", (0.25,0.19,0.16)),
        ("brownstone", (0.34,0.26,0.21)), ("dark_ironspot", (0.20,0.16,0.14)),
    ],
    "roof": [
        ("slate", (0.13,0.17,0.20)), ("blackened_shingle", (0.09,0.105,0.11)),
        ("cedar_weathered", (0.25,0.20,0.15)), ("dull_rust", (0.27,0.13,0.10)),
        ("moss_shingle", (0.15,0.19,0.14)),
    ],
    "shingle": [
        ("cedar_black", (0.19,0.15,0.12)), ("slate_blue", (0.22,0.28,0.31)),
        ("lichen_gray", (0.35,0.34,0.29)), ("marsh_green", (0.22,0.27,0.21)),
    ],
}

MAT_COLORS = {
    "trim": (0.66,0.61,0.50), "shadow_trim": (0.16,0.16,0.15),
    "glass": (0.075,0.12,0.14), "foundation": (0.25,0.25,0.22),
    "stone_light": (0.39,0.37,0.31), "door_wood": (0.19,0.12,0.08),
    "iron": (0.12,0.12,0.11), "brick_trim": (0.45,0.29,0.22),
    "sign_dark": (0.11,0.10,0.08), "sign_paper": (0.49,0.39,0.25),
    "boarded_plank": (0.15,0.105,0.075), "glass_haunted": (0.19,0.31,0.21),
}

def mat(name, color):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1.0)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.92
    return m

MATERIALS = {k: mat("SAL_"+k, c) for k,c in MAT_COLORS.items()}
for group, options in PALETTES.items():
    for nm, color in options:
        MATERIALS[group+"_"+nm] = mat("SAL_"+group+"_"+nm, color)

class MeshBuilder:
    def __init__(self, name):
        self.name = name
        self.verts, self.faces, self.mi = [], [], []
        self.materials = []
        self.mat_index = {}
    def material(self, key):
        if key not in self.mat_index:
            self.mat_index[key] = len(self.materials)
            self.materials.append(MATERIALS[key])
        return self.mat_index[key]
    def face(self, points, key):
        base = len(self.verts)
        self.verts.extend(points)
        self.faces.append(tuple(range(base, base+len(points))))
        self.mi.append(self.material(key))
    def box(self, c, d, key):
        x,y,z = c; sx,sy,sz = d
        x0,x1=x-sx/2,x+sx/2; y0,y1=y-sy/2,y+sy/2; z0,z1=z-sz/2,z+sz/2
        v=[(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),
           (x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)]
        base=len(self.verts); self.verts.extend(v)
        for f in [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]:
            self.faces.append(tuple(base+i for i in f)); self.mi.append(self.material(key))
    def tri(self, a,b,c,key): self.face([a,b,c],key)
    def quad(self, a,b,c,d,key): self.face([a,b,c,d],key)
    def cylinder_z(self,cx,cy,z0,z1,r,key,verts=8,topr=None):
        top_r = r if topr is None else topr
        ring0=[]; ring1=[]
        for i in range(verts):
            a=2*math.pi*i/verts+math.pi/8
            ring0.append((cx+r*math.cos(a),cy+r*math.sin(a),z0))
            ring1.append((cx+top_r*math.cos(a),cy+top_r*math.sin(a),z1))
        for i in range(verts):
            j=(i+1)%verts; self.quad(ring0[i],ring0[j],ring1[j],ring1[i],key)
        self.face(list(reversed(ring0)),key); self.face(ring1,key)
    def roof_gable(self,w,d,eave,ridge,key,front_gable=True,axis="front"):
        if axis == "front":
            self.quad((-w/2,-d/2,eave),(0,-d/2,ridge),(0,d/2,ridge),(-w/2,d/2,eave),key)
            self.quad((0,-d/2,ridge),(w/2,-d/2,eave),(w/2,d/2,eave),(0,d/2,ridge),key)
            if front_gable:
                self.tri((-w/2,-d/2,eave),(w/2,-d/2,eave),(0,-d/2,ridge),"trim" if False else self.wall_mat)
                self.tri((w/2,d/2,eave),(-w/2,d/2,eave),(0,d/2,ridge),self.wall_mat)
        else:
            self.quad((-w/2,-d/2,eave),(w/2,-d/2,eave),(w/2,0,ridge),(-w/2,0,ridge),key)
            self.quad((-w/2,0,ridge),(w/2,0,ridge),(w/2,d/2,eave),(-w/2,d/2,eave),key)
            self.tri((-w/2,-d/2,eave),(-w/2,d/2,eave),(-w/2,0,ridge),self.wall_mat)
            self.tri((w/2,d/2,eave),(w/2,-d/2,eave),(w/2,0,ridge),self.wall_mat)
    def hip_roof(self,w,d,eave,ridge,key):
        # A clipped ridge makes the familiar low hipped Salem roof silhouette.
        rlen=w*0.35
        self.quad((-w/2,-d/2,eave),(w/2,-d/2,eave),(rlen/2,0,ridge),(-rlen/2,0,ridge),key)
        self.quad((w/2,d/2,eave),(-w/2,d/2,eave),(rlen/2,0,ridge),(-rlen/2,0,ridge),key)
        self.tri((-w/2,-d/2,eave),(-w/2,d/2,eave),(-rlen/2,0,ridge),key)
        self.tri((w/2,d/2,eave),(w/2,-d/2,eave),(rlen/2,0,ridge),key)
    def gable_roof_profile(self,w,d,eave,ridge,key,kind="gable",asym=0.0):
        # Roof panels slope from front eave to an offset ridge, then to rear eave.
        xf=asym*w*0.22
        if kind == "saltbox":
            xf=-0.10*w
            # Broad rear slope, short front slope.
            self.quad((-w/2,-d/2,eave),(xf,-d/2,ridge),(xf,d/2,ridge),(-w/2,d/2,eave),key)
            self.quad((xf,-d/2,ridge),(w/2,-d/2,eave),(w/2,d/2,eave),(xf,d/2,ridge),key)
        else:
            self.quad((-w/2,-d/2,eave),(xf,-d/2,ridge),(xf,d/2,ridge),(-w/2,d/2,eave),key)
            self.quad((xf,-d/2,ridge),(w/2,-d/2,eave),(w/2,d/2,eave),(xf,d/2,ridge),key)
    def make_object(self, name):
        me=bpy.data.meshes.new(name+"_Mesh")
        me.from_pydata(self.verts,[],self.faces)
        for m in self.materials: me.materials.append(m)
        for p,mi in zip(me.polygons,self.mi): p.material_index=mi
        me.validate(verbose=False); me.update()
        # Recalculate consistent normals for the flat-sided, closed architectural pieces.
        import bmesh
        bm=bmesh.new(); bm.from_mesh(me)
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        bm.to_mesh(me); bm.free(); me.update()
        o=bpy.data.objects.new(name,me)
        bpy.context.scene.collection.objects.link(o)
        return o

def add_window(b, x, y, z, ww, wh, trim, sill=True, boarded=False, shutters=False, haunted=False):
    b.box((x,y-0.025,z),(ww,0.055,wh),"glass")
    t=0.09 if ww>0.75 else 0.065
    b.box((x-ww/2-t/2,y-0.075,z),(t,0.10,wh+0.16),trim)
    b.box((x+ww/2+t/2,y-0.075,z),(t,0.10,wh+0.16),trim)
    b.box((x,y-0.075,z+wh/2+t/2),(ww+2*t,0.10,t),trim)
    b.box((x,y-0.075,z-wh/2-t/2),(ww+2*t,0.10,t),trim)
    b.box((x,y-0.11,z),(0.055,0.12,wh),trim)
    b.box((x,y-0.11,z),(ww,0.12,0.055),trim)
    if sill: b.box((x,y-0.14,z-wh/2-0.10),(ww+0.28,0.22,0.11),"shadow_trim")
    if shutters:
        sw=max(.14,ww*.20)
        b.box((x-ww/2-sw/2-.11,y-.095,z),(sw,.11,wh*.92),"shadow_trim")
        b.box((x+ww/2+sw/2+.11,y-.095,z),(sw,.11,wh*.92),"shadow_trim")
    if boarded:
        # Two or three crude crossboards catch the silhouette without adding textures.
        for q in (-.28,.10,.38):
            if q < wh/2-.05:
                b.box((x,y-.16,z+q),(ww*.96,.12,.12),"boarded_plank")
    if haunted:
        b.box((x,y-.10,z),(ww*.72,.035,wh*.65),"glass_haunted")
    return int(boarded),int(shutters),int(haunted)

def add_dormer(b,x,y_front,eave,dw,dh,wall,roof,trim):
    zc=eave+dh*.35
    depth=.74
    b.box((x,y_front+depth*.18,zc),(dw,depth,dh*.70),wall)
    wy=y_front-depth*.33-.04
    add_window(b,x,wy,zc,dw*.57,dh*.42,trim,sill=False)
    ztop=zc+dh*.35
    ridgez=ztop+dh*.48
    y0=y_front-depth*.58-.07; y1=y_front+depth*.52
    b.quad((x-dw*.62,y0,ztop),(x,y0,ridgez),(x,y1,ridgez),(x-dw*.62,y1,ztop),roof)
    b.quad((x,y0,ridgez),(x+dw*.62,y0,ztop),(x+dw*.62,y1,ztop),(x,y1,ridgez),roof)
    b.tri((x-dw*.62,y0,ztop),(x+dw*.62,y0,ztop),(x,y0,ridgez),wall)

def roof_for(b, style, roof, w, d, eave, peak, roof_kind, rng):
    over=rng.uniform(.24,.48)
    rw=w+over*2; rd=d+over*2
    if roof_kind in ("gable","cross_gable","saltbox","gambrel"):
        axis="front" if rng.random()<0.44 else "side"
        if roof_kind=="saltbox" or (style=="First_Period" and rng.random()<.35):
            b.gable_roof_profile(rw,rd,eave,peak,roof,"saltbox")
            if axis=="front":
                b.tri((-w/2,-d/2,eave),(w/2,-d/2,eave),(0,-d/2,peak),b.wall_mat)
                b.tri((w/2,d/2,eave),(-w/2,d/2,eave),(0,d/2,peak),b.wall_mat)
        elif roof_kind=="gambrel":
            # Two slopes per side produce a compact gambrel profile.
            knee_x=w*.30; knee_z=eave+(peak-eave)*.48
            for side in (-1,1):
                x0=side*rw/2; x1=side*knee_x; x2=0
                pts0=(x0,-rd/2,eave); pts1=(x1,-rd/2,knee_z); pts2=(x2,-rd/2,peak)
                pts0b=(x0,rd/2,eave); pts1b=(x1,rd/2,knee_z); pts2b=(x2,rd/2,peak)
                b.quad(pts0,pts1,pts1b,pts0b,roof); b.quad(pts1,pts2,pts2b,pts1b,roof)
            b.tri((-w/2,-d/2,eave),(w/2,-d/2,eave),(0,-d/2,peak),b.wall_mat)
            b.tri((w/2,d/2,eave),(-w/2,d/2,eave),(0,d/2,peak),b.wall_mat)
        elif axis=="front":
            b.roof_gable(rw,rd,eave,peak,roof,True,"front")
        else:
            b.roof_gable(rw,rd,eave,peak,roof,True,"side")
        if roof_kind=="cross_gable":
            # Distinct lower front-facing cross gable at a randomized wing.
            wingw=rng.uniform(w*.36,w*.58); wingd=rng.uniform(d*.27,d*.45)
            x=rng.choice([-1,1])*w*.28; yf=-d/2-wingd*.38
            b.box((x,yf,eave-.08),(wingw,wingd,peak-eave*.24),b.wall_mat)
            b.roof_gable(wingw+0.28,wingd+0.28,eave+.18,peak*.91,roof,True,"front")
    elif roof_kind=="hip":
        b.hip_roof(rw,rd,eave,peak,roof)
    elif roof_kind=="mansard":
        # Mansard skirt plus shallow top deck.
        h=max(.6,(peak-eave)*.72); zmid=eave+h*.53
        topw=rw*.65; topd=rd*.64
        b.quad((-rw/2,-rd/2,eave),(rw/2,-rd/2,eave),(topw/2,-topd/2,zmid),(-topw/2,-topd/2,zmid),roof)
        b.quad((rw/2,-rd/2,eave),(rw/2,rd/2,eave),(topw/2,topd/2,zmid),(topw/2,-topd/2,zmid),roof)
        b.quad((rw/2,rd/2,eave),(-rw/2,rd/2,eave),(-topw/2,topd/2,zmid),(topw/2,topd/2,zmid),roof)
        b.quad((-rw/2,rd/2,eave),(-rw/2,-rd/2,eave),(-topw/2,-topd/2,zmid),(-topw/2,topd/2,zmid),roof)
        b.box((0,0,zmid),(topw,topd,.17),roof)
    else: # low roof with parapets
        b.box((0,0,eave+.12),(rw,rd,.30),roof)
        ph=rng.uniform(.45,.85)
        for x in (-rw/2,rw/2): b.box((x,0,eave+ph/2),(0.2,rd,ph),b.wall_mat)
        b.box((0,-rd/2,eave+ph/2),(rw,.2,ph),b.wall_mat)
        b.box((0,rd/2,eave+ph/2),(rw,.2,ph),b.wall_mat)

def derive_profile(style, rng, idx):
    if style=="First_Period":
        return rng.uniform(6.0,9.5),rng.uniform(5.0,7.6),rng.choice([1,2]),rng.choice(["gable","saltbox","gambrel"]),rng.choice(["clapboard","clapboard","timber"])
    if style in ("Colonial_Georgian","Federal","Colonial_Revival"):
        return rng.uniform(6.5,11.5),rng.uniform(5.8,8.5),rng.choice([2,2,3]),rng.choice(["gable","hip","gable"]),"clapboard" if rng.random()<.72 else "brick"
    if style=="Greek_Revival":
        return rng.uniform(6.2,10.5),rng.uniform(5.0,8.0),rng.choice([1,2,2,3]),rng.choice(["gable","hip"]),"clapboard" if rng.random()<.8 else "brick"
    if style=="Italianate_Second_Empire":
        roof=rng.choice(["mansard","flat","hip"])
        return rng.uniform(6.0,10.0),rng.uniform(5.0,8.0),rng.choice([2,3,3]),roof,"brick" if rng.random()<.42 else "clapboard"
    if style=="Victorian_Eclectic":
        return rng.uniform(6.5,11.0),rng.uniform(5.0,8.2),rng.choice([2,2,3]),rng.choice(["cross_gable","gable","mansard","hip"]),rng.choice(["clapboard","clapboard","shingle","brick"])
    if style=="Workers_Vernacular":
        return rng.uniform(4.7,8.0),rng.uniform(4.8,7.4),rng.choice([1,2,2]),rng.choice(["gable","saltbox","flat"]),rng.choice(["clapboard","brick"])
    return rng.uniform(7.0,12.5),rng.uniform(5.0,9.0),rng.choice([2,3,3,4]),rng.choice(["flat","mansard","hip","gable"]),rng.choice(["brick","brick","clapboard"])

def choose_palette(style, facade, rng):
    if facade=="brick" or (style=="Commercial_Civic" and rng.random()<.62):
        wall="brick_"+rng.choice(PALETTES["brick"])[0]
    elif facade=="shingle":
        wall="shingle_"+rng.choice(PALETTES["shingle"])[0]
    else:
        wall="clapboard_"+rng.choice(PALETTES["clapboard"])[0]
    roof="roof_"+rng.choice(PALETTES["roof"])[0]
    return wall,roof

def building(style, idx):
    rng=random.Random(SEED+idx*9173)
    w,d,stories,roof_kind,facade=derive_profile(style,rng,idx)
    wall,roof=choose_palette(style,facade,rng)
    b=MeshBuilder(f"SAL_SHELL_{idx:03d}_{style}")
    b.wall_mat=wall
    features=[]
    foundation=.38
    sh=rng.uniform(2.28,2.62)
    wall_top=foundation+stories*sh
    eave=wall_top
    peak=eave+rng.uniform(1.15,2.3) if roof_kind not in ("flat","mansard") else eave+rng.uniform(.7,1.5)
    # Foundations and primary wall shell.
    b.box((0,0,foundation/2),(w+.30,d+.30,foundation),"foundation")
    b.box((0,0,(wall_top+foundation)/2),(w,d,wall_top-foundation),wall)
    # Offset rear or side ell to create non-identical footprints and silhouettes.
    if rng.random()<(0.30 if style not in ("Workers_Vernacular","Commercial_Civic") else .18):
        side=rng.choice([-1,1]); ew=rng.uniform(w*.28,w*.5); ed=rng.uniform(d*.3,d*.62)
        ex=side*(w/2+ew*.36); ey=rng.uniform(-.18,.18)*d
        eh=rng.uniform(sh*1.1,sh*2.0); ez=foundation+eh/2
        b.box((ex,ey,ez),(ew,ed,eh),wall)
        if rng.random()<.65:
            b.hip_roof(ew+.25,ed+.25,foundation+eh,foundation+eh+.62,roof)
        else:
            b.roof_gable(ew+.25,ed+.25,foundation+eh,foundation+eh+.8,roof,True,"front")
        features.append("offset side or rear ell")
    # Architectural roof form, trim fascia, chimneys.
    roof_for(b,style,roof,w,d,eave,peak,roof_kind,rng)
    b.box((0,-d/2-.04,foundation+.18),(w+.03,.12,.18),"shadow_trim")
    if stories>=2 and rng.random()<.78:
        b.box((0,-d/2-.055,foundation+sh),(w+.10,.12,.12),"trim")
    if style in ("Federal","Greek_Revival","Colonial_Revival") or (style=="Colonial_Georgian" and rng.random()<.7):
        for x in (-w/2+.12,w/2-.12): b.box((x,-d/2-.08,wall_top*.53),(.18,.16,wall_top-foundation-.15),"trim")
    # Regular facade bays, varied story by story.
    floor_window_w=rng.uniform(.62,.95)
    door_x=0 if rng.random()<.68 else rng.choice([-1,1])*w*.28
    door_w=rng.uniform(.82,1.18)
    store=style=="Commercial_Civic" and rng.random()<.65
    boarded_windows=0; shuttered_windows=0; haunted_windows=0; window_count=0
    first_story_centers=[]
    if store:
        # A deep, readable street-level shopfront with entry, display panes and sign band.
        door_x=rng.choice([-1,1])*w*.27
        shop_y=-d/2-.13
        pane_w=max(1.0,w*.24)
        for x in (-w*.27,w*.27):
            if abs(x-door_x)>door_w*.7:
                b.box((x,shop_y,foundation+sh*.55),(pane_w,.07,sh*.96),"glass")
                b.box((x-pane_w/2-.05,shop_y-.06,foundation+sh*.55),(.10,.10,sh*1.05),"trim")
                b.box((x+pane_w/2+.05,shop_y-.06,foundation+sh*.55),(.10,.10,sh*1.05),"trim")
        b.box((0,shop_y-.08,foundation+sh*.96),(w*.93,.18,.32),"sign_dark")
        b.box((0,shop_y-.18,foundation+sh*.95),(w*.28,.03,.11),"sign_paper")
        b.box((door_x,shop_y-.05,foundation+sh*.52),(door_w,.08,sh*.92),"door_wood")
        first_story_centers=[]
        features.append("street-level shop glazing and sign band")
    else:
        n=rng.choice([2,2,3,3,4]) if w<9.5 else rng.choice([3,3,4,5])
        margin=w*.13
        xs=[-w/2+margin+(w-2*margin)*(i+.5)/n for i in range(n)]
        first_story_centers=xs
        # Door is a separate solid panel with transom and optional pediment.
        b.box((door_x,-d/2-.08,foundation+sh*.44),(door_w,.12,sh*.82),"door_wood")
        b.box((door_x,-d/2-.15,foundation+sh*.86),(door_w*.88,.10,.24),"glass")
        if style in ("Federal","Greek_Revival","Colonial_Revival"):
            for x in (door_x-door_w*.70,door_x+door_w*.70):
                b.box((x,-d/2-.13,foundation+sh*.44),(.10,.20,sh*.92),"trim")
            if style!="Greek_Revival" or rng.random()<.75:
                b.box((door_x,-d/2-.14,foundation+sh*1.02),(door_w*2.15,.22,.18),"trim")
        for x in xs:
            if abs(x-door_x)<door_w*.85: continue
            boarded=rng.random() < (.17 if style in ("First_Period","Workers_Vernacular") else .055)
            shutters=style in ("Colonial_Georgian","Federal","Greek_Revival","Colonial_Revival") and rng.random()<.32
            haunted=rng.random()<.018
            a,c,h=add_window(b,x,-d/2-.08,foundation+sh*.59,floor_window_w,sh*.48,"trim",boarded=boarded,shutters=shutters,haunted=haunted)
            boarded_windows+=a; shuttered_windows+=c; haunted_windows+=h; window_count+=1
    # Upper windows and occasional asymmetrical/story-specific changes.
    for story in range(1,stories):
        z=foundation+story*sh+sh*.57
        n=max(2,min(5,int(w/2.1)))
        if style in ("First_Period","Workers_Vernacular") and rng.random()<.38: n=max(2,n-1)
        margin=w*.14
        xs=[-w/2+margin+(w-2*margin)*(i+.5)/n for i in range(n)]
        for x in xs:
            ww=floor_window_w*rng.uniform(.82,1.08)
            wh=sh*rng.uniform(.40,.52)
            if rng.random()<.08 and style=="Victorian_Eclectic": ww*=1.45
            boarded=rng.random() < (.15 if style in ("First_Period","Workers_Vernacular") else .045)
            shutters=style in ("Colonial_Georgian","Federal","Greek_Revival","Colonial_Revival") and rng.random()<.30
            haunted=rng.random()<.02
            a,c,h=add_window(b,x,-d/2-.08,z,ww,wh,"brick_trim" if facade=="brick" else "trim",boarded=boarded,shutters=shutters,haunted=haunted)
            boarded_windows+=a; shuttered_windows+=c; haunted_windows+=h; window_count+=1
    if boarded_windows: features.append(f"{boarded_windows} boarded window(s)")
    if shuttered_windows: features.append("louvered shutter details")
    if haunted_windows: features.append("faint sickly window glow")
    # Variety features layered over the base massing.
    if style=="First_Period":
        # Thick central chimney and some hand-hewn corner posts.
        cx=rng.choice([-1,1])*rng.uniform(.05,.18)*w
        b.box((cx,0,peak+.1),(rng.uniform(.5,.75),rng.uniform(.55,.8),rng.uniform(1.0,2.0)),"foundation")
        features.append("oversized central chimney")
        for x in (-w/2+.16,w/2-.16):
            b.box((x,-d/2-.11,wall_top*.48),(.20,.15,wall_top-foundation),"shadow_trim")
    if style=="Greek_Revival":
        # Pedimented gable-end portico: columns and triangular roof cue.
        porch_w=w*rng.uniform(.44,.70); porch_d=rng.uniform(1.0,1.65)
        for x in (-porch_w/2,0,porch_w/2):
            b.box((x,-d/2-porch_d,foundation+sh*.95),(.17,.17,sh*1.9),"trim")
        b.box((0,-d/2-porch_d,foundation+sh*1.92),(porch_w+.45,porch_d+.34,.22),"trim")
        b.tri((-porch_w/2-.2,-d/2-porch_d-.17,foundation+sh*2.03),(porch_w/2+.2,-d/2-porch_d-.17,foundation+sh*2.03),(0,-d/2-porch_d-.17,foundation+sh*2.48),"trim")
        features.append("pedimented column portico")
    if style in ("Federal","Colonial_Revival") and rng.random()<.67:
        # Small lightwell/entry canopy and fanlight hint.
        b.box((door_x,-d/2-.25,foundation+sh*1.18),(door_w*1.55,.55,.14),roof)
        for x in (door_x-door_w*.72,door_x+door_w*.72): b.box((x,-d/2-.48,foundation+sh*.70),(.12,.12,sh*1.25),"trim")
    if style in ("Victorian_Eclectic","Italianate_Second_Empire") and rng.random()<.72:
        # Bay window at one or more levels; projecting geometry changes the silhouette.
        bx=rng.choice([-1,1])*w*rng.uniform(.20,.34)
        levels=rng.choice([1,1,2])
        for story in range(levels):
            bz=foundation+story*sh+sh*.57
            bw=rng.uniform(1.05,1.65); bh=sh*.55; proj=rng.uniform(.35,.62)
            b.box((bx,-d/2-proj/2-.03,bz),(bw,proj,bh),wall)
            b.box((bx,-d/2-proj-.06,bz),(bw*.78,.045,bh*.72),"glass")
            b.box((bx,-d/2-proj-.09,bz+bh*.39),(bw+.14,.12,.10),"trim")
            b.box((bx,-d/2-proj-.09,bz-bh*.39),(bw+.14,.12,.10),"trim")
        features.append("projecting bay window")
        if style=="Victorian_Eclectic" and roof_kind in ("cross_gable","gable") and rng.random()<.35:
            tx=rng.choice([-1,1])*w*.36
            b.cylinder_z(tx,-d/2-.18,wall_top-.1,wall_top+sh*.95,.55,"trim",verts=8)
            b.cylinder_z(tx,-d/2-.18,wall_top+sh*.90,wall_top+sh*1.55,.72,roof,verts=8,topr=.07)
            features.append("octagonal corner turret")
    if stories>=2 and roof_kind in ("gable","cross_gable","hip") and rng.random()<.31:
        n=rng.choice([1,1,2,3])
        maxoff=w*.34
        if n==1: xs=[rng.uniform(-maxoff,maxoff)]
        else: xs=[(-maxoff + 2*maxoff*i/(n-1)) for i in range(n)]
        for dx in xs:
            add_dormer(b,dx,-d/2-.02,eave,rng.uniform(.82,1.22),rng.uniform(.95,1.28),wall,roof,"trim")
        features.append(f"{n} front roof dormer(s)")
    if style=="Italianate_Second_Empire":
        # Deep cornice brackets with measured repetition.
        n=max(5,int(w/.85))
        for i in range(n+1):
            x=-w/2+w*i/n
            b.box((x,-d/2-.13,wall_top-.22),(.12,.18,.38),"trim")
        features.append("deep bracketed cornice")
        if roof_kind=="mansard":
            for x in (-w*.27,w*.27):
                b.box((x,-d/2-.37,wall_top+.40),(1.05,.12,.82),"glass")
    if style=="Commercial_Civic":
        # Brick lintels, cornice lines and one civic parapet marker.
        b.box((0,-d/2-.12,wall_top-.3),(w+.24,.20,.22),"brick_trim")
        if stories>=3:
            b.box((0,-d/2-.18,wall_top+.20),(w*.62,.28,.48),"foundation")
        if roof_kind=="flat" and rng.random()<.45:
            b.box((0,0,peak+.25),(1.1,.95,.5),"foundation")
        features.append("street-facing masonry cornice")
    if style=="Workers_Vernacular" and rng.random()<.45:
        # Lean-to or enclosed entry hood typical of modest utilitarian shells.
        b.box((door_x,-d/2-.48,foundation+sh*.89),(door_w*1.8,.94,.16),roof)
        b.box((door_x-door_w*.8,-d/2-.82,foundation+sh*.44),(.12,.12,sh*.9),"shadow_trim")
        b.box((door_x+door_w*.8,-d/2-.82,foundation+sh*.44),(.12,.12,sh*.9),"shadow_trim")
        features.append("lean-to entry hood")
    # Porticos and porches appear with controlled irregularity, not on every shell.
    porch_chance={"First_Period":.22,"Colonial_Georgian":.42,"Federal":.48,"Greek_Revival":.90,"Italianate_Second_Empire":.32,"Victorian_Eclectic":.63,"Colonial_Revival":.60,"Workers_Vernacular":.30,"Commercial_Civic":.18}[style]
    if rng.random()<porch_chance and style!="Greek_Revival":
        pw=min(w*rng.uniform(.28,.58),w-.8); pd=rng.uniform(.75,1.45); pz=foundation+sh*1.15
        b.box((0,-d/2-pd*.62,foundation+.18),(pw+0.2,pd,.22),"foundation")
        for x in (-pw/2,pw/2): b.box((x,-d/2-pd, pz/2+foundation*.45),(.14,.14,pz-foundation*.55),"trim")
        b.box((0,-d/2-pd,pz),(pw+.35,pd+.18,.16),roof)
        b.box((0,-d/2-pd-.15,foundation+.14),(pw*.3,.55,.24),"stone_light")
        features.append("front porch")
    # Chimneys: paired end stacks, asymmetric projections, or none on later shops.
    chimney_count=0 if style=="Commercial_Civic" and rng.random()<.6 else rng.choice([1,1,2])
    for ci in range(chimney_count):
        cx=rng.choice([-1,1])*w*rng.uniform(.27,.39)
        cy=rng.uniform(-d*.20,d*.24)
        h=rng.uniform(.85,1.7)
        b.box((cx,cy,peak+h*.38),(rng.uniform(.38,.58),rng.uniform(.42,.65),h),"foundation")
        b.box((cx,cy,peak+h*.87),(rng.uniform(.52,.70),rng.uniform(.55,.78),.14),"stone_light")
    if chimney_count: features.append(f"{chimney_count} roof chimney(s)")
    # Sparse shingle or brick quoin accents, kept silhouette- and mobile-friendly.
    if style in ("Federal","Greek_Revival","Colonial_Revival") and facade=="brick" and rng.random()<.55:
        for z in [foundation+.12,wall_top-.12]:
            for x in (-w/2+.11,w/2-.11): b.box((x,-d/2-.08,z),(.16,.12,.22),"brick_trim")
    obj=b.make_object(f"SAL_SHELL_{idx:03d}_{style}_{roof_kind}")
    tri=sum(len(p.vertices)-2 for p in obj.data.polygons)
    dims=[round(float(v),2) for v in obj.dimensions]
    features.insert(0,f"{stories}-story {style.replace('_',' ').lower()} shell")
    features.append(roof_kind.replace("_"," ")+" roof")
    features=list(dict.fromkeys(features))
    record={"id":f"SAL-SHELL-{idx:03d}","asset_name":obj.name,"style_family":style,"facade_material":facade,"stories":stories,"roof_form":roof_kind,"dimensions_m":json.dumps(dims),"triangle_count":tri,"features":"; ".join(features),"filename":obj.name+".glb","object":obj}
    return record

def export_one(obj,path):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True); bpy.context.view_layer.objects.active=obj
    bpy.ops.export_scene.gltf(filepath=path,export_format="GLB",use_selection=True,export_apply=True,export_materials="EXPORT",export_cameras=False,export_lights=False,export_yup=True)

def main():
    # Clear default scene while leaving globally registered materials in a clean file.
    bpy.ops.object.select_all(action="SELECT"); bpy.ops.object.delete(use_global=False)
    for c in list(bpy.data.collections):
        if c.name!="Collection": bpy.data.collections.remove(c)
    rng=random.Random(SEED)
    style_seq=[]
    for style,count in STYLE_COUNTS.items(): style_seq.extend([style]*count)
    rng.shuffle(style_seq)
    assert len(style_seq)==COUNT
    root=bpy.context.scene.collection
    library=bpy.data.collections.new("SALEM_500_ORIGINAL_BUILDING_SHELLS")
    root.children.link(library)
    records=[]
    for idx,style in enumerate(style_seq,1):
        rec=building(style,idx)
        obj=rec["object"]
        # Export each shell as a clean, grounded origin-centered standalone GLB.
        path=os.path.join(INDIV,rec["filename"])
        export_one(obj,path)
        rec["file_size_bytes"]=os.path.getsize(path)
        # Gallery placement is for browsing only; source and individual GLBs remain grounded.
        cols=25; cell=16.5
        x=((idx-1)%cols)*cell; y=((idx-1)//cols)*cell
        obj.location=(x,y,0)
        for c in list(obj.users_collection): c.objects.unlink(obj)
        library.objects.link(obj)
        obj["asset_id"]=rec["id"]; obj["style_family"]=style
        obj["roof_form"]=rec["roof_form"]; obj["individual_glb_origin"]="(0, 0, 0)"
        records.append(rec)
        if idx%25==0: print(f"Generated {idx}/{COUNT}",flush=True)
    # Configure gallery scene; no extra ground objects are included in model exports.
    scene=bpy.context.scene
    scene.unit_settings.system="METRIC"
    scene.render.engine="BLENDER_EEVEE_NEXT"
    scene.render.resolution_x=1800; scene.render.resolution_y=1800; scene.render.resolution_percentage=100
    scene.render.image_settings.file_format="PNG"; scene.render.image_settings.color_mode="RGBA"
    scene.view_settings.view_transform="Standard"; scene.view_settings.look="Medium High Contrast"
    scene.render.film_transparent=False
    scene.world.color=(.025,.025,.03)
    # Export a browsing gallery. Objects remain separate and keep their SAL-SHELL names.
    bpy.ops.object.select_all(action="DESELECT")
    for obj in library.objects: obj.select_set(True)
    bpy.context.view_layer.objects.active=library.objects[0]
    gallery_path=os.path.join(ROOT,"Salem_500_Building_Shells_Gallery.glb")
    bpy.ops.export_scene.gltf(filepath=gallery_path,export_format="GLB",use_selection=True,export_apply=True,export_materials="EXPORT",export_cameras=False,export_lights=False,export_yup=True)
    # Save a native Blender inspection scene.
    blend_path=os.path.join(ROOT,"Salem_500_Building_Shells.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)
    # Render a contact sheet from the first 100 randomly interleaved style samples.
    # Duplicates and lighting are temporary so the saved editable source stays clean.
    sample_coll=bpy.data.collections.new("TEMP_PREVIEW_STAGE")
    root.children.link(sample_coll)
    sample_records=records[:100]
    for j,rec in enumerate(sample_records):
        src_obj=rec["object"]
        cp=src_obj.copy(); cp.data=src_obj.data
        sample_coll.objects.link(cp)
        cp.location=((j%10)*18.0,(j//10)*18.0,0)
    bpy.ops.mesh.primitive_plane_add(size=205,location=(81,81,-.14))
    ground=bpy.context.object; ground.name="TEMP_PREVIEW_GROUND"
    ground.data.materials.append(mat("SAL_preview_ground",(0.035,0.040,0.043)))
    for c in list(ground.users_collection): c.objects.unlink(ground)
    sample_coll.objects.link(ground)
    light_data=bpy.data.lights.new("TEMP_PREVIEW_KEY","AREA"); light_data.energy=44000; light_data.shape="DISK"; light_data.size=72
    light=bpy.data.objects.new("TEMP_PREVIEW_KEY",light_data); sample_coll.objects.link(light); light.location=(30,-36,75)
    light.rotation_euler=(Vector((65,65,0))-light.location).to_track_quat("-Z","Y").to_euler()
    fill_data=bpy.data.lights.new("TEMP_PREVIEW_FILL","AREA"); fill_data.energy=26000; fill_data.size=92
    fill=bpy.data.objects.new("TEMP_PREVIEW_FILL",fill_data); sample_coll.objects.link(fill); fill.location=(125,112,62)
    fill.rotation_euler=(Vector((65,65,0))-fill.location).to_track_quat("-Z","Y").to_euler()
    cam_data=bpy.data.cameras.new("TEMP_PREVIEW_CAMERA"); cam_data.type="ORTHO"; cam_data.ortho_scale=204
    cam=bpy.data.objects.new("TEMP_PREVIEW_CAMERA",cam_data); sample_coll.objects.link(cam)
    target=Vector((81,81,7.0)); cam.location=target+Vector((0,-205,205)); cam.rotation_euler=(target-cam.location).to_track_quat("-Z","Y").to_euler()
    scene.camera=cam
    scene.view_settings.exposure=1.1
    scene.render.resolution_x=1800; scene.render.resolution_y=1800; scene.render.resolution_percentage=100
    scene.render.image_settings.file_format="PNG"; scene.render.image_settings.color_mode="RGBA"
    scene.render.filepath=os.path.join(ROOT,"Salem_500_Building_Shells_Preview_001-100.png")
    bpy.ops.render.render(write_still=True)
    # Leave the blend file focused on the clean gallery, not the temporary render rig.
    for o in list(sample_coll.objects): bpy.data.objects.remove(o,do_unlink=True)
    bpy.data.collections.remove(sample_coll)
    scene.camera=None
    # Inventory.
    csv_path=os.path.join(ROOT,"Salem_500_Building_Shells_Inventory.csv")
    cols=["id","asset_name","style_family","facade_material","stories","roof_form","dimensions_m","triangle_count","features","filename","file_size_bytes"]
    with open(csv_path,"w",newline="",encoding="utf-8") as f:
        writer=csv.DictWriter(f,fieldnames=cols); writer.writeheader()
        for r in records: writer.writerow({k:r[k] for k in cols})
    # Plain-language index and build notes.
    readme=os.path.join(ROOT,"README_Salem_500_Building_Shells.md")
    with open(readme,"w",encoding="utf-8") as f:
        f.write("""# Salem Witchcraft RPG — 500 Building Shells\n\n""")
        f.write("Original procedural low-poly building shells for the Android Salem Witchcraft RPG. The designs are Salem-inspired architectural interpretations, not address-accurate replicas and not copies of individual reference photographs. All meshes were generated from scratch.\n\n")
        f.write("## Included\n\n- `Individual_GLB/`: 500 separate GLB shells; each is centered on a ground-level origin and can be imported on its own.\n- `Salem_500_Building_Shells_Gallery.glb`: all 500 named objects arranged in a browsing grid. The grid positions are for preview only.\n- `Salem_500_Building_Shells.blend`: editable Blender gallery source.\n- `Salem_500_Building_Shells_Inventory.csv`: per-model style, stories, roof, dimensions, triangle count, features, and filename.\n- `generate_salem_shells_500.py`: reproducible generator.\n\n## Style families\n\nThe source-guided mix includes First Period, Colonial/Georgian, Federal, Greek Revival, Italianate/Second Empire, Victorian eclectic, Colonial Revival, workers' vernacular, and commercial/civic forms. Features are recombined across unique dimensions, façades, roof types, porch layouts, bays, windows, chimneys, and material colors.\n\n## Mobile use\n\nThese are lightweight flat-color shells with no interior rooms and no texture maps. Use the individual GLBs for production placement; use the gallery file only to browse. The inventory triangle count is a model-level estimate. Android performance still needs to be profiled in the target game engine, especially for draw calls and material batching.\n\n## Architectural reference notes\n\nThe Salem architectural-style categories and form cues were informed by Historic Salem's public style guide and the City of Salem historic-district design guidelines. Those references discuss the city's range from First Period houses to Federal, Greek Revival, Italianate, Second Empire, late Victorian eclectic, and Colonial Revival forms, with material and roofline variation across neighborhoods. The models interpret these broad cues rather than tracing a photographed building.\n\nReference pages: https://historicsalem.org/learn/architectural-styles/ ; https://historicsalem.org/app/uploads/2026/03/City-of-Salem-Historical-Commission-Design-Guidelines-2022.pdf\n""")
    # Keep the generation source inside the archive as well as beside this script.
    src=os.path.join(os.path.dirname(ROOT),"generate_salem_shells_500.py")
    shutil.copy2(src,os.path.join(ROOT,"generate_salem_shells_500.py"))
    # The asset cache is shipped as one portable archive; individual files remain browsable when unzipped.
    zip_path=os.path.join(ROOT,"Salem_500_Original_Building_Shells_Android_Cache.zip")
    for fn in os.listdir(ROOT):
        if fn.endswith(".blend1"):
            os.remove(os.path.join(ROOT,fn))
    with zipfile.ZipFile(zip_path,"w",zipfile.ZIP_DEFLATED,compresslevel=6) as z:
        for base,dirs,files in os.walk(ROOT):
            dirs[:] = [d for d in dirs if d not in ("__pycache__",)]
            for fn in files:
                if fn==os.path.basename(zip_path): continue
                full=os.path.join(base,fn)
                z.write(full,os.path.relpath(full,ROOT))
    print(json.dumps({"count":len(records),"gallery":gallery_path,"blend":blend_path,"zip":zip_path,"csv":csv_path,"styles":STYLE_COUNTS,"triangles_min":min(r["triangle_count"] for r in records),"triangles_max":max(r["triangle_count"] for r in records),"triangles_mean":round(sum(r["triangle_count"] for r in records)/len(records),1)}),flush=True)

if __name__=="__main__": main()
