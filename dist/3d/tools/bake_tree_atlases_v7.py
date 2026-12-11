"""Bake compact Salem tree foliage cards and far impostors from offline hero GLBs.

Run with Blender 4.x:
  blender -b --python tools/bake_tree_atlases_v7.py -- --source-dir /path/to/hero_models --output-dir assets/trees/v7
The source GLBs stay outside the game repository. The three available hero specimens are
used as physical leaf geometry references; missing families receive original procedural cards.
"""
import argparse
import math
import os
import sys
import tempfile
import bpy
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from mathutils import Vector

TILE = 512
COLOR_SIZE = 768
NORMAL_SIZE = 512
TRANSMISSION_SIZE = 256
IMPOSTOR_SIZE = (512, 256)
FAMILIES = {
    "palmate": ("sugar-maple.glb", "Sugar Maple"),
    "lobed": ("london-plane.glb", "London Plane"),
    "oval": ("callery-pear.glb", "Callery Pear"),
}
IMPOSTORS = {
    "broad-maple": "sugar-maple.glb",
    "red-maple": "red-maple.glb",
    "norway-maple": "norway-maple.glb",
    "london-plane": "london-plane.glb",
    "callery-pear": "callery-pear.glb",
}
PROCEDURAL = ("compound", "heart", "needle", "fan", "narrow")


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def set_color_mask_material(obj, mode):
    mat = bpy.data.materials.new("Salem V7 atlas bake " + mode)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    n, links = nt.nodes, nt.links
    out = n.new("ShaderNodeOutputMaterial")
    attr = n.new("ShaderNodeAttribute")
    attr.attribute_name = "Color"
    emission = n.new("ShaderNodeEmission")
    emission.inputs["Strength"].default_value = 1.0
    links.new(attr.outputs["Color"], emission.inputs["Color"])
    mask = None
    if mode == "leaf":
        bw = n.new("ShaderNodeRGBToBW")
        links.new(attr.outputs["Color"], bw.inputs["Color"])
        mask = n.new("ShaderNodeMath")
        mask.operation = "GREATER_THAN"
        mask.inputs[1].default_value = 0.10
        links.new(bw.outputs["Val"], mask.inputs[0])
    else:
        geo = n.new("ShaderNodeNewGeometry")
        sep = n.new("ShaderNodeSeparateXYZ")
        links.new(geo.outputs["Position"], sep.inputs["Vector"])
        mask = n.new("ShaderNodeMath")
        mask.operation = "GREATER_THAN"
        mask.inputs[1].default_value = 0.15
        links.new(sep.outputs["Z"], mask.inputs[0])
    trans = n.new("ShaderNodeBsdfTransparent")
    mix = n.new("ShaderNodeMixShader")
    links.new(mask.outputs[0], mix.inputs[0])
    links.new(trans.outputs[0], mix.inputs[1])
    links.new(emission.outputs[0], mix.inputs[2])
    links.new(mix.outputs[0], out.inputs["Surface"])
    mat.surface_render_method = "DITHERED"
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return mat


def scene_for_render(width, height, samples=2):
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE_NEXT"
    scene.eevee.taa_render_samples = samples
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.film_transparent = True
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "Medium High Contrast"
    scene.view_settings.exposure = 0
    scene.view_settings.gamma = 1
    scene.world = bpy.data.worlds.new("Transparent atlas world")
    scene.world.use_nodes = True
    scene.world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.2, 0.2, 0.2, 1)
    scene.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0
    cam_data = bpy.data.cameras.new("Atlas camera")
    cam_data.type = "ORTHO"
    cam = bpy.data.objects.new("Atlas camera", cam_data)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return scene, cam


def render_view(scene, cam, target, direction, scale, path, resolution=TILE):
    scene.render.resolution_x = resolution
    scene.render.resolution_y = resolution
    cam.data.ortho_scale = scale
    tgt = Vector(target)
    direction = Vector(direction).normalized()
    cam.location = tgt + direction * 24
    cam.rotation_euler = (tgt - cam.location).to_track_quat("-Z", "Y").to_euler()
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    return Image.open(path).convert("RGBA")


