"""Generate HD 2x WebP posters, multi-angle card frames, and compact .glb models.

Run from the repository root:
  /Applications/Blender.app/Contents/MacOS/Blender -b -t 4 -P documents/architecture/3d/sections.py
"""
import math
import os
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = 32
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 6
scene.cycles.diffuse_bounces = 3
scene.cycles.glossy_bounces = 3
scene.render.film_transparent = True
scene.render.image_settings.file_format = "WEBP"
scene.render.image_settings.color_mode = "RGBA"
scene.render.image_settings.quality = 92
scene.world = bpy.data.worlds.new("StudioSky")
scene.world.use_nodes = True
bg = scene.world.node_tree.nodes.get("Background")
if bg:
    bg.inputs["Color"].default_value = (0.72, 0.86, 0.80, 1.0)
    bg.inputs["Strength"].default_value = 0.48
scene.view_settings.look = "AgX - Medium High Contrast"


def surface(name, color, metal=0.0, rough=0.26, coat=0.0, coat_rough=0.12):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bs = m.node_tree.nodes["Principled BSDF"]
    bs.inputs["Base Color"].default_value = (*color, 1.0)
    bs.inputs["Metallic"].default_value = metal
    bs.inputs["Roughness"].default_value = rough
    if "Coat Weight" in bs.inputs:
        bs.inputs["Coat Weight"].default_value = coat
    if "Coat Roughness" in bs.inputs:
        bs.inputs["Coat Roughness"].default_value = coat_rough
    return m


jade = surface("Jade", (0.009, 0.34, 0.16), metal=0.0, rough=0.28, coat=0.25)
mint = surface("Mint", (0.18, 0.86, 0.48), metal=0.0, rough=0.24, coat=0.35)
lime = surface("Lime", (0.46, 0.84, 0.12), metal=0.0, rough=0.30, coat=0.15)
gold = surface("Marigold", (1.0, 0.48, 0.04), metal=0.45, rough=0.22, coat=0.35)
brass = surface("Brass", (0.94, 0.64, 0.12), metal=0.72, rough=0.20, coat=0.20)
white = surface("Porcelain", (0.99, 0.95, 0.82), metal=0.0, rough=0.24, coat=0.30)
cream = surface("Paper", (0.98, 0.96, 0.88), metal=0.0, rough=0.42)
pine = surface("Pine", (0.005, 0.075, 0.055), metal=0.04, rough=0.30, coat=0.20)
glass = surface("Lens", (0.008, 0.048, 0.072), metal=0.62, rough=0.08, coat=0.85, coat_rough=0.04)
clay = surface("Clay", (0.86, 0.17, 0.045), metal=0.0, rough=0.28, coat=0.22)
terracotta = surface("Terracotta", (0.89, 0.24, 0.065), metal=0.0, rough=0.32, coat=0.15)
timber = surface("Timber", (0.38, 0.11, 0.025), metal=0.0, rough=0.38)
aqua = surface("Aqua", (0.16, 0.78, 0.82), metal=0.06, rough=0.10, coat=0.90, coat_rough=0.04)
aqua_pale = surface("AquaPale", (0.64, 0.94, 0.95), metal=0.04, rough=0.14, coat=0.75, coat_rough=0.05)

root = None
HIGH_DETAIL = True


def finish(mat, bevel=0.0, rot=(0.0, 0.0, 0.0)):
    o = bpy.context.object
    o.data.materials.append(mat)
    o.parent = root
    o.rotation_euler = rot
    for face in o.data.polygons:
        face.use_smooth = True
    if bevel > 0:
        mod = o.modifiers.new("SoftEdges", "BEVEL")
        mod.width = bevel
        mod.segments = 6 if HIGH_DETAIL else 3
        o.modifiers.new("Normals", "WEIGHTED_NORMAL")
    return o


def box(loc, size, mat, bevel=0.08, rot=(0.0, 0.0, 0.0)):
    if isinstance(rot, (int, float)):
        rot = (0.0, float(rot), 0.0)
    bpy.ops.mesh.primitive_cube_add(location=loc)
    bpy.context.object.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(mat, bevel, rot)


