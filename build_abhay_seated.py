import bpy
import bmesh
import math
import os
import numpy as np
from mathutils import Vector, Euler, Matrix

# ==============================================================================
# CONFIGURATION
# ==============================================================================
OUTPUT_FILENAME = "abhay-seated.glb"
CLIP_NAME = "HeroScroll"
FPS = 30
DURATION_SEC = 3.0
FRAME_START = 0
FRAME_END = int(FPS * DURATION_SEC)  # 90 frames = 3.00s

# Palette (warm cel-shaded values tuned for mobile readability)
COL_SKIN_BASE = (0.76, 0.50, 0.35, 1.0)
COL_SKIN_SHADOW = (0.58, 0.34, 0.22, 1.0)
COL_HAIR_DARK = (0.07, 0.05, 0.05, 1.0)
COL_HAIR_TIP = (0.20, 0.08, 0.07, 1.0)
COL_BURGUNDY = (0.42, 0.08, 0.12, 1.0)
COL_CREAM = (0.93, 0.88, 0.79, 1.0)
COL_CHARCOAL = (0.13, 0.13, 0.15, 1.0)
COL_CHARCOAL_HI = (0.23, 0.23, 0.26, 1.0)
COL_SOLE_DARK = (0.14, 0.04, 0.05, 1.0)
COL_SILVER = (0.86, 0.87, 0.90, 1.0)
COL_CONCRETE_A = (0.54, 0.53, 0.50, 1.0)
COL_CONCRETE_B = (0.41, 0.40, 0.38, 1.0)


# ==============================================================================
# 1. SCENE RESET
# ==============================================================================
def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    scene.unit_settings.scale_length = 1.0
    scene.render.fps = FPS
    scene.frame_start = FRAME_START
    scene.frame_end = FRAME_END


# ==============================================================================
# 2. PROCEDURAL PACKED TEXTURES & CEL-SHADED MATERIALS
# ==============================================================================
def make_packed_image(name, width, height, rgba_array):
    img = bpy.data.images.new(name=name, width=width, height=height, alpha=True)
    img.pixels.foreach_set(rgba_array.astype(np.float32).ravel())
    img.pack()
    return img


def build_textures():
    textures = {}

    # A. Polo Shirt Texture (burgundy & cream color-block + sleeve stripes + toon banding)
    w, h = 512, 512
    u = np.linspace(0, 1, w, endpoint=False)[None, :]
    v = np.linspace(0, 1, h, endpoint=False)[:, None]
    tex = np.zeros((h, w, 4), dtype=np.float32)
    tex[:] = COL_BURGUNDY

    # Broad horizontal stripes in upper/lower regions (sleeves & torso blocks)
    stripe_band = ((np.floor(v * 14.0) % 2) == 0)
    # Torso front geometric cream blocks vs sleeve horizontal stripes
    is_front_block = (u > 0.22) & (u < 0.78) & (v > 0.18) & (v < 0.82)
    cream_mask = np.where(
        is_front_block,
        ((u > 0.28) & (u < 0.44)) | ((u > 0.56) & (u < 0.72) & (v > 0.42)),
        stripe_band,
    )
    tex[cream_mask] = COL_CREAM
    # Subtle warm cel-shade step near bottom hem
    shade = np.where(v < 0.22, 0.84, 1.0)[:, :, None]
    tex[:, :, :3] *= shade
    tex[:, :, 3] = 1.0
    textures["polo"] = make_packed_image("Tex_Polo", w, h, tex)

    # B. Charcoal Trousers Texture (cel-shaded fold ribs)
    w, h = 256, 256
    u = np.linspace(0, 1, w, endpoint=False)[None, :]
    v = np.linspace(0, 1, h, endpoint=False)[:, None]
    tex = np.zeros((h, w, 4), dtype=np.float32)
    fold_wave = np.sin(v * math.pi * 18.0 + np.sin(u * math.pi * 6.0) * 1.4)
    hi_mask = fold_wave > 0.25
    tex[:] = COL_CHARCOAL
    tex[hi_mask] = COL_CHARCOAL_HI
    tex[:, :, 3] = 1.0
    textures["trousers"] = make_packed_image("Tex_Trousers", w, h, tex)

    # C. Red-and-Cream Sneaker Texture (midsole, burgundy overlays, cream quarter, dark swoosh)
    w, h = 256, 256
    u = np.linspace(0, 1, w, endpoint=False)[None, :]
    v = np.linspace(0, 1, h, endpoint=False)[:, None]
    tex = np.zeros((h, w, 4), dtype=np.float32)
    tex[:] = COL_CREAM
    # Outsole (bottom 10%)
    tex[v[:, 0] < 0.10] = COL_SOLE_DARK
    # Cream midsole (10% - 24%) -> already cream
    # Burgundy mudguard & heel/eyestay overlays
    overlay_mask = (
        ((v >= 0.24) & (v < 0.42))
        | ((u < 0.28) & (v >= 0.24))
        | ((u > 0.72) & (v >= 0.24))
        | (v > 0.82)
    )
    tex[overlay_mask] = COL_BURGUNDY
    # Cream mid-quarter window
    quarter_mask = (u >= 0.30) & (u <= 0.70) & (v >= 0.40) & (v <= 0.78)
    tex[quarter_mask] = COL_CREAM
    # Dark side accent stripe
    swoosh_mask = (u >= 0.34) & (u <= 0.68) & (np.abs(v - (0.48 + (u - 0.34) * 0.45)) < 0.045)
    tex[swoosh_mask] = COL_CHARCOAL
    tex[:, :, 3] = 1.0
    textures["sneaker"] = make_packed_image("Tex_Sneaker", w, h, tex)

    # D. Warm Cel-Shaded Skin Texture
    w, h = 256, 256
    v = np.linspace(0, 1, h, endpoint=False)[:, None]
    tex = np.zeros((h, w, 4), dtype=np.float32)
    tex[:] = COL_SKIN_BASE
    tex[v[:, 0] < 0.28] = COL_SKIN_SHADOW
    tex[:, :, 3] = 1.0
    textures["skin"] = make_packed_image("Tex_Skin", w, h, tex)

    # E. Weathered Concrete Texture
    w, h = 256, 256
    rng = np.random.default_rng(42)
    noise = rng.normal(0.0, 0.06, (h, w, 1)).astype(np.float32)
    specks = rng.random((h, w)) < 0.08
    tex = np.zeros((h, w, 4), dtype=np.float32)
    tex[:] = COL_CONCRETE_A
    tex[specks] = COL_CONCRETE_B
    tex[:, :, :3] = np.clip(tex[:, :, :3] + noise, 0.15, 0.85)
    tex[:, :, 3] = 1.0
    textures["concrete"] = make_packed_image("Tex_Concrete", w, h, tex)

    return textures


