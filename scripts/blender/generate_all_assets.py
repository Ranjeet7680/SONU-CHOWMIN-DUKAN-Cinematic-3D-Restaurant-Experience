"""
Sonu Chowmin Dukan - Blender 4.x Procedural 3D Food & Logo Generator
Run headless:
  blender --background --python scripts/blender/generate_all_assets.py -- --out public/models
"""

import math
import os
import random
import sys
import bpy
import bmesh
from mathutils import Vector, Euler

random.seed(42)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_pbr_material(name, base_color, roughness=0.45, metallic=0.0, coat=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    bsdf = nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    return mat


def create_bowl(name="Bowl"):
    bm = bmesh.new()
    # Lathe-like bowl profile
    profile = [
        (0.0, 0.0),
        (0.45, 0.0),
        (0.58, 0.14),
        (0.75, 0.38),
        (0.84, 0.56),
        (0.80, 0.58),
        (0.70, 0.38),
        (0.52, 0.15),
        (0.0, 0.08),
    ]
    verts = [bm.verts.new((r, 0, z)) for (r, z) in profile]
    bmesh.ops.spin(
        bm,
        geom=verts,
        cent=(0, 0, 0),
        axis=(0, 0, 1),
        angle=2 * math.pi,
        steps=36,
    )
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.001)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(make_pbr_material("DarkCeramic", (0.04, 0.06, 0.10), roughness=0.28, coat=0.4))
    return obj


def add_noodles(count=36, dark=False):
    mat = make_pbr_material(
        "NoodleMat",
        (0.68, 0.48, 0.22) if dark else (0.85, 0.68, 0.34),
        roughness=0.26,
        coat=0.65,
    )
    for i in range(count):
        curve_data = bpy.data.curves.new(f"Noodle_{i}", type="CURVE")
        curve_data.dimensions = "3D"
        curve_data.bevel_depth = 0.016
        curve_data.bevel_resolution = 3
        spline = curve_data.splines.new("NURBS")
        pts = 7
        spline.points.add(pts - 1)
        base_angle = (i / count) * math.pi * 2
        radius = random.uniform(0.08, 0.56)
        for p in range(pts):
            t = p / (pts - 1)
            ang = base_angle + t * random.uniform(1.1, 2.4)
            r = radius * (0.65 + 0.4 * math.sin(t * math.pi))
            z = 0.22 + 0.22 * math.sin(t * math.pi) + random.uniform(-0.04, 0.06)
            spline.points[p].co = (r * math.cos(ang), r * math.sin(ang), z, 1.0)
        spline.use_endpoint_u = True
        obj = bpy.data.objects.new(f"Noodle_{i}", curve_data)
        bpy.context.collection.objects.link(obj)
        obj.data.materials.append(mat)


def add_chunks(count, color, scale_xyz, min_z=0.35, max_z=0.52, roughness=0.35, coat=0.4):
    mat = make_pbr_material(f"Chunk_{random.randint(1,9999)}", color, roughness=roughness, coat=coat)
    for i in range(count):
        bpy.ops.mesh.primitive_cube_add(size=1.0)
        obj = bpy.context.active_object
        obj.scale = scale_xyz
        r = random.uniform(0.05, 0.48)
        ang = random.uniform(0, 2 * math.pi)
        obj.location = (r * math.cos(ang), r * math.sin(ang), random.uniform(min_z, max_z))
        obj.rotation_euler = (random.uniform(0, 3), random.uniform(0, 3), random.uniform(0, 3))
        obj.data.materials.append(mat)