def ring(loc, radius, tube, mat, rot=(math.pi / 2, 0.0, 0.0)):
    bpy.ops.mesh.primitive_torus_add(
        location=loc,
        major_radius=radius,
        minor_radius=tube,
        major_segments=72 if HIGH_DETAIL else 44,
        minor_segments=28 if HIGH_DETAIL else 16,
    )
    return finish(mat, 0.0, rot)


def disc(loc, radius, depth, mat, rot=None, vertical=False):
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=72 if HIGH_DETAIL else 40,
        radius=radius,
        depth=depth,
        location=loc,
    )
    r = rot if rot is not None else ((0.0 if vertical else math.pi / 2), 0.0, 0.0)
    return finish(mat, min(depth / 3.0, 0.055), r)


def sphere(loc, radius, mat, scale=(1.0, 1.0, 1.0)):
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=48 if HIGH_DETAIL else 28,
        ring_count=28 if HIGH_DETAIL else 18,
        radius=radius,
        location=loc,
    )
    o = bpy.context.object
    o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(mat, 0.0)


def cone(loc, r1, r2, depth, mat, bevel=0.06, rot=(0.0, math.pi / 2, 0.0)):
    bpy.ops.mesh.primitive_cone_add(
        vertices=72 if HIGH_DETAIL else 40,
        radius1=r1,
        radius2=r2,
        depth=depth,
        location=loc,
    )
    return finish(mat, bevel, rot)


# ---------------------------------------------------------------------------
# 1. KAMERA (/documentation) — Studio field camera with 360-degree rear LCD
# ---------------------------------------------------------------------------
def build_camera():
    # Main porcelain chassis + emerald rubberized wrap
    box((0, 0, 0), (3.35, 1.02, 2.24), white, 0.28)
    box((0, 0, -0.18), (3.40, 1.06, 1.34), jade, 0.14)
    # Top pentaprism viewfinder housing + mint diffuser + brass hot-shoe
    box((0.12, 0.0, 1.13), (1.24, 0.86, 0.54), pine, 0.17)
    box((0.12, -0.40, 1.21), (0.76, 0.16, 0.21), mint, 0.06)
    box((0.12, 0.0, 1.42), (0.64, 0.52, 0.07), brass, 0.025)
    # Coral shutter button + gold mode dial + flash LED
    disc((-0.99, 0.0, 1.19), 0.31, 0.20, clay, vertical=True)
    disc((-0.99, 0.0, 1.29), 0.22, 0.08, white, vertical=True)
    disc((1.05, 0.0, 1.16), 0.25, 0.15, brass, vertical=True)
    disc((1.19, -0.50, 0.79), 0.14, 0.14, gold)
    # Side chrome strap lugs
    for sx in (-1.71, 1.71):
        ring((sx, 0.0, 0.52), 0.15, 0.045, brass, (0.0, math.pi / 2, 0.0))
    # Front telescopic multi-ring glass lens
    for r, d, y, m in [
        (1.00, 0.32, -0.55, pine),
        (0.90, 0.36, -0.77, gold),
        (0.83, 0.34, -0.97, pine),
        (0.69, 0.14, -1.13, glass),
    ]:
        disc((0.15, y, -0.08), r, d, m)
    ring((0.15, -1.20, -0.08), 0.58, 0.032, mint)
    disc((-0.05, -1.22, 0.14), 0.12, 0.05, white)
    disc((0.19, -1.22, 0.27), 0.05, 0.04, mint)
    # Rear 360-degree details: LCD monitor + viewfinder eyepiece + control dial
    box((-0.34, 0.50, -0.14), (1.88, 0.12, 1.28), pine, 0.07)
    box((-0.34, 0.55, -0.14), (1.66, 0.06, 1.06), glass, 0.03)
    box((-0.78, 0.58, 0.24), (0.48, 0.03, 0.10), mint, 0.015)
    disc((1.08, 0.52, -0.22), 0.34, 0.12, pine)
    disc((1.08, 0.57, -0.22), 0.14, 0.08, gold)
    box((0.12, 0.44, 1.18), (0.58, 0.20, 0.36), pine, 0.07)
    box((0.12, 0.52, 1.18), (0.36, 0.08, 0.22), glass, 0.03)