def render_leaf_family(source_path, family, output_dir, temp_dir):
    reset_scene()
    bpy.ops.import_scene.gltf(filepath=source_path)
    obj = max((o for o in bpy.context.scene.objects if o.type == "MESH"), key=lambda o: len(o.data.polygons))
    for other in list(bpy.context.scene.objects):
        if other != obj:
            bpy.data.objects.remove(other, do_unlink=True)
    set_color_mask_material(obj, "leaf")
    scene, cam = scene_for_render(TILE, TILE, samples=2)
    atlas = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    targets = [(-0.65, -0.1, 9.2), (0.75, 0.15, 10.0), (-0.1, 0.8, 10.8), (0.2, -0.75, 8.7)]
    directions = [(0, -1, 0.08), (1, 0, 0.08), (0, 1, 0.08), (-1, 0, 0.08)]
    for i, (target, direction) in enumerate(zip(targets, directions)):
        tile = render_view(scene, cam, target, direction, 1.2, os.path.join(temp_dir, family + "_leaf_" + str(i) + ".png"))
        atlas.alpha_composite(tile, ((i % 2) * TILE, (i // 2) * TILE))
    atlas.save(os.path.join(output_dir, family + "-color.png"), optimize=True)
    return os.path.join(output_dir, family + "-color.png")


def render_impostor(source_path, key, output_dir, temp_dir):
    reset_scene()
    bpy.ops.import_scene.gltf(filepath=source_path)
    obj = max((o for o in bpy.context.scene.objects if o.type == "MESH"), key=lambda o: len(o.data.polygons))
    for other in list(bpy.context.scene.objects):
        if other != obj:
            bpy.data.objects.remove(other, do_unlink=True)
    set_color_mask_material(obj, "tree")
    scene, cam = scene_for_render(256, 256, samples=1)
    atlas = Image.new("RGBA", (1024, 512), (0, 0, 0, 0))
    for i in range(8):
        angle = 2 * math.pi * i / 8
        direction = (math.cos(angle), math.sin(angle), 0.12)
        tile = render_view(scene, cam, (0, 0, 8.0), direction, 18.5, os.path.join(temp_dir, key + "_impostor_" + str(i) + ".png"), 256)
        atlas.alpha_composite(tile, ((i % 4) * 256, (i // 4) * 256))
    atlas.save(os.path.join(output_dir, key + "-8view.png"), optimize=True)
    return os.path.join(output_dir, key + "-8view.png")


def leaf_polygon(cx, cy, rx, ry, family, angle, seed, count=64):
    pts = []
    for i in range(count):
        t = 2 * math.pi * i / count
        if family == "heart":
            x = 16 * math.sin(t) ** 3 / 17
            y = (13 * math.cos(t) - 5 * math.cos(2*t) - 2 * math.cos(3*t) - math.cos(4*t)) / 17
            x, y = x, -y
        elif family == "lobed":
            rad = 0.71 + 0.24 * max(0, math.cos(5*t + 0.22)) + 0.035 * math.sin(17*t + seed)
            x, y = rad * math.cos(t), rad * math.sin(t)
        elif family == "narrow":
            rad = max(0.045, math.sin(t)) * (1.0 + 0.025 * math.sin(15*t + seed))
            x, y = math.cos(t) * rad, math.sin(t)
        else:
            rad = 1.0 + 0.025 * math.sin(13*t + seed) + 0.012 * math.sin(29*t + seed*2)
            x, y = rad * math.cos(t), rad * math.sin(t)
        x *= rx
        y *= ry
        ca, sa = math.cos(angle), math.sin(angle)
        pts.append((cx + x * ca - y * sa, cy + x * sa + y * ca))
    return pts


def draw_gradient_leaf(image, polygon, seed, base):
    w, h = image.size
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).polygon(polygon, fill=255)
    bounds = mask.getbbox()
    if not bounds:
        return
    x0, y0, x1, y1 = bounds
    rng = np.random.default_rng(seed)
    yy = np.linspace(0, 1, max(1, y1 - y0))[:, None]
    variation = rng.normal(0, 3.8, (max(1, y1-y0), max(1, x1-x0)))
    light = np.clip(0.74 + 0.34 * (1 - yy) + variation / 255, 0.38, 1.15)
    rgb = np.zeros((max(1, y1-y0), max(1, x1-x0), 4), dtype=np.uint8)
    for c in range(3):
        rgb[:, :, c] = np.clip(base[c] * light, 0, 255).astype(np.uint8)
    rgb[:, :, 3] = 255
    patch = Image.fromarray(rgb, "RGBA")
    leafmask = mask.crop(bounds)
    patch.putalpha(leafmask)
    image.alpha_composite(patch, (x0, y0))
    draw = ImageDraw.Draw(image, "RGBA")
    # Midrib and paired fine veins give the card a readable leaf surface at close range.
    if len(polygon) > 8:
        start = polygon[0]
        end = polygon[len(polygon)//2]
        vein = tuple(max(0, min(255, int(c * 0.62))) for c in base) + (220,)
        draw.line([start, end], fill=vein, width=max(1, int(min(x1-x0, y1-y0) / 90)))
        for t in (0.2, 0.34, 0.48, 0.62, 0.76):
            x = start[0] + (end[0]-start[0])*t
            y = start[1] + (end[1]-start[1])*t
            # Short angled vein strokes stay within the leaf's silhouette.
            span = (x1-x0) * (0.25 * math.sin(math.pi*t))
            for side in (-1, 1):
                draw.line([(x, y), (x + side*span, y - span*0.36)], fill=vein, width=1)


def procedural_family(family, output_dir):
    atlas = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    for tile in range(4):
        ox, oy = (tile % 2) * TILE, (tile // 2) * TILE
        card = Image.new("RGBA", (TILE, TILE), (0, 0, 0, 0))
        draw = ImageDraw.Draw(card, "RGBA")
        rng = np.random.default_rng(1100 + tile * 73 + len(family))
        green = [(57, 75, 43), (72, 89, 49), (92, 100, 58), (111, 111, 65), (105, 89, 56)]
        if family == "compound":
            # Slender rachis and opposite leaflet pairs, not a broad maple-shaped cluster.
            for stem in range(5):
                sx = int(60 + stem * 100 + rng.normal(0, 10)); sy = int(450 + rng.normal(0, 18))
                ex = int(sx + rng.normal(0, 70)); ey = int(45 + rng.normal(0, 22))
                draw.line([(sx, sy), ((sx+ex)//2, (sy+ey)//2), (ex, ey)], fill=(65, 59, 43, 245), width=5)
                for j in range(6):
                    t = (j + 1) / 7
                    x = sx + (ex-sx)*t; y = sy + (ey-sy)*t
                    for side in (-1, 1):
                        cx = x + side * (24 + 4*j); cy = y - 14
                        angle = math.atan2(ey-sy, ex-sx) + side * 0.42
                        poly = leaf_polygon(cx, cy, 25+2*j, 11+int(rng.integers(0,5)), "oval", angle, float(rng.random()))
                        draw_gradient_leaf(card, poly, abs(stem*97+j*7+side), green[int(rng.integers(0,len(green)))])
        elif family == "needle":
            # Multiple woody sprays with fine needles; crossed directions reduce billboard repetition.
            for spray in range(13):
                cx = int(rng.integers(55, 465)); cy = int(rng.integers(60, 470))
                angle = float(rng.uniform(-1.5, 1.5)); length = float(rng.uniform(90, 175))
                dx, dy = math.cos(angle), math.sin(angle)
                draw.line([(cx-dx*length*.42, cy-dy*length*.42), (cx+dx*length*.58, cy+dy*length*.58)], fill=(72, 63, 44, 230), width=5)
                for n in range(26):
                    t = float(rng.uniform(-0.4, 0.6)); px, py = cx+dx*length*t, cy+dy*length*t
                    side = -1 if n % 2 else 1; ang = angle + side * float(rng.uniform(.5, 1.2))
                    end = (px + math.cos(ang)*float(rng.uniform(28, 66)), py + math.sin(ang)*float(rng.uniform(28, 66)))
                    tone = green[int(rng.integers(0, len(green)))]
                    draw.line([(px,py), end], fill=(*tone, int(rng.integers(175, 245))), width=int(rng.integers(2, 5)))
        elif family == "fan":
            for leaf in range(12):
                bx, by = int(rng.integers(80, 450)), int(rng.integers(300, 465))
                spread = float(rng.uniform(65, 105)); height = float(rng.uniform(115, 170)); ang = float(rng.uniform(-0.35, 0.35))
                ca, sa = math.cos(ang), math.sin(ang); pts=[(bx,by)]
                for k in range(37):
                    t=-math.pi*0.47 + math.pi*0.94*k/36
                    rad=1.0+0.035*math.sin(9*t+leaf)
                    x=math.sin(t)*spread*rad; y=-math.cos(t)*height*rad
                    pts.append((bx+x*ca-y*sa, by+x*sa+y*ca))
                tone=green[int(rng.integers(0,len(green)))]; draw_gradient_leaf(card,pts,leaf+tile*53,tone)
                tip=(bx+math.sin(ang)*spread*.2,by-height*.42)
                draw.line([(bx,by),tip],fill=(72,65,46,215),width=3)
                for vein in range(-3,4):
                    end=(bx+vein*spread*.18,by-height*.45)
                    draw.line([tip,end],fill=(85,78,52,170),width=2)
        else:  # heart
            for leaf in range(16):
                cx, cy = int(rng.integers(80, 445)), int(rng.integers(70, 450))
                rx, ry = float(rng.uniform(44, 80)), float(rng.uniform(48, 92))
                angle = float(rng.uniform(-0.55, 0.55))
                base = green[int(rng.integers(0, len(green)))]
                poly = leaf_polygon(cx, cy, rx, ry, "heart", angle, float(rng.random()))
                draw_gradient_leaf(card, poly, tile*100+leaf, base)
                attach=(cx,cy+ry*.9);tip=(cx+math.sin(angle)*rx*.32, cy-ry*.25)
                draw.line([attach,tip],fill=(76,67,45,210),width=3)
        card = card.filter(ImageFilter.GaussianBlur(0.18))
        atlas.alpha_composite(card, (ox, oy))
    path = os.path.join(output_dir, family + "-color.png")
    atlas.save(path, optimize=True)
    return path


def remap_autumn_to_salemaesthetic(path):
    image = Image.open(path).convert("RGBA")
    px = np.asarray(image).copy()
    rgb = px[:, :, :3].astype(np.float32) / 255.0
    alpha = px[:, :, 3].astype(np.float32) / 255.0
    luma = np.clip(rgb[:, :, 0]*0.22 + rgb[:, :, 1]*0.67 + rgb[:, :, 2]*0.11, 0, 1)
    warm = np.clip((rgb[:, :, 0] - rgb[:, :, 1]) * 1.6, 0, 1)
    # Muted deep olive is the neutral summer base; the sky season uniform handles autumn/spring.
    r = (0.13 + 0.32*luma + 0.04*warm) * 255
    g = (0.18 + 0.48*luma + 0.03*warm) * 255
    b = (0.10 + 0.24*luma + 0.015*warm) * 255
    px[:, :, 0] = np.clip(r, 0, 255).astype(np.uint8)
    px[:, :, 1] = np.clip(g, 0, 255).astype(np.uint8)
    px[:, :, 2] = np.clip(b, 0, 255).astype(np.uint8)
    px[:, :, 3] = (alpha * 255).astype(np.uint8)
    Image.fromarray(px, "RGBA").save(path, optimize=True)


def write_aux_maps(color_path):
    image = Image.open(color_path).convert("RGBA")
    arr = np.asarray(image).astype(np.float32)
    color = arr[:, :, :3] / 255.0
    alpha = arr[:, :, 3] / 255.0
    lum = color[:, :, 0]*0.25 + color[:, :, 1]*0.62 + color[:, :, 2]*0.13
    normal = np.zeros_like(arr, dtype=np.uint8)
    transmission = np.zeros_like(arr, dtype=np.uint8)
    for y0 in (0, TILE):
        for x0 in (0, TILE):
            tile = lum[y0:y0+TILE, x0:x0+TILE]
            gx, gy = np.gradient(tile)
            nx, ny = -gx*3.8, -gy*3.8
            nz = np.ones_like(tile)
            norm = np.sqrt(nx*nx + ny*ny + nz*nz)
            normal[y0:y0+TILE, x0:x0+TILE, 0] = np.clip((nx/norm*0.5+0.5)*255,0,255).astype(np.uint8)
            normal[y0:y0+TILE, x0:x0+TILE, 1] = np.clip((ny/norm*0.5+0.5)*255,0,255).astype(np.uint8)
            normal[y0:y0+TILE, x0:x0+TILE, 2] = np.clip((nz/norm*0.5+0.5)*255,0,255).astype(np.uint8)
            normal[y0:y0+TILE, x0:x0+TILE, 3] = np.clip(alpha[y0:y0+TILE, x0:x0+TILE]*255,0,255).astype(np.uint8)
    tval = np.clip(lum, 0, 1)
    transmission[:, :, 0] = np.clip((0.30 + 0.22*tval)*255,0,255).astype(np.uint8)
    transmission[:, :, 1] = np.clip((0.42 + 0.28*tval)*255,0,255).astype(np.uint8)
    transmission[:, :, 2] = np.clip((0.22 + 0.16*tval)*255,0,255).astype(np.uint8)
    transmission[:, :, 3] = np.clip(alpha*220,0,255).astype(np.uint8)
    root = os.path.splitext(color_path)[0].removesuffix("-color")
    normal_img = Image.fromarray(normal, "RGBA").resize((NORMAL_SIZE, NORMAL_SIZE), Image.Resampling.LANCZOS)
    normal_img.save(root + "-normal.png", optimize=True)
    Image.fromarray(transmission, "RGBA").save(root + "-transmission.png", optimize=True)


def downsample_family_maps(color_path):
    root = os.path.splitext(color_path)[0].removesuffix("-color")
    color = Image.open(color_path).convert("RGBA")
    color.resize((COLOR_SIZE, COLOR_SIZE), Image.Resampling.LANCZOS).save(color_path, optimize=True)
    normal_path = root + "-normal.png"
    normal = Image.open(normal_path).convert("RGBA")
    normal.resize((NORMAL_SIZE, NORMAL_SIZE), Image.Resampling.LANCZOS).save(normal_path, optimize=True)
    transmission_path = root + "-transmission.png"
    transmission = Image.open(transmission_path).convert("RGBA")
    transmission.resize((TRANSMISSION_SIZE, TRANSMISSION_SIZE), Image.Resampling.LANCZOS).save(transmission_path, optimize=True)


def downsample_impostor(path):
    image = Image.open(path).convert("RGBA")
    image.resize(IMPOSTOR_SIZE, Image.Resampling.LANCZOS).save(path, optimize=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--source-dir", required=True)
    parser.add_argument("--output-dir", required=True)
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    atlas_dir = os.path.join(args.output_dir, "atlas")
    impostor_dir = os.path.join(args.output_dir, "impostors")
    os.makedirs(atlas_dir, exist_ok=True)
    os.makedirs(impostor_dir, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="salem-tree-v7-") as temp_dir:
        for family, (filename, label) in FAMILIES.items():
            source = os.path.join(args.source_dir, filename)
            if not os.path.isfile(source):
                raise FileNotFoundError("Missing offline reference GLB: " + source)
            color_path = render_leaf_family(source, family, atlas_dir, temp_dir)
            remap_autumn_to_salemaesthetic(color_path)
            write_aux_maps(color_path)
            downsample_family_maps(color_path)
            print("Baked leaf-card family:", family, "from", label)
        for family in PROCEDURAL:
            color_path = procedural_family(family, atlas_dir)
            write_aux_maps(color_path)
            downsample_family_maps(color_path)
            print("Created original procedural card family:", family)
        for key, filename in IMPOSTORS.items():
            source = os.path.join(args.source_dir, filename)
            if os.path.isfile(source):
                out = render_impostor(source, key, impostor_dir, temp_dir)
                remap_autumn_to_salemaesthetic(out)
                downsample_impostor(out)
                print("Baked 8-view impostor:", key)
            else:
                print("Skipped optional hero impostor; missing:", filename)


if __name__ == "__main__":
    main()