def create_roll(has_egg=True, has_chicken=False, is_lachha=False):
    paratha_mat = make_pbr_material("ParathaMat", (0.76, 0.56, 0.28), roughness=0.52)
    layers = 3 if is_lachha else 1
    for l in range(layers):
        bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.28 + l * 0.014, depth=1.35 - l * 0.06)
        wrap = bpy.context.active_object
        wrap.rotation_euler = (0, math.pi / 2, 0)
        wrap.data.materials.append(paratha_mat)

    if has_egg:
        egg_mat = make_pbr_material("EggMat", (0.95, 0.78, 0.25), roughness=0.38)
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.24, depth=1.38)
        egg = bpy.context.active_object
        egg.rotation_euler = (0, math.pi / 2, 0)
        egg.data.materials.append(egg_mat)

    if has_chicken:
        add_chunks(14, (0.58, 0.24, 0.14), (0.09, 0.07, 0.06), min_z=-0.06, max_z=0.1, coat=0.5)


def export_glb(out_dir, filename):
    os.makedirs(out_dir, exist_ok=True)
    path = os.path.join(out_dir, filename)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
    )
    print(f"Exported {path}")


def main():
    out_dir = "public/models"
    if "--out" in sys.argv:
        idx = sys.argv.index("--out")
        if idx + 1 < len(sys.argv):
            out_dir = sys.argv[idx + 1]

    dishes = [
        ("veg-chowmin.glb", "bowl", {"egg": False, "chicken": False, "dark": False}),
        ("egg-chowmin.glb", "bowl", {"egg": True, "chicken": False, "dark": False}),
        ("chicken-chowmin.glb", "bowl", {"egg": False, "chicken": True, "dark": True}),
        ("special-veg-chowmin.glb", "bowl", {"egg": False, "chicken": False, "dark": False}),
        ("special-non-veg-chowmin.glb", "bowl", {"egg": True, "chicken": True, "dark": True}),
        ("veg-roll.glb", "roll", {"egg": False, "chicken": False, "lachha": False}),
        ("egg-roll.glb", "roll", {"egg": True, "chicken": False, "lachha": False}),
        ("lachha-egg-roll.glb", "roll", {"egg": True, "chicken": False, "lachha": True}),
        ("chicken-egg-roll.glb", "roll", {"egg": True, "chicken": True, "lachha": False}),
        ("lachha-egg-roll-60.glb", "roll", {"egg": True, "chicken": False, "lachha": True}),
        ("chicken-chilli.glb", "chilli", {}),
        ("manchurian.glb", "manchurian", {}),
    ]

    for filename, kind, opts in dishes:
        clear_scene()
        if kind == "bowl":
            create_bowl()
            add_noodles(38, dark=opts.get("dark", False))
            add_chunks(14, (0.90, 0.36, 0.08), (0.02, 0.14, 0.02))  # Carrots
            add_chunks(12, (0.16, 0.56, 0.18), (0.03, 0.12, 0.02))  # Capsicum
            if opts.get("egg"):
                add_chunks(12, (0.95, 0.80, 0.25), (0.08, 0.06, 0.05))
            if opts.get("chicken"):
                add_chunks(10, (0.52, 0.24, 0.13), (0.11, 0.07, 0.06), coat=0.55)
        elif kind == "roll":
            create_roll(
                has_egg=opts.get("egg", False),
                has_chicken=opts.get("chicken", False),
                is_lachha=opts.get("lachha", False),
            )
        elif kind == "chilli":
            create_bowl()
            add_chunks(16, (0.48, 0.08, 0.06), (0.13, 0.10, 0.09), min_z=0.25, max_z=0.52, roughness=0.14, coat=0.95)
            add_chunks(12, (0.14, 0.50, 0.16), (0.09, 0.09, 0.02), min_z=0.28, max_z=0.50, roughness=0.22, coat=0.8)
        elif kind == "manchurian":
            create_bowl()
            ball_mat = make_pbr_material("ManchurianBall", (0.28, 0.12, 0.06), roughness=0.16, coat=0.92)
            for i in range(9):
                bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=0.12)
                b = bpy.context.active_object
                ang = (i / 9) * 2 * math.pi
                r = 0.28 if i < 6 else 0.08
                b.location = (r * math.cos(ang), r * math.sin(ang), 0.34 if i < 6 else 0.48)
                b.data.materials.append(ball_mat)

        export_glb(out_dir, filename)


if __name__ == "__main__":
    main()