# ---------------------------------------------------------------------------
# 2. AGENDA (/agendas) — Desk calendar with layered sheets & rear easel
# ---------------------------------------------------------------------------
def build_calendar():
    # Jade binder board + multi-sheet porcelain stack
    box((0, 0, 0), (3.16, 0.66, 2.76), jade, 0.22)
    box((0, -0.28, -0.22), (2.98, 0.18, 2.12), cream, 0.09)
    box((0, -0.36, -0.19), (2.94, 0.18, 2.06), white, 0.10)
    # 3 marigold spiral binder rings + punch holes
    for x in (-0.96, 0.0, 0.96):
        ring((x, 0.0, 1.32), 0.43, 0.105, gold, (math.pi / 2, 0.0, math.pi / 2))
        disc((x, -0.34, 1.08), 0.14, 0.16, pine)
    # 4x3 embossed calendar date blocks
    for i in range(4):
        for j in range(3):
            is_today = (i == 1 and j == 1)
            box(
                (-0.98 + i * 0.64, -0.47, 0.42 - j * 0.60),
                (0.42, 0.15 if is_today else 0.12, 0.36),
                mint if is_today else jade,
                0.06,
            )
    # Floating coral checkmark seal
    disc((1.14, -0.66, -0.84), 0.74, 0.32, clay)
    ring((1.14, -0.78, -0.84), 0.64, 0.035, gold)
    box((0.92, -0.86, -0.95), (0.44, 0.16, 0.15), white, 0.07, 0.78)
    box((1.31, -0.86, -0.83), (0.80, 0.16, 0.15), white, 0.07, -0.82)
    # Rear 360-degree details: folded easel stand + gold badge
    box((0.0, 0.56, -0.25), (1.72, 0.18, 1.98), pine, 0.08, (0.28, 0.0, 0.0))
    box((0.0, 0.34, 0.78), (1.12, 0.12, 0.30), brass, 0.04)


# ---------------------------------------------------------------------------
# 3. KABAR (/news) — Broadcast megaphone with rear acoustic chamber
# ---------------------------------------------------------------------------
def build_horn():
    # Handle + trigger + lanyard ring
    box((0.58, 0.0, -0.78), (0.56, 0.56, 1.66), pine, 0.19, 0.22)
    box((0.28, 0.0, -0.84), (0.34, 0.42, 0.46), clay, 0.12)
    ring((0.76, 0.0, -1.62), 0.18, 0.048, brass, (math.pi / 2, 0.0, 0.0))
    # Rear housing + brass collar + porcelain cone + jade mouth rim
    for x, wide, narrow, depth, mat in [
        (1.24, 0.68, 0.58, 1.12, jade),
        (0.72, 0.72, 0.72, 0.28, gold),
        (-0.21, 1.30, 0.62, 1.76, white),
        (-1.12, 1.34, 1.34, 0.24, jade),
    ]:
        cone((x, 0.0, 0.22), wide, narrow, depth, mat, 0.08)
    # Rear cap + concentric speaker vent + side broadcast dial
    disc((1.82, 0.0, 0.22), 0.50, 0.16, pine, rot=(0.0, math.pi / 2, 0.0))
    ring((1.88, 0.0, 0.22), 0.34, 0.045, gold, rot=(math.pi / 2, 0.0, math.pi / 2))
    disc((1.16, -0.66, 0.22), 0.20, 0.10, mint)
    disc((1.16, 0.66, 0.22), 0.20, 0.10, mint)
    # Front concentric acoustic rings + golden dome
    for x, r, t, m in [
        (-1.21, 1.20, 0.14, mint),
        (-1.22, 0.95, 0.14, jade),
        (-1.24, 0.69, 0.14, pine),
        (-1.24, 0.43, 0.14, pine),
    ]:
        ring((x, 0.0, 0.22), r, t, m, (math.pi / 2, 0.0, math.pi / 2))
    sphere((-1.32, 0.0, 0.22), 0.43, gold)