def create_material(name, image=None, base_color=(0.8, 0.8, 0.8, 1.0), roughness=0.85, metallic=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic

    if image is not None:
        tex_node = nt.nodes.new("ShaderNodeTexImage")
        tex_node.image = image
        nt.links.new(tex_node.outputs["Color"], bsdf.inputs["Base Color"])
    else:
        bsdf.inputs["Base Color"].default_value = base_color

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def build_materials(textures):
    return {
        "skin": create_material("Mat_Skin", image=textures["skin"], roughness=0.78),
        "hair": create_material("Mat_Hair", base_color=COL_HAIR_DARK, roughness=0.88),
        "hair_tip": create_material("Mat_HairTip", base_color=COL_HAIR_TIP, roughness=0.84),
        "polo": create_material("Mat_Polo", image=textures["polo"], roughness=0.86),
        "collar": create_material("Mat_Collar", base_color=COL_BURGUNDY, roughness=0.86),
        "trousers": create_material("Mat_Trousers", image=textures["trousers"], roughness=0.90),
        "sneaker": create_material("Mat_Sneaker", image=textures["sneaker"], roughness=0.65),
        "silver": create_material("Mat_Silver", base_color=COL_SILVER, roughness=0.18, metallic=0.92),
        "band": create_material("Mat_Wristband", base_color=(0.08, 0.08, 0.09, 1.0), roughness=0.55),
        "concrete": create_material("Mat_Concrete", image=textures["concrete"], roughness=0.94),
    }


# ==============================================================================
# 3. BMESH GEOMETRY HELPERS (WITH CYLINDRICAL/PLANAR UVS)
# ==============================================================================
def assign_cylindrical_uvs(bm, axis="Z"):
    uv_layer = bm.loops.layers.uv.verify()
    verts = bm.verts
    if not verts:
        return
    coords = [v.co for v in verts]
    if axis == "Z":
        min_a = min(c.z for c in coords)
        max_a = max(c.z for c in coords)
    else:
        min_a = min(c.x for c in coords)
        max_a = max(c.x for c in coords)
    span = max(max_a - min_a, 1e-4)

    for face in bm.faces:
        for loop in face.loops:
            co = loop.vert.co
            if axis == "Z":
                u = 0.5 + math.atan2(co.y, co.x) / (2.0 * math.pi)
                v = (co.z - min_a) / span
            else:
                u = 0.5 + math.atan2(co.z, co.y) / (2.0 * math.pi)
                v = (co.x - min_a) / span
            loop[uv_layer].uv = (u, v)


def add_lofted_tube(bm, rings, mat_index=0, cap_ends=True, uv_axis="Z"):
    """
    rings: list of (center_vec, rx, ry, rot_euler, fold_amp)
    """
    seg = 20
    ring_verts = []
    for r_idx, (center, rx, ry, rot_eul, fold_amp) in enumerate(rings):
        rot_mat = rot_eul.to_matrix()
        verts = []
        for s in range(seg):
            ang = (2.0 * math.pi * s) / seg
            fold = 1.0 + fold_amp * math.sin(ang * 5.0 + r_idx * 1.3)
            local = Vector((math.cos(ang) * rx * fold, math.sin(ang) * ry * fold, 0.0))
            world = center + (rot_mat @ local)
            verts.append(bm.verts.new(world))
        ring_verts.append(verts)

    for r in range(len(ring_verts) - 1):
        r0 = ring_verts[r]
        r1 = ring_verts[r + 1]
        for s in range(seg):
            sn = (s + 1) % seg
            f = bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            f.material_index = mat_index

    if cap_ends and len(ring_verts) >= 2:
        f_bot = bm.faces.new(list(reversed(ring_verts[0])))
        f_bot.material_index = mat_index
        f_top = bm.faces.new(ring_verts[-1])
        f_top.material_index = mat_index


def add_ellipsoid(bm, center, radii, rot_euler=(0, 0, 0), mat_index=0, subdiv=2, noise_amp=0.0, seed=0):
    temp_bm = bmesh.new()
    bmesh.ops.create_icosphere(temp_bm, subdivisions=subdiv, radius=1.0)
    rng = np.random.default_rng(seed)
    rot_mat = Euler(rot_euler, 'XYZ').to_matrix()

    for v in temp_bm.verts:
        scale_jitter = 1.0 + (rng.uniform(-noise_amp, noise_amp) if noise_amp > 0.0 else 0.0)
        p = Vector((
            v.co.x * radii[0] * scale_jitter,
            v.co.y * radii[1] * scale_jitter,
            v.co.z * radii[2] * scale_jitter,
        ))
        v.co = Vector(center) + (rot_mat @ p)

    vert_map = {}
    for v in temp_bm.verts:
        vert_map[v.index] = bm.verts.new(v.co)
    for f in temp_bm.faces:
        nf = bm.faces.new([vert_map[v.index] for v in f.verts])
        nf.material_index = mat_index
    temp_bm.free()


# ==============================================================================
# 4. BUILD STATIONARY CONCRETE LEDGE & STYLIZED CHARACTER MESH
# ==============================================================================
def build_concrete_ledge(mat_concrete):
    bm = bmesh.new()
    # 0.52m wide (X), 0.52m deep (Y), 0.48m tall (Z: 0.0 -> 0.48)
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= 0.52
        v.co.y *= 0.52
        v.co.z = (v.co.z + 0.5) * 0.48
    assign_cylindrical_uvs(bm, axis="Z")

    mesh = bpy.data.meshes.new("ConcreteLedgeMesh")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("ConcreteLedge", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat_concrete)

    bev = obj.modifiers.new(name="Bevel", type='BEVEL')
    bev.width = 0.012
    bev.segments = 3
    for p in obj.data.polygons:
        p.use_smooth = True
    return obj


def build_character_mesh(mats):
    mat_list = [
        mats["skin"],      # 0
        mats["hair"],      # 1
        mats["hair_tip"],  # 2
        mats["polo"],      # 3
        mats["collar"],    # 4
        mats["trousers"],  # 5
        mats["sneaker"],   # 6
        mats["silver"],    # 7
        mats["band"],      # 8
    ]

    bm = bmesh.new()

    # --- A. TORSO & BURGUNDY/CREAM STRIPED POLO (relaxed drape, slight forward lean) ---
    torso_rings = [
        (Vector((0.0, -0.02, 0.52)), 0.175, 0.135, Euler((0.18, 0, 0)), 0.03),
        (Vector((0.0, -0.04, 0.62)), 0.185, 0.145, Euler((0.20, 0, 0)), 0.04),
        (Vector((0.0, -0.06, 0.74)), 0.205, 0.155, Euler((0.22, 0, 0)), 0.035),
        (Vector((0.0, -0.08, 0.87)), 0.225, 0.150, Euler((0.18, 0, 0)), 0.025),
        (Vector((0.0, -0.08, 0.96)), 0.165, 0.120, Euler((0.10, 0, 0)), 0.01),
    ]
    add_lofted_tube(bm, torso_rings, mat_index=3)

    # Polo Collar (burgundy)
    collar_rings = [
        (Vector((0.0, -0.075, 0.955)), 0.085, 0.082, Euler((0.12, 0, 0)), 0.0),
        (Vector((0.0, -0.072, 0.995)), 0.072, 0.072, Euler((0.10, 0, 0)), 0.01),
    ]
    add_lofted_tube(bm, collar_rings, mat_index=4)

    # --- B. NECK & HEAD ---
    neck_rings = [
        (Vector((0.0, -0.075, 0.95)), 0.056, 0.058, Euler((0.08, 0, 0)), 0.0),
        (Vector((0.0, -0.085, 1.05)), 0.052, 0.054, Euler((0.05, 0, 0)), 0.0),
    ]
    add_lofted_tube(bm, neck_rings, mat_index=0)

    # Cranium + Jaw (slightly turned right/down at 0% to match illustration pose)
    head_center = Vector((0.01, -0.10, 1.145))
    head_rot = Euler((0.12, 0.04, -0.22), 'XYZ')  # ~12.6 deg yaw away from center at 0%
    add_ellipsoid(bm, head_center, (0.088, 0.102, 0.112), rot_euler=head_rot, mat_index=0, subdiv=3)
    # Jaw / Chin sculpt block
    chin_offset = head_rot.to_matrix() @ Vector((0.0, -0.025, -0.068))
    add_ellipsoid(bm, head_center + chin_offset, (0.056, 0.066, 0.052), rot_euler=head_rot, mat_index=0, subdiv=2)
    # Nose bridge
    nose_offset = head_rot.to_matrix() @ Vector((0.0, -0.102, -0.008))
    add_ellipsoid(bm, head_center + nose_offset, (0.014, 0.024, 0.024), rot_euler=head_rot, mat_index=0, subdiv=2)
    # Ears
    for side in (-1.0, 1.0):
        ear_off = head_rot.to_matrix() @ Vector((side * 0.088, 0.005, -0.012))
        add_ellipsoid(bm, head_center + ear_off, (0.014, 0.022, 0.032), rot_euler=head_rot, mat_index=0, subdiv=2)
        # Silver hoop earring
        hoop_off = head_rot.to_matrix() @ Vector((side * 0.092, 0.002, -0.046))
        add_ellipsoid(bm, head_center + hoop_off, (0.003, 0.012, 0.012), rot_euler=head_rot, mat_index=7, subdiv=2)

    # Slim Moustache & Goatee
    stache_off = head_rot.to_matrix() @ Vector((0.0, -0.096, -0.038))
    add_ellipsoid(bm, head_center + stache_off, (0.028, 0.012, 0.007), rot_euler=head_rot, mat_index=1, subdiv=2)
    goatee_off = head_rot.to_matrix() @ Vector((0.0, -0.088, -0.082))
    add_ellipsoid(bm, head_center + goatee_off, (0.022, 0.016, 0.016), rot_euler=head_rot, mat_index=1, subdiv=2)

    # --- C. SCULPTED CURLY HAIR CLUMPS ---
    rng = np.random.default_rng(108)
    for i in range(68):
        theta = rng.uniform(-math.pi * 0.85, math.pi * 0.85)
        phi = rng.uniform(-0.15, math.pi * 0.58)
        r_shell = rng.uniform(0.095, 0.125)
        local_clump = Vector((
            math.sin(theta) * math.cos(phi) * r_shell * 1.08,
            -math.cos(theta) * math.cos(phi) * r_shell * 1.05 + 0.015,
            math.sin(phi) * r_shell * 1.15 + 0.025,
        ))
        # Keep face front clear
        if local_clump.y < -0.055 and local_clump.z < 0.055:
            continue
        world_clump = head_center + (head_rot.to_matrix() @ local_clump)
        clump_r = rng.uniform(0.024, 0.038)
        m_idx = 2 if (i % 4 == 0) else 1
        add_ellipsoid(
            bm,
            world_clump,
            (clump_r, clump_r, clump_r * 0.92),
            rot_euler=(rng.uniform(0, 3), rng.uniform(0, 3), rng.uniform(0, 3)),
            mat_index=m_idx,
            subdiv=2,
            noise_amp=0.22,
            seed=i + 10,
        )

    # --- D. RIGHT ARM (draped over raised right knee) ---
    # Oversized short sleeve (polo)
    r_sleeve = [
        (Vector((-0.20, -0.07, 0.92)), 0.085, 0.085, Euler((0.5, -0.4, 0.2)), 0.03),
        (Vector((-0.24, -0.17, 0.85)), 0.095, 0.095, Euler((0.6, -0.3, 0.2)), 0.04),
    ]
    add_lofted_tube(bm, r_sleeve, mat_index=3)

    # Right bare forearm resting horizontally across top of right knee
    r_forearm = [
        (Vector((-0.24, -0.23, 0.79)), 0.048, 0.048, Euler((0.0, math.pi * 0.48, -0.15)), 0.0),
        (Vector((-0.09, -0.27, 0.78)), 0.042, 0.042, Euler((0.0, math.pi * 0.48, -0.15)), 0.0),
        (Vector((0.04, -0.29, 0.77)), 0.034, 0.032, Euler((0.0, math.pi * 0.48, -0.15)), 0.0),
    ]
    add_lofted_tube(bm, r_forearm, mat_index=0)

    # Right hand draping downward over inner knee
    add_ellipsoid(bm, Vector((0.065, -0.30, 0.725)), (0.024, 0.036, 0.045), rot_euler=(0.15, 0.25, -0.2), mat_index=0, subdiv=2)
    for f_idx, dy in enumerate((-0.022, -0.008, 0.007, 0.021)):
        fx = 0.068 - f_idx * 0.003
        fy = -0.30 + dy
        add_lofted_tube(
            bm,
            [
                (Vector((fx, fy, 0.685)), 0.0085, 0.0085, Euler((0.0, 0.1, 0.0)), 0.0),
                (Vector((fx - 0.008, fy, 0.648)), 0.0075, 0.0075, Euler((0.0, 0.35, 0.0)), 0.0),
                (Vector((fx - 0.020, fy, 0.620)), 0.0062, 0.0062, Euler((0.0, 0.55, 0.0)), 0.0),
            ],
            mat_index=0,
        )

    # --- E. LEFT ARM (resting along inner left thigh, free hand between legs) ---
    l_sleeve = [
        (Vector((0.20, -0.06, 0.92)), 0.085, 0.085, Euler((0.35, 0.35, -0.2)), 0.03),
        (Vector((0.23, -0.11, 0.77)), 0.095, 0.095, Euler((0.35, 0.25, -0.2)), 0.04),
    ]
    add_lofted_tube(bm, l_sleeve, mat_index=3)

    l_forearm = [
        (Vector((0.23, -0.13, 0.71)), 0.046, 0.046, Euler((0.55, -0.45, 0.3)), 0.0),
        (Vector((0.15, -0.21, 0.62)), 0.039, 0.039, Euler((0.55, -0.45, 0.3)), 0.0),
        (Vector((0.08, -0.28, 0.54)), 0.032, 0.030, Euler((0.55, -0.45, 0.3)), 0.0),
    ]
    add_lofted_tube(bm, l_forearm, mat_index=0)

    # Black wristband on left wrist
    add_lofted_tube(
        bm,
        [
            (Vector((0.092, -0.268, 0.555)), 0.036, 0.034, Euler((0.55, -0.45, 0.3)), 0.0),
            (Vector((0.082, -0.278, 0.543)), 0.036, 0.034, Euler((0.55, -0.45, 0.3)), 0.0),
        ],
        mat_index=8,
    )

    # Left (free) hand hanging between legs (curled at 0%, uncurls by 75%)
    add_ellipsoid(bm, Vector((0.062, -0.30, 0.495)), (0.025, 0.035, 0.044), rot_euler=(0.25, -0.2, 0.2), mat_index=0, subdiv=2)
    for f_idx, dy in enumerate((-0.021, -0.007, 0.008, 0.021)):
        fx = 0.056 + f_idx * 0.002
        fy = -0.30 + dy
        add_lofted_tube(
            bm,
            [
                (Vector((fx, fy, 0.456)), 0.0085, 0.0085, Euler((0.0, -0.2, 0.0)), 0.0),
                (Vector((fx - 0.010, fy, 0.422)), 0.0072, 0.0072, Euler((0.0, -0.5, 0.0)), 0.0),
                (Vector((fx - 0.022, fy, 0.398)), 0.0060, 0.0060, Euler((0.0, -0.75, 0.0)), 0.0),
            ],
            mat_index=0,
        )
    # Left Thumb
    add_lofted_tube(
        bm,
        [
            (Vector((0.042, -0.325, 0.490)), 0.0095, 0.0095, Euler((0.3, -0.3, 0.0)), 0.0),
            (Vector((0.030, -0.340, 0.462)), 0.0080, 0.0080, Euler((0.4, -0.4, 0.0)), 0.0),
        ],
        mat_index=0,
    )

    # --- F. WIDE CHARCOAL TROUSERS (asymmetric: right knee raised, left leg down) ---
    # Pelvis / Seat block
    add_ellipsoid(bm, Vector((0.0, -0.03, 0.51)), (0.195, 0.155, 0.075), mat_index=5, subdiv=2)

    # Right trouser leg (sharp upward angle to raised knee at Z=0.75, then down to ledge at Z=0.52)
    r_thigh_rings = [
        (Vector((-0.09, -0.04, 0.51)), 0.115, 0.105, Euler((0.65, 0.15, 0.1)), 0.05),
        (Vector((-0.14, -0.15, 0.64)), 0.125, 0.115, Euler((0.65, 0.15, 0.1)), 0.07),
        (Vector((-0.17, -0.25, 0.74)), 0.120, 0.115, Euler((0.20, 0.10, 0.1)), 0.06),
    ]
    add_lofted_tube(bm, r_thigh_rings, mat_index=5)

    r_shin_rings = [
        (Vector((-0.17, -0.26, 0.73)), 0.120, 0.115, Euler((-0.10, 0.05, 0.0)), 0.06),
        (Vector((-0.17, -0.27, 0.62)), 0.130, 0.125, Euler((-0.05, 0.05, 0.0)), 0.08),
        (Vector((-0.17, -0.27, 0.52)), 0.138, 0.132, Euler((0.0, 0.0, 0.0)), 0.09),
    ]
    add_lofted_tube(bm, r_shin_rings, mat_index=5)

    # Left trouser leg (extending forward & down to floor Z=0.05)
    l_thigh_rings = [
        (Vector((0.09, -0.04, 0.51)), 0.115, 0.105, Euler((-0.45, -0.15, -0.15)), 0.05),
        (Vector((0.14, -0.19, 0.45)), 0.130, 0.120, Euler((-0.55, -0.15, -0.15)), 0.07),
        (Vector((0.17, -0.32, 0.37)), 0.132, 0.125, Euler((-0.85, -0.10, -0.15)), 0.08),
    ]
    add_lofted_tube(bm, l_thigh_rings, mat_index=5)

    l_shin_rings = [
        (Vector((0.17, -0.33, 0.36)), 0.132, 0.125, Euler((-0.08, -0.05, -0.15)), 0.07),
        (Vector((0.18, -0.35, 0.20)), 0.142, 0.135, Euler((-0.05, -0.05, -0.15)), 0.09),
        (Vector((0.18, -0.36, 0.06)), 0.148, 0.140, Euler((0.0, 0.0, -0.15)), 0.10),
    ]
    add_lofted_tube(bm, l_shin_rings, mat_index=5)

    # --- G. RED-AND-CREAM SNEAKERS ---
    def add_sneaker(heel_pos, yaw_rad, pitch_rad):
        rot = Euler((pitch_rad, 0.0, yaw_rad), 'XYZ').to_matrix()
        # Main shoe body (sole + upper)
        sole_rings = [
            (heel_pos + (rot @ Vector((0.0, 0.02, 0.025))), 0.056, 0.045, Euler((pitch_rad + math.pi * 0.5, 0, yaw_rad)), 0.0),
            (heel_pos + (rot @ Vector((0.0, -0.08, 0.025))), 0.060, 0.044, Euler((pitch_rad + math.pi * 0.5, 0, yaw_rad)), 0.0),
            (heel_pos + (rot @ Vector((0.0, -0.19, 0.022))), 0.062, 0.036, Euler((pitch_rad + math.pi * 0.5, 0, yaw_rad)), 0.0),
            (heel_pos + (rot @ Vector((0.0, -0.25, 0.018))), 0.046, 0.024, Euler((pitch_rad + math.pi * 0.5, 0, yaw_rad)), 0.0),
        ]
        add_lofted_tube(bm, sole_rings, mat_index=6)
        # Ankle collar
        collar_p = heel_pos + (rot @ Vector((0.0, -0.01, 0.065)))
        add_ellipsoid(bm, collar_p, (0.052, 0.065, 0.042), rot_euler=(pitch_rad, 0, yaw_rad), mat_index=6, subdiv=2)

    # Right sneaker resting on front edge of concrete block (Z = 0.48, slight downward toe pitch)
    add_sneaker(Vector((-0.17, -0.22, 0.475)), yaw_rad=0.14, pitch_rad=-0.22)
    # Left sneaker planted flat on floor (Z = 0.0)
    add_sneaker(Vector((0.18, -0.31, 0.0)), yaw_rad=-0.24, pitch_rad=0.0)

    assign_cylindrical_uvs(bm, axis="Z")

    mesh = bpy.data.meshes.new("AbhayCharacterMesh")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("AbhayCharacter", mesh)
    bpy.context.collection.objects.link(obj)
    for m in mat_list:
        obj.data.materials.append(m)

    for p in obj.data.polygons:
        p.use_smooth = True
    return obj


# ==============================================================================
# 5. ARMATURE RIGGING & ANALYTICAL VERTEX WEIGHTS
# ==============================================================================
BONE_DEFS = [
    # (name, parent, head, tail, deform)
    ("Root", None, (0.0, 0.0, 0.0), (0.0, -0.15, 0.0), False),
    ("Pelvis", "Root", (0.0, -0.03, 0.51), (0.0, -0.04, 0.62), True),
    ("Spine", "Pelvis", (0.0, -0.04, 0.62), (0.0, -0.06, 0.76), True),
    ("Chest", "Spine", (0.0, -0.06, 0.76), (0.0, -0.08, 0.94), True),
    ("Neck", "Chest", (0.0, -0.08, 0.94), (0.0, -0.085, 1.04), True),
    ("Head", "Neck", (0.0, -0.085, 1.04), (0.01, -0.10, 1.24), True),

    # Right Arm (IK-locked forearm across raised right knee)
    ("Shoulder.R", "Chest", (-0.06, -0.07, 0.91), (-0.19, -0.07, 0.92), True),
    ("UpperArm.R", "Shoulder.R", (-0.19, -0.07, 0.92), (-0.24, -0.23, 0.79), True),
    ("Forearm.R", "UpperArm.R", (-0.24, -0.23, 0.79), (0.04, -0.29, 0.77), True),
    ("Hand.R", "Forearm.R", (0.04, -0.29, 0.77), (0.065, -0.30, 0.68), True),
    ("IK_Forearm.R", "Root", (0.04, -0.29, 0.77), (0.12, -0.29, 0.77), False),

    # Left Arm & Articulated Free Hand
    ("Shoulder.L", "Chest", (0.06, -0.07, 0.91), (0.19, -0.06, 0.92), True),
    ("UpperArm.L", "Shoulder.L", (0.19, -0.06, 0.92), (0.23, -0.13, 0.71), True),
    ("Forearm.L", "UpperArm.L", (0.23, -0.13, 0.71), (0.08, -0.28, 0.54), True),
    ("Hand.L", "Forearm.L", (0.08, -0.28, 0.54), (0.062, -0.30, 0.46), True),
    ("Thumb.L", "Hand.L", (0.050, -0.315, 0.50), (0.030, -0.340, 0.462), True),
    ("Index.L", "Hand.L", (0.056, -0.321, 0.46), (0.034, -0.321, 0.400), True),
    ("Middle.L", "Hand.L", (0.058, -0.307, 0.46), (0.036, -0.307, 0.398), True),
    ("Ring.L", "Hand.L", (0.060, -0.292, 0.46), (0.038, -0.292, 0.400), True),
    ("Pinky.L", "Hand.L", (0.062, -0.279, 0.46), (0.040, -0.279, 0.404), True),

    # Right Leg (planted on concrete block)
    ("Thigh.R", "Pelvis", (-0.09, -0.04, 0.51), (-0.17, -0.26, 0.74), True),
    ("Shin.R", "Thigh.R", (-0.17, -0.26, 0.74), (-0.17, -0.27, 0.50), True),
    ("Foot.R", "Shin.R", (-0.17, -0.27, 0.50), (-0.17, -0.45, 0.45), True),

    # Left Leg (planted on ground)
    ("Thigh.L", "Pelvis", (0.09, -0.04, 0.51), (0.17, -0.33, 0.36), True),
    ("Shin.L", "Thigh.L", (0.17, -0.33, 0.36), (0.18, -0.36, 0.04), True),
    ("Foot.L", "Shin.L", (0.18, -0.36, 0.04), (0.22, -0.54, 0.02), True),
]


def point_segment_distance(p, a, b):
    ab = b - a
    len_sq = ab.length_squared
    if len_sq < 1e-8:
        return (p - a).length
    t = max(0.0, min(1.0, (p - a).dot(ab) / len_sq))
    proj = a + ab * t
    return (p - proj).length


def build_rig_and_skin(char_obj):
    arm_data = bpy.data.armatures.new("AbhayArmature")
    rig_obj = bpy.data.objects.new("AbhayRig", arm_data)
    bpy.context.collection.objects.link(rig_obj)

    bpy.context.view_layer.objects.active = rig_obj
    bpy.ops.object.mode_set(mode='EDIT')

    edit_bones = {}
    for name, parent_name, head, tail, deform in BONE_DEFS:
        eb = arm_data.edit_bones.new(name)
        eb.head = Vector(head)
        eb.tail = Vector(tail)
        eb.use_deform = deform
        if parent_name and parent_name in edit_bones:
            eb.parent = edit_bones[parent_name]
        edit_bones[name] = eb

    bpy.ops.object.mode_set(mode='OBJECT')

    # Add IK constraint so Forearm.R remains planted on the raised right knee
    p_forearm_r = rig_obj.pose.bones["Forearm.R"]
    ik = p_forearm_r.constraints.new(type='IK')
    ik.target = rig_obj
    ik.subtarget = "IK_Forearm.R"
    ik.chain_count = 2
    ik.use_stretch = False

    # Parent character mesh to rig and assign deterministic capsule-envelope weights
    char_obj.parent = rig_obj
    arm_mod = char_obj.modifiers.new(name="Armature", type='ARMATURE')
    arm_mod.object = rig_obj

    deform_bones = [(name, Vector(h), Vector(t)) for name, _, h, t, d in BONE_DEFS if d]
    vgroups = {name: char_obj.vertex_groups.new(name=name) for name, _, _ in deform_bones}

    for v in char_obj.data.vertices:
        p = v.co
        # Region-aware capsule weighting so legs, torso, head, and fingers stay crisp
        candidates = []
        for bname, bh, bt in deform_bones:
            # Prevent cross-talk between legs, torso, and resting right forearm
            if bname in ("Thigh.R", "Shin.R", "Foot.R") and p.x > -0.02:
                continue
            if bname in ("Thigh.L", "Shin.L", "Foot.L") and p.x < 0.02:
                continue
            if bname in ("Head", "Neck") and p.z < 0.93:
                continue
            if bname in ("Index.L", "Middle.L", "Ring.L", "Pinky.L", "Thumb.L") and p.z > 0.52:
                continue
            if bname in ("Forearm.R", "Hand.R") and p.z < 0.60:
                continue

            d = point_segment_distance(p, bh, bt)
            sharpness = 26.0 if ("L" in bname and bname.split(".")[0] in ("Index", "Middle", "Ring", "Pinky", "Thumb")) else 16.0
            w = math.exp(-sharpness * d)
            candidates.append((bname, w))

        candidates.sort(key=lambda item: item[1], reverse=True)
        top = candidates[:3]
        total_w = sum(w for _, w in top)
        if total_w > 0.0:
            for bname, w in top:
                vgroups[bname].add([v.index], w / total_w, 'REPLACE')

    return rig_obj


# ==============================================================================
# 6. AUTHOR NON-LOOPING 3-SECOND 'HeroScroll' CLIP
# ==============================================================================
def key_pose_bones(rig_obj, frame, bone_rotations_deg):
    bpy.context.scene.frame_set(frame)
    for bone_name, euler_deg in bone_rotations_deg.items():
        pb = rig_obj.pose.bones[bone_name]
        pb.rotation_mode = 'XYZ'
        pb.rotation_euler = Euler(
            (math.radians(euler_deg[0]), math.radians(euler_deg[1]), math.radians(euler_deg[2])),
            'XYZ',
        )
        pb.keyframe_insert(data_path="rotation_euler", frame=frame)


def author_heroscroll_clip(rig_obj):
    action = bpy.data.actions.new(name=CLIP_NAME)
    rig_obj.animation_data_create()
    rig_obj.animation_data.action = action

    # Ensure root/hips/shoes remain completely stationary (no root translation)
    for stationary_bone in ("Root", "Pelvis", "Thigh.R", "Shin.R", "Foot.R", "Thigh.L", "Shin.L", "Foot.L", "IK_Forearm.R"):
        pb = rig_obj.pose.bones[stationary_bone]
        pb.rotation_mode = 'XYZ'
        pb.location = (0.0, 0.0, 0.0)
        pb.rotation_euler = Euler((0.0, 0.0, 0.0), 'XYZ')
        pb.keyframe_insert(data_path="location", frame=FRAME_START)
        pb.keyframe_insert(data_path="location", frame=FRAME_END)
        pb.keyframe_insert(data_path="rotation_euler", frame=FRAME_START)
        pb.keyframe_insert(data_path="rotation_euler", frame=FRAME_END)

    # Frame 0 (0%): Exact match to reference illustration
    pose_0 = {
        "Spine": (0.0, 0.0, 0.0),
        "Chest": (0.0, 0.0, 0.0),
        "Neck": (0.0, 0.0, 0.0),
        "Head": (0.0, 0.0, 0.0),
        "Shoulder.R": (0.0, 0.0, 0.0),
        "Shoulder.L": (0.0, 0.0, 0.0),
        "UpperArm.L": (0.0, 0.0, 0.0),
        "Forearm.L": (0.0, 0.0, 0.0),
        "Hand.L": (0.0, 0.0, 0.0),
        "Thumb.L": (0.0, 0.0, 0.0),
        "Index.L": (0.0, 0.0, 0.0),
        "Middle.L": (0.0, 0.0, 0.0),
        "Ring.L": (0.0, 0.0, 0.0),
        "Pinky.L": (0.0, 0.0, 0.0),
    }

    # Frame 36 (40%): Turn head ~12 deg toward viewer & lift chin slightly
    pose_40 = {
        "Spine": (-1.0, 0.0, 0.0),
        "Chest": (-1.5, 0.0, 0.0),
        "Neck": (-3.0, 0.0, 4.5),
        "Head": (-5.5, -1.5, 7.5),  # Combined ~12 deg yaw toward viewer + slight chin lift
        "Shoulder.R": (1.0, 0.0, 0.0),
        "Shoulder.L": (0.8, 0.0, 0.0),
        "UpperArm.L": (0.0, 0.0, 0.0),
        "Forearm.L": (0.0, 0.0, 0.0),
        "Hand.L": (0.0, 0.0, -3.0),
        "Thumb.L": (0.0, 2.0, 0.0),
        "Index.L": (0.0, 4.0, 0.0),
        "Middle.L": (0.0, 4.5, 0.0),
        "Ring.L": (0.0, 4.0, 0.0),
        "Pinky.L": (0.0, 3.5, 0.0),
    }

    # Frame 68 (75%): Straighten chest a few degrees & gently uncurl free left hand
    pose_75 = {
        "Spine": (-2.5, 0.0, 0.0),
        "Chest": (-3.5, 0.0, -1.0),
        "Neck": (-3.5, 0.0, 5.0),
        "Head": (-6.5, -2.0, 8.5),
        "Shoulder.R": (2.5, 0.0, 0.0),  # Counter-rotate slightly as chest straightens; IK holds forearm on knee
        "Shoulder.L": (2.0, 0.0, 0.0),
        "UpperArm.L": (-2.0, 0.0, 2.0),
        "Forearm.L": (0.0, -2.0, 3.0),
        "Hand.L": (-3.0, -3.0, -6.0),
        "Thumb.L": (-4.0, 8.0, 0.0),
        "Index.L": (0.0, 14.0, 0.0),
        "Middle.L": (0.0, 16.0, 0.0),
        "Ring.L": (0.0, 15.0, 0.0),
        "Pinky.L": (0.0, 13.0, 0.0),
    }

    # Frame 90 (100%): Settle into direct eye contact
    pose_100 = {
        "Spine": (-3.0, 0.0, 0.0),
        "Chest": (-4.0, 0.0, -1.5),
        "Neck": (-4.0, 0.0, 5.5),
        "Head": (-7.5, -2.2, 9.0),
        "Shoulder.R": (3.0, 0.0, 0.0),
        "Shoulder.L": (2.4, 0.0, 0.0),
        "UpperArm.L": (-2.5, 0.0, 2.5),
        "Forearm.L": (0.0, -2.5, 3.5),
        "Hand.L": (-4.0, -4.0, -7.0),
        "Thumb.L": (-5.0, 10.0, 0.0),
        "Index.L": (0.0, 17.0, 0.0),
        "Middle.L": (0.0, 19.0, 0.0),
        "Ring.L": (0.0, 18.0, 0.0),
        "Pinky.L": (0.0, 15.0, 0.0),
    }

    key_pose_bones(rig_obj, 0, pose_0)
    key_pose_bones(rig_obj, 36, pose_40)
    key_pose_bones(rig_obj, 68, pose_75)
    key_pose_bones(rig_obj, 90, pose_100)

    # Set smooth continuous Bezier easing with clamped handles (natural forward & backward scrubbing)
    if hasattr(action, "fcurves"):
        curves = action.fcurves
    else:
        curves = (curve for layer in action.layers for strip in layer.strips
                  for bag in strip.channelbags for curve in bag.fcurves)
    for fcurve in curves:
        for kp in fcurve.keyframe_points:
            kp.interpolation = 'BEZIER'
            kp.handle_left_type = 'AUTO_CLAMPED'
            kp.handle_right_type = 'AUTO_CLAMPED'

    bpy.context.scene.frame_set(0)
    return action


# ==============================================================================
# 7. EXPORT Y-UP GLB & VERIFY METADATA
# ==============================================================================
def export_glb(filepath):
    available_props = set(bpy.ops.export_scene.gltf.get_rna_type().properties.keys())
    kwargs = {
        "filepath": filepath,
        "export_format": 'GLB',
        "export_yup": True,
        "export_apply": False,
        "export_texcoords": True,
        "export_normals": True,
        "export_materials": 'EXPORT',
        "export_image_format": 'AUTO',
        "export_cameras": False,
        "export_lights": False,
        "export_animations": True,
        "export_force_sampling": True,
    }
    if "export_animation_mode" in available_props:
        kwargs["export_animation_mode"] = 'ACTIONS'
    elif "export_nla_strips" in available_props:
        kwargs["export_nla_strips"] = False

    bpy.ops.export_scene.gltf(**kwargs)


def main():
    reset_scene()
    textures = build_textures()
    mats = build_materials(textures)
    build_concrete_ledge(mats["concrete"])
    char_obj = build_character_mesh(mats)
    rig_obj = build_rig_and_skin(char_obj)
    action = author_heroscroll_clip(rig_obj)

    out_path = os.path.abspath(OUTPUT_FILENAME)
    export_glb(out_path)

    size_kb = os.path.getsize(out_path) / 1024.0
    duration_sec = (action.frame_range[1] - action.frame_range[0]) / FPS
    print("=" * 60)
    print(f"Exported GLB : {out_path}")
    print(f"File Size    : {size_kb:.1f} KB ({size_kb / 1024.0:.2f} MB)")
    print(f"Clip Name    : {action.name}")
    print(f"Clip Duration: {duration_sec:.2f}s ({int(action.frame_range[0])}..{int(action.frame_range[1])} @ {FPS} fps)")
    print("=" * 60)


if __name__ == "__main__":
    main()