# ---------------------------------------------------------------------------
# 4. RELAWAN (/join) — Field volunteer backpack with straps & bottle
# ---------------------------------------------------------------------------
def build_pack():
    # Top carry handle
    ring((0, 0, 1.22), 0.46, 0.13, gold)
    # Main body + twin side utility pockets + shoulder harness
    box((0, 0, 0), (2.62, 1.56, 2.92), jade, 0.64)
    for x in (-0.74, 0.74):
        box((x, 0.56, 0.0), (0.50, 0.96, 2.74), pine, 0.24)
        box((x, 0.96, -0.05), (0.42, 0.22, 2.38), mint, 0.10)
        box((x * 1.64, 0.0, -0.68), (0.62, 1.02, 1.32), jade, 0.28)
    # Sternum strap on back
    box((0.0, 0.92, 0.26), (1.36, 0.14, 0.20), pine, 0.05)
    box((0.0, 0.98, 0.26), (0.34, 0.16, 0.26), brass, 0.05)
    # Aqua field bottle peeking out of side pocket
    disc((1.24, 0.0, 0.24), 0.24, 0.86, aqua, vertical=True)
    disc((1.24, 0.0, 0.72), 0.16, 0.16, white, vertical=True)
    # Front mint flap + marigold zipper pouch + straps + emblem
    box((0, -0.57, 0.56), (2.49, 0.76, 1.52), mint, 0.36)
    box((0, -0.87, -0.68), (2.02, 0.64, 1.04), gold, 0.27)
    box((0, -1.18, -0.55), (1.51, 0.09, 0.10), pine, 0.04)
    box((0.52, -1.23, -0.66), (0.14, 0.08, 0.32), white, 0.03)
    for x in (-0.74, 0.74):
        box((x, -0.95, 0.37), (0.27, 0.16, 1.12), pine, 0.06)
        box((x, -1.03, 0.20), (0.36, 0.13, 0.34), brass, 0.06)
    disc((0, -0.95, 0.82), 0.33, 0.13, white)
    box((0, -1.05, 0.82), (0.24, 0.08, 0.24), jade, 0.03, 0.78)


# ---------------------------------------------------------------------------
# 5. MITRA (/partnership) — Interlocking jade & gold links + orbiting pearls
# ---------------------------------------------------------------------------
def build_links():
    ring((-0.76, 0.0, 0.0), 1.00, 0.31, jade, (1.08, 0.0, 0.45))
    ring((0.76, 0.0, 0.0), 1.00, 0.31, gold, (2.54, 0.0, -0.30))
    # Floating non-intersecting harmony pearls around the interlocking rings
    sphere((-0.12, -0.78, 1.04), 0.18, white)
    sphere((0.28, -0.82, -0.96), 0.15, mint)
    sphere((-0.34, 0.86, -0.84), 0.14, aqua_pale)
    sphere((0.18, 0.84, 0.92), 0.16, brass)


# ---------------------------------------------------------------------------
# 6. AIR (PHP2D 2020) — Glossy crystal water droplet + ripple rings
# ---------------------------------------------------------------------------
def build_air():
    # Smooth parametric teardrop profile (C2 continuous, zero mid-body crease)
    mesh = bpy.data.meshes.new("WaterDrop")
    obj = bpy.data.objects.new("WaterDrop", mesh)
    scene.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    bm = bmesh.new()
    steps = 44 if HIGH_DETAIL else 26
    segs = 64 if HIGH_DETAIL else 36
    profile = []
    for i in range(steps + 1):
        theta = (i / steps) * math.pi  # 0 plump bottom -> pi graceful tip
        z = -0.80 + 2.52 * (1.0 - math.cos(theta)) * 0.5
        s = max(0.0, math.sin(theta))
        taper = max(0.0, (1.0 + math.cos(theta)) * 0.5)
        r = 1.44 * (s ** 1.02) * (taper ** 0.44)
        r = max(r, 0.002 if i in (0, steps) else 0.005)
        profile.append(bm.verts.new((r, 0.0, z)))
    for i in range(len(profile) - 1):
        bm.edges.new((profile[i], profile[i + 1]))
    bmesh.ops.spin(
        bm,
        geom=bm.verts[:] + bm.edges[:],
        cent=(0.0, 0.0, 0.0),
        axis=(0.0, 0.0, 1.0),
        angle=math.tau,
        steps=segs,
        use_merge=True,
    )
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.004)
    bm.to_mesh(mesh)
    bm.free()
    finish(aqua, 0.0)
    # 3 concentric aqua & porcelain ripple rings
    ring((0.0, 0.0, -0.78), 1.14, 0.11, aqua, (0.0, 0.0, 0.0))
    ring((0.0, 0.0, -0.92), 1.50, 0.095, aqua_pale, (0.0, 0.0, 0.0))
    ring((0.0, 0.0, -1.04), 1.86, 0.085, aqua, (0.0, 0.0, 0.0))
    # Subtle emerald spring stone beneath base
    disc((0.0, 0.0, -1.16), 0.96, 0.14, jade, vertical=True)
    # Orbiting glossy micro-droplets around 360 degrees
    for loc, r, m in [
        ((-1.42, -0.25, 0.56), 0.21, aqua_pale),
        ((-1.54, 0.18, -0.34), 0.14, aqua_pale),
        ((1.38, -0.45, -0.06), 0.30, aqua_pale),
        ((1.30, 0.35, 0.94), 0.15, aqua_pale),
        ((0.92, -0.52, 1.24), 0.09, white),
        ((-0.55, 1.28, 0.62), 0.17, aqua_pale),
        ((0.48, 1.32, -0.28), 0.13, aqua),
    ]:
        sphere(loc, r, m)


# ---------------------------------------------------------------------------
# 7. USAHA (DAMBADES 2024) — Digital UMKM storefront with awning & gift
# ---------------------------------------------------------------------------
def build_usaha():
    # Smartphone body (jade outer frame + porcelain front bezel + jade showcase screen)
    box((0.0, 0.08, 0.0), (2.28, 0.42, 3.44), jade, 0.20)
    box((0.0, -0.10, 0.0), (2.06, 0.18, 3.16), white, 0.14)
    box((0.0, -0.20, -0.26), (1.76, 0.14, 2.18), jade, 0.10)
    # Top speaker slot
    box((0.0, -0.20, 1.32), (0.58, 0.06, 0.09), pine, 0.03)
    # Striped coral & porcelain 3D market awning
    for idx in range(6):
        x = -1.06 + idx * 0.425
        mat = terracotta if idx % 2 == 0 else white
        box((x, -0.58, 0.72), (0.40, 0.96, 0.30), mat, 0.12, (0.56, 0.0, 0.0))
        sphere((x, -0.97, 0.44), 0.19, mat, (0.95, 0.90, 0.85))
    # Golden UMKM product parcel + full-wrap sculpted bow ribbon
    box((0.0, -0.46, -0.44), (1.16, 0.48, 0.94), gold, 0.14)
    box((0.0, -0.46, -0.44), (0.20, 0.52, 0.98), white, 0.03)
    box((0.0, -0.46, -0.44), (1.20, 0.52, 0.18), white, 0.03)
    ring((-0.24, -0.46, 0.22), 0.22, 0.075, white, (math.pi / 2, 0.25, 0.0))
    ring((0.24, -0.46, 0.22), 0.22, 0.075, white, (math.pi / 2, -0.25, 0.0))
    # Floating marigold coin discs
    for loc, r, rot in [
        ((-1.42, -0.78, 0.18), 0.24, (math.pi / 2, 0.0, 0.35)),
        ((1.22, -0.68, 0.92), 0.22, (math.pi / 2, 0.0, -0.25)),
        ((1.16, -0.52, -1.16), 0.24, (math.pi / 2, 0.0, -0.30)),
    ]:
        disc(loc, r, 0.10, gold, rot=rot)
    # Rear 360-degree details: ceramic camera island + golden crest
    box((-0.54, 0.31, 0.96), (0.72, 0.12, 0.74), pine, 0.10)
    disc((-0.70, 0.37, 1.12), 0.13, 0.08, glass)
    disc((-0.38, 0.37, 0.82), 0.13, 0.08, glass)
    disc((-0.70, 0.37, 0.82), 0.07, 0.08, gold)
    disc((0.0, 0.30, -0.10), 0.30, 0.06, brass)


# ---------------------------------------------------------------------------
# 8. BUKU (DAMBADES 2025 & /programs) — Stacked books + miniature pendopo
# ---------------------------------------------------------------------------
def build_buku():
    def book(loc, yaw, cover_mat):
        # True 3D hardcover: bottom cover, top cover, rounded left spine, recessed cream pages
        c, s = math.cos(yaw), math.sin(yaw)
        bx, by, bz = loc
        box((bx, by, bz - 0.22), (3.12, 2.26, 0.12), cover_mat, 0.045, (0.0, 0.0, yaw))
        box((bx, by, bz + 0.22), (3.12, 2.26, 0.12), cover_mat, 0.045, (0.0, 0.0, yaw))
        # Spine along local -X edge
        sx, sy = -1.48 * c, -1.48 * s
        box((bx + sx, by + sy, bz), (0.20, 2.26, 0.56), cover_mat, 0.07, (0.0, 0.0, yaw))
        # Recessed cream paper block visible from front, right, and rear
        px, py = 0.06 * c, 0.06 * s
        box((bx + px, by + py, bz), (2.94, 2.08, 0.38), cream, 0.03, (0.0, 0.0, yaw))

    # 3 staggered hardcover volumes
    book((0.0, 0.0, -1.16), 0.04, pine)
    book((0.12, 0.04, -0.58), -0.16, terracotta)
    book((-0.06, -0.02, 0.00), 0.07, jade)

    # Miniature DAKAURI pendopo resting on the top emerald book
    base_z = 0.34
    box((0.0, 0.0, base_z), (1.76, 1.38, 0.16), timber, 0.04)
    # White entrance steps
    box((0.0, -0.78, base_z + 0.01), (0.70, 0.24, 0.14), white, 0.03)
    box((0.0, -0.92, base_z - 0.03), (0.76, 0.16, 0.08), white, 0.025)
    # Inner hall walls + dark glass facade panels
    box((0.0, 0.08, base_z + 0.44), (1.36, 0.94, 0.72), white, 0.04)
    for x in (-0.36, 0.0, 0.36):
        box((x, -0.39, base_z + 0.44), (0.24, 0.06, 0.62), glass, 0.015)
        box((x, 0.55, base_z + 0.44), (0.24, 0.06, 0.62), glass, 0.015)
    # Corner timber pillars with gold bases
    for px in (-0.74, -0.28, 0.28, 0.74):
        for py in (-0.56, 0.56):
            disc((px, py, base_z + 0.44), 0.042, 0.74, timber, vertical=True)
            box((px, py, base_z + 0.12), (0.11, 0.11, 0.10), gold, 0.02)
    # Tiered Javanese joglo/pendopo terracotta roof
    for i in range(6):
        w = 2.18 - i * 0.26
        d = 1.72 - i * 0.22
        z = base_z + 0.88 + i * 0.13
        box((0.0, 0.0, z), (w, d, 0.12), terracotta, 0.035)
    # Top golden ridge beam
    box((0.0, 0.0, base_z + 1.68), (0.76, 0.14, 0.12), gold, 0.045)

    # Flanking stylized emerald & lime trees
    for tx, ty, sc in [(-1.18, -0.22, 1.0), (1.16, -0.18, 0.94), (-0.98, 0.52, 0.78), (1.02, 0.48, 0.80)]:
        disc((tx, ty, base_z + 0.34 * sc), 0.055 * sc, 0.74 * sc, timber, vertical=True)
        sphere((tx, ty, base_z + 0.86 * sc), 0.36 * sc, lime, (0.94, 0.94, 1.15))
        sphere((tx + 0.14 * sc, ty - 0.10 * sc, base_z + 0.68 * sc), 0.24 * sc, jade)


# ---------------------------------------------------------------------------
# 9. PEDULI (Sosmas on /about) — Donation box with a heart. Poster only
# ---------------------------------------------------------------------------
def heart(loc, size, mat, thick=0.30, rot=(math.pi / 2, 0.0, 0.0)):
    bm = bmesh.new()
    n, rings = (144, 26) if HIGH_DETAIL else (48, 9)
    def pt(t):
        x = 16 * math.sin(t) ** 3
        y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
        return x / 16 * size, (y + 2) / 16 * size
    for side in (1, -1):
        rows = []
        for k in range(rings + 1):
            q = math.sin(math.pi / 2 * k / rings)
            z = side * thick * math.sqrt(max(0.0, 1 - q * q)) ** 0.9
            edge = [pt(2 * math.pi * (i + 0.5) / n) for i in range(n)] if k else [(0.0, 0.0)]
            rows.append([bm.verts.new((x * q, y * q, z)) for x, y in edge])
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((rows[0][0], rows[1][i], rows[1][j]))
            for k in range(1, rings):
                bm.faces.new((rows[k][i], rows[k + 1][i], rows[k + 1][j], rows[k][j]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0005)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new("heart")
    bm.to_mesh(me)
    o = bpy.data.objects.new("heart", me)
    scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    o.location = loc
    return finish(mat, 0.0, rot)


def star(loc, size, mat):
    bm = bmesh.new()
    vs = []
    for i in range(10):
        r = size if i % 2 == 0 else size * 0.52
        a = math.pi / 2 + i * math.pi / 5
        vs.append(bm.verts.new((r * math.cos(a), 0.0, r * math.sin(a))))
    f = bm.faces.new(vs)
    ex = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, vec=(0, 0.34 * size, 0), verts=[v for v in ex["geom"] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new("star")
    bm.to_mesh(me)
    o = bpy.data.objects.new("star", me)
    scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    o.location = loc
    return finish(mat, 0.12 * size)


def build_peduli():
    box((0, 0, -0.92), (2.75, 1.75, 1.42), jade, 0.24)
    box((0, 0, -0.18), (3.00, 1.98, 0.34), mint, 0.14)
    box((0, 0, -0.02), (1.90, 0.62, 0.10), pine, 0.04)
    box((0, -0.89, -0.98), (1.42, 0.10, 0.78), white, 0.10)
    heart((0, -0.95, -0.99), 0.27, clay, 0.12)
    for x in (-1.08, 1.08):
        box((x, -0.90, -0.98), (0.24, 0.08, 1.20), gold, 0.03)
    heart((0.0, 0.0, 0.92), 0.98, clay, 0.46)
    sphere((-1.42, -0.2, 0.92), 0.16, gold)
    sphere((1.50, -0.1, 1.42), 0.12, mint)
    sphere((1.34, 0.2, 0.62), 0.19, white)
    disc((-1.18, -0.5, 1.72), 0.24, 0.10, brass)


# ---------------------------------------------------------------------------
# 10. TUNAS (PSDM on /about) — Potted plant topped with a star. Poster only
# ---------------------------------------------------------------------------
def leaf(loc, length, mat, yaw, lift):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48 if HIGH_DETAIL else 24, ring_count=28 if HIGH_DETAIL else 14, radius=1.0)
    o = bpy.context.object
    for v in o.data.vertices:
        x = v.co.x
        w = (1 - x) * 0.5
        v.co.y *= 0.50 * (0.35 + 0.9 * math.sin(math.pi * min(1, max(0, w)) ** 0.8) )
        v.co.z = v.co.z * 0.11 + 0.20 * (1 - x * x) - 0.10
        v.co.x = x + 1.0
        v.co *= length / 2
    o.location = loc
    return finish(mat, 0.0, (0.55, -lift, yaw))


def build_tunas():
    cone((0, 0, -1.10), 0.78, 1.12, 1.30, terracotta, 0.10, (0.0, 0.0, 0.0))
    ring((0, 0, -0.44), 1.10, 0.17, gold, (0.0, 0.0, 0.0))
    disc((0, 0, -0.46), 1.02, 0.16, timber, vertical=True)
    disc((0, 0, 0.36), 0.095, 1.72, jade, vertical=True)
    leaf((0, 0, -0.02), 1.55, mint, 0.0, 0.42)
    leaf((0, 0, 0.10), 1.50, jade, math.pi, 0.46)
    leaf((0, 0, 0.72), 1.12, jade, 0.25, 0.72)
    leaf((0, 0, 0.80), 1.10, lime, math.pi - 0.2, 0.74)
    star((0, -0.10, 1.62), 0.50, gold)
    sphere((-1.30, -0.2, 1.42), 0.13, white)
    sphere((1.42, -0.1, 1.52), 0.16, mint)
    sphere((1.52, -0.3, -0.42), 0.12, gold)


# ---------------------------------------------------------------------------
# Studio lighting & orthographic camera matching Three.js Section3DCanvas
# ---------------------------------------------------------------------------
def aim(o):
    o.rotation_euler = (-o.location).to_track_quat("-Z", "Y").to_euler()


for loc, energy, size, color in [
    ((-4.5, -5.0, 6.2), 920, 5.2, (1.0, 0.97, 0.90)),  # Warm sun key
    ((4.2, 3.2, 4.8), 1080, 4.4, (0.86, 1.0, 0.94)),  # Cool emerald rim
    ((2.2, -5.8, 1.2), 260, 4.0, (0.95, 1.0, 0.97)),  # Soft fill
    ((0.0, 5.0, 3.5), 420, 4.5, (0.88, 1.0, 0.92)),   # Back halo rim
]:
    bpy.ops.object.light_add(type="AREA", location=loc)
    light = bpy.context.object
    light.data.energy = energy
    light.data.size = size
    light.data.color = color
    aim(light)

bpy.ops.object.camera_add(location=(0.0, -10.0, 3.7))
scene.camera = bpy.context.object
aim(scene.camera)
scene.camera.data.type = "ORTHO"

out_dir = Path.cwd() / "public" / "3d"
out_dir.mkdir(parents=True, exist_ok=True)

# (name, builder, roll, yaw, ortho_scale, render_card_angles)
MODELS = [
    ("kamera", build_camera, -0.12, -0.38, 4.95, False),
    ("agenda", build_calendar, 0.10, 0.36, 5.10, False),
    ("kabar", build_horn, 0.24, 0.62, 5.05, False),
    ("relawan", build_pack, -0.11, -0.44, 5.08, False),
    ("mitra", build_links, -0.32, 0.26, 4.90, False),
    ("air", build_air, 0.0, -0.18, 4.45, True),
    ("usaha", build_usaha, -0.04, 0.34, 4.75, True),
    ("buku", build_buku, 0.0, -0.34, 4.85, True),
    ("peduli", build_peduli, 0.0, 0.34, 4.85, False),
    ("tunas", build_tunas, 0.0, -0.30, 4.70, False),
]
# These objects only appear as pictures on cards, so they need no .glb
POSTER_ONLY = {"peduli", "tunas"}


def clear_root(r):
    for child in list(r.children):
        mesh_data = child.data
        bpy.data.objects.remove(child, do_unlink=True)
        if mesh_data and mesh_data.users == 0:
            bpy.data.meshes.remove(mesh_data)
    bpy.data.objects.remove(r, do_unlink=True)


only_raw = os.environ.get("ONLY", "").strip()
only_set = {x.strip() for x in only_raw.split(",") if x.strip()} if only_raw else None

for name, build, roll, yaw, scale, has_card_angles in MODELS:
    if only_set and name not in only_set:
        continue
    # 1) High-detail Cycles HD 2x poster render (1440x1240)
    HIGH_DETAIL = True
    root = bpy.data.objects.new(name, None)
    scene.collection.objects.link(root)
    build()
    root.rotation_euler = (0.0, roll, yaw)
    scene.camera.data.ortho_scale = scale

    scene.render.resolution_x = 1440
    scene.render.resolution_y = 1240
    scene.cycles.samples = 32
    scene.render.filepath = str(out_dir / f"{name}.webp")
    bpy.ops.render.render(write_still=True)

    # Optional multi-angle HD frames for Home ProgramCards (air, usaha, buku)
    if has_card_angles:
        scene.render.resolution_x = 840
        scene.render.resolution_y = 700
        scene.cycles.samples = 24
        for step in (-2, -1, 1, 2):
            root.rotation_euler = (0.0, roll, yaw + step * 0.22)
            scene.render.filepath = str(out_dir / f"{name}{step}.webp")
            bpy.ops.render.render(write_still=True)

    clear_root(root)
    if name in POSTER_ONLY:
        print(f"[sections.py] Built {name}.webp")
        continue

    # 2) Clean, lightweight smooth-shaded .glb export (baked hero pose)
    HIGH_DETAIL = False
    root = bpy.data.objects.new(name, None)
    scene.collection.objects.link(root)
    build()
    # Keep upright hero tilt & 3/4 yaw so t=0 matches SSR poster and Y-spin orbits cleanly
    root.rotation_euler = (0.0, roll, yaw)
    bpy.context.view_layer.update()

    bpy.ops.object.select_all(action="DESELECT")
    root.select_set(True)
    for child in root.children:
        child.select_set(True)

    glb_path = str(out_dir / f"{name}.glb")
    bpy.ops.export_scene.gltf(
        filepath=glb_path,
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_texcoords=False,
        export_normals=True,
        export_materials="EXPORT",
        export_cameras=False,
        export_lights=False,
    )
    clear_root(root)
    print(f"[sections.py] Built {name}.webp + {name}.glb ({Path(glb_path).stat().st_size // 1024} KB)")
