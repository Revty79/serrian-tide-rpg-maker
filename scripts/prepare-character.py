"""One reproducible CC0-source humanoid study; run inside pinned Blender, offline.

MPFB is separately installed build tooling. This original script calls its public
services; no MPFB implementation is vendored into the application or the GLBs.
"""
import bpy, bmesh, addon_utils, importlib, json, math, sys, hashlib, struct
from pathlib import Path
from mathutils import Vector, Matrix, Quaternion

ROOT = Path(__file__).resolve().parent.parent
BUILD = ROOT / ".local/character"
OUT = Path(sys.argv[sys.argv.index("--output-dir") + 1]).resolve() if "--output-dir" in sys.argv else BUILD / "output"
OUT.mkdir(parents=True, exist_ok=True)
BUILD.mkdir(parents=True, exist_ok=True)
assert bpy.app.version == (4, 5, 17), bpy.app.version_string
repo = bpy.context.preferences.extensions.repos.new(
    name="Serrian Build Tools", module="serrian_tools",
    custom_directory=str(ROOT / ".tools/mpfb2/src"))
addon_utils.enable("bl_ext.serrian_tools.mpfb", default_set=True)
mpfb = importlib.import_module("bl_ext.serrian_tools.mpfb")
assert mpfb.VERSION == (2, 0, 18)
services = mpfb.MPFB_CONTEXTUAL_INFORMATION["SERVICES"]
HumanService, TargetService = services["HumanService"], services["TargetService"]
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
macro = TargetService.get_default_macro_info_dict()
macro.update(gender=1.0, age=0.5, muscle=0.6, weight=0.48, proportions=0.5)
body = HumanService.create_human(macro_detail_dict=macro)
rig = HumanService.add_builtin_rig(body, "game_engine")
rig.name = "SerrianRig"
body.name = "Body"

def activate(obj):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj

activate(body)
if body.data.shape_keys:
    bpy.ops.object.shape_key_remove(all=True, apply_mix=True)
body.data.update()

# Modular-only second core shape. Keep the reviewed V003 authoring path intact.
# Capture source vertex correspondence before helper masks remove vertices.
female_source_coordinates = None
if "--modular" in sys.argv:
    female_macro = dict(macro)
    female_macro.update(gender=0.0, muscle=0.45)
    female_source = HumanService.create_human(macro_detail_dict=female_macro)
    activate(female_source)
    if female_source.data.shape_keys:
        bpy.ops.object.shape_key_remove(all=True, apply_mix=True)
    female_height = max(v.co.z for v in female_source.data.vertices[:13380])
    female_source_coordinates = [v.co.copy() * (1.82 / female_height) for v in female_source.data.vertices]
    assert len(female_source_coordinates) == len(body.data.vertices)
    bpy.data.objects.remove(female_source, do_unlink=True)
    source_indices = body.data.attributes.new("SerrianSourceIndex", "INT", "POINT")
    for i, value in enumerate(source_indices.data):
        value.value = i
height = max(v.co.z for v in body.data.vertices[:13380])
scale = 1.82 / height
for vertex in body.data.vertices:
    vertex.co *= scale
rig.data.transform(Matrix.Scale(scale, 4))
body.data.update()

def group_vertices(name):
    group = body.vertex_groups.get(name)
    assert group is not None, name
    return {v.index for v in body.data.vertices if any(g.group == group.index for g in v.groups)}

eyes = {side: sum((body.data.vertices[i].co for i in group_vertices("joint-" + side + "-eye")), Vector()) / len(group_vertices("joint-" + side + "-eye")) for side in ["l", "r"]}
bones = set(rig.data.bones.keys())

def material(name, color, roughness=.85):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Metallic"].default_value = 0
    return mat

skin = material("Warm skin", (.55, .31, .19), .68)
tunic_mat = material("Forest linen", (.075, .18, .105))
trouser_mat = material("Dark woven trousers", (.055, .045, .032))
leather = material("Warm leather", (.12, .055, .025), .7)
hair_mat = material("Chestnut hair", (.075, .033, .015), .8)
eye_white = material("Eyes", (.72, .67, .55), .38)
iris_mat = material("Hazel iris", (.10, .14, .065), .4)
pupil_mat = material("Pupils", (.008, .006, .004), .4)
meshes = []

def weights(vertex, source):
    items = [(source.vertex_groups[g.group].name, g.weight) for g in vertex.groups if source.vertex_groups[g.group].name in bones and g.weight > .00001]
    items.sort(key=lambda item: item[1], reverse=True)
    items = items[:4]
    total = sum(value for _, value in items)
    assert total > 0, (source.name, vertex.index)
    return [(name, value / total) for name, value in items]

def bind(obj, source_weights=None, rigid=None):
    obj.parent = rig
    for name in list(obj.vertex_groups.keys()):
        obj.vertex_groups.remove(obj.vertex_groups[name])
    groups = {name: obj.vertex_groups.new(name=name) for name in bones}
    for index, vertex in enumerate(obj.data.vertices):
        entries = [(rigid, 1)] if rigid else source_weights[index]
        for name, value in entries:
            groups[name].add([index], value, "REPLACE")
    for mod in list(obj.modifiers):
        obj.modifiers.remove(mod)
    tri = obj.modifiers.new("Deterministic triangles", "TRIANGULATE")
    tri.quad_method = "FIXED"
    tri.ngon_method = "CLIP"
    mod = obj.modifiers.new("Skin", "ARMATURE")
    mod.object = rig
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    meshes.append(obj)

def shell(name, selected, mat, offset=0, rigid=None, expand_hem=False):
    polygons = [p for p in body.data.polygons if selected(p)]
    indices = sorted({i for p in polygons for i in p.vertices})
    assert indices, name
    remap = {old: new for new, old in enumerate(indices)}
    coordinates = []
    for index in indices:
        vertex = body.data.vertices[index]
        point = vertex.co + vertex.normal * offset
        if expand_hem and point.z < 1.14:
            amount = max(0, (1.14 - point.z) / .3)
            point.x *= 1 + .10 * amount
            point.y *= 1 + .10 * amount
        coordinates.append(point)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(coordinates, [], [[remap[i] for i in p.vertices] for p in polygons])
    mesh.update()
    if "--modular" in sys.argv:
        source_map = mesh.attributes.new("SerrianBodyVertex", "INT", "POINT")
        for value, index in zip(source_map.data, indices):
            value.value = index
    # Smooth semantic cut boundaries rather than publishing the stair-step outline
    # made by selecting complete source polygons. Weights remain on the same verts.
    bm = bmesh.new()
    bm.from_mesh(mesh)
    boundary = [v for v in bm.verts if v.is_boundary]
    for _ in range(4):
        bmesh.ops.smooth_vert(bm, verts=boundary, factor=.65, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    if name == "Separate boots":
        for v in boundary:
            v.co.z = .27
        for v in bm.verts:
            if v.co.z < .10 and v.co.y < -.09:
                v.co.z = max(v.co.z, .060) if v.normal.z > .25 else max(v.co.z, .002)
        for _ in range(3):
            bmesh.ops.smooth_vert(bm, verts=[v for v in bm.verts if v.co.z < .10], factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    if name == "Separate belt":
        for v in boundary:
            v.co.z = 1.10 if v.co.z > 1.045 else .99
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    bind(obj, [weights(body.data.vertices[i], body) for i in indices] if not rigid else None, rigid)
    return obj

for mod in list(body.modifiers):
    if mod.type == "MASK":
        activate(body)
        bpy.ops.object.modifier_apply(modifier=mod.name)
body.data.update()
original_weights = [weights(v, body) for v in body.data.vertices]
female_body_coordinates = None
if female_source_coordinates is not None:
    female_body_coordinates = []
    for vertex, index, influences in zip(body.data.vertices, body.data.attributes["SerrianSourceIndex"].data, original_weights):
        # Preserve shared head/hands/feet and their exact socket/ground frames.
        # Blend compatible trunk/upper-limb shape changes using existing weights.
        amount = sum(w for name, w in influences if name.startswith(("spine", "pelvis", "thigh", "clavicle", "upperarm")))
        female_body_coordinates.append(vertex.co + (female_source_coordinates[index.value] - vertex.co) * amount)
body.data.materials.clear()
body.data.materials.append(skin)

def center(poly):
    return sum((body.data.vertices[i].co for i in poly.vertices), Vector()) / len(poly.vertices)

def dominant(poly):
    combined = {}
    for i in poly.vertices:
        for name, value in original_weights[i]:
            combined[name] = combined.get(name, 0) + value
    return max(combined, key=combined.get)

shell("Separate short hair", lambda p: center(p).z > 1.765 or (center(p).z > 1.73 and center(p).y > -.065) or (1.66 < center(p).z < 1.75 and abs(center(p).x) > .065 and center(p).y > -.005), hair_mat, .007, "head")
shell("Separate linen tunic", lambda p: 1.04 < center(p).z < 1.56 and (dominant(p).startswith(("spine", "clavicle", "upperarm")) or dominant(p) == "pelvis"), tunic_mat, .023, expand_hem=True)
shell("Separate trousers", lambda p: .19 < center(p).z < 1.08 and dominant(p).startswith(("pelvis", "thigh", "calf")), trouser_mat, .01)
shell("Separate boot shafts", lambda p: .09 < center(p).z < .29, leather, .018)
shell("Separate belt", lambda p: .99 < center(p).z < 1.10 and abs(center(p).x) < .27, leather, .037)
shell("Separate bracers", lambda p: dominant(p).startswith("lowerarm") and center(p).z < 1.25, leather, .014)
bind(body, original_weights)

def eye_object(name, at, dimensions, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, location=at)
    obj = bpy.context.object
    obj.name = name
    for vertex in obj.data.vertices:
        vertex.co = Vector((vertex.co.x * dimensions[0], vertex.co.y * dimensions[1], vertex.co.z * dimensions[2])) + at
    obj.location = Vector()
    obj.data.materials.append(mat)
    bind(obj, rigid="head")

for side, at in eyes.items():
    eye_object("Eye " + side, at, (.012, .0105, .0115), eye_white)
    eye_object("Iris " + side, at + Vector((0, -.0093, 0)), (.0055, .002, .0055), iris_mat)
    eye_object("Pupil " + side, at + Vector((0, -.011, 0)), (.0027, .001, .0027), pupil_mat)
    eye_object("Eyebrow " + side, at + Vector((0, -.008, .016)), (.020, .004, .0035), hair_mat)
for side in ["l", "r"]:
    foot = rig.data.bones["foot_" + side]
    at = Vector((foot.head_local.x, foot.head_local.y - .09, .065))
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, location=at)
    obj = bpy.context.object
    obj.name = "Separate rounded shoe " + side
    for vertex in obj.data.vertices:
        vertex.co = Vector((vertex.co.x * .083, vertex.co.y * .18, max(-.062, vertex.co.z * .065))) + at
    obj.location = Vector()
    obj.data.materials.append(leather)
    bind(obj, rigid="foot_" + side)

def aim(bone, head, direction):
    rest = bone.bone.matrix_local
    # DataBone.vector is parent-relative. These heads/tails and desired directions
    # are all in armature space; mixing the two spaces corrupts child rotations.
    rest_direction = bone.bone.tail_local - bone.bone.head_local
    rotation = rest_direction.normalized().rotation_difference(direction.normalized())
    bone.matrix = Matrix.Translation(head) @ rotation.to_matrix().to_4x4() @ rest.to_quaternion().to_matrix().to_4x4()

def pose(phase, gait):
    for bone in rig.pose.bones:
        bone.matrix_basis = Matrix.Identity(4)
        bone.rotation_mode = "QUATERNION"
    moving = gait != "idle"
    run = gait == "run"
    period = 19 / 30 if run else 29 / 30
    speed = 3.6 if run else 1.8
    stance = .43 if run else .62
    bob = (.012 if run else .006) * math.cos(phase * math.tau * 2) if moving else .002 * math.sin(phase * math.tau)
    # Keep a small knee bend in idle; the source rest pose is the compatibility pose.
    rig.pose.bones["pelvis"].location = rig.data.bones["pelvis"].matrix_local.to_3x3().inverted() @ Vector((0, 0, bob - .012))
    for name in ["spine_01", "spine_02", "spine_03"]:
        angle = (.018 if run else .006) if moving else .002 * math.sin(phase * math.tau)
        rig.pose.bones[name].rotation_quaternion = Quaternion(Vector((1, 0, 0)), angle)
    bpy.context.view_layer.update()
    for side, shift, sign in [("l", 0, 1), ("r", .5, -1)]:
        p = (phase + shift) % 1
        stride = speed * period * stance
        offset, lift = 0, 0
        if moving:
            if p < stance:
                offset = -stride / 2 + stride * p / stance
            else:
                t = (p - stance) / (1 - stance)
                smooth = t * t * (3 - 2 * t)
                offset = stride / 2 - stride * smooth
                lift = (.20 if run else .095) * math.sin(math.pi * t)
        thigh, calf, foot = [rig.pose.bones[name + "_" + side] for name in ["thigh", "calf", "foot"]]
        hip = thigh.bone.head_local + Vector((0, 0, bob - .012))
        ankle = foot.bone.head_local + Vector((0, offset, lift))
        delta = ankle - hip
        distance = min(delta.length, thigh.length + calf.length - .001)
        axis = delta.normalized()
        forward = Vector((0, -1, 0))
        bend = (forward - axis * forward.dot(axis)).normalized()
        along = (thigh.length ** 2 - calf.length ** 2 + distance ** 2) / (2 * distance)
        knee = hip + axis * along + bend * math.sqrt(max(0, thigh.length ** 2 - along ** 2))
        aim(thigh, hip, knee - hip)
        bpy.context.view_layer.update()
        aim(calf, knee, ankle - knee)
        bpy.context.view_layer.update()
        aim(foot, ankle, foot.bone.tail_local - foot.bone.head_local)
        shoulder = rig.pose.bones["upperarm_" + side].head.copy()
        swing = (math.sin(phase * math.tau + shift * math.tau) * (.64 if run else .34)) if moving else .025 * math.sin(phase * math.tau)
        upper = rig.pose.bones["upperarm_" + side]
        lower = rig.pose.bones["lowerarm_" + side]
        direction = Vector((sign * .13, -math.sin(swing), -math.cos(swing))).normalized()
        elbow = shoulder + direction * upper.length
        aim(upper, shoulder, direction)
        bpy.context.view_layer.update()
        bend_angle = .9 if run else .22
        lower_direction = Vector((sign * .04, -math.sin(swing + bend_angle), -math.cos(swing + bend_angle))).normalized()
        aim(lower, elbow, lower_direction)
        bpy.context.view_layer.update()

scene = bpy.context.scene
scene.render.fps = 30
for name, frames in [("Idle", 120), ("Walk", 29), ("Run", 19)]:
    action = bpy.data.actions.new(name)
    action.use_fake_user = True
    rig.animation_data_create()
    rig.animation_data.action = action
    for frame in range(frames + 1):
        scene.frame_set(frame + 1)
        pose(frame / frames, name.lower())
        for bone in rig.pose.bones:
            bone.keyframe_insert("location", frame=frame + 1, group=bone.name)
            bone.keyframe_insert("rotation_quaternion", frame=frame + 1, group=bone.name)
            bone.keyframe_insert("scale", frame=frame + 1, group=bone.name)

rig.animation_data.action = bpy.data.actions["Idle"]
scene.frame_set(1)
activate(rig)
for obj in meshes:
    obj.select_set(True)
settings = dict(export_format="GLB", use_selection=True, export_yup=True,
    export_apply=True, export_animations=True, export_animation_mode="ACTIONS",
    export_force_sampling=True, export_frame_range=False, export_frame_step=1,
    export_anim_slide_to_zero=True, export_skins=True, export_def_bones=True,
    export_armature_object_remove=False, export_rest_position_armature=True,
    export_optimize_animation_size=True, export_morph=False, export_morph_animation=False,
    export_normals=True, export_tangents=False, export_materials="EXPORT",
    export_cameras=False, export_lights=False, export_extras=False)

def canonical_triangles(path):
    # Blender may emit the same oriented triangles in a different order. Sorting
    # only their cyclic rotations preserves winding/geometry and stable hashes.
    raw = bytearray(path.read_bytes())
    length = struct.unpack_from("<I", raw, 12)[0]
    doc = json.loads(raw[20:20 + length])
    for mesh in doc["meshes"]:
        for primitive in mesh["primitives"]:
            accessor = doc["accessors"][primitive["indices"]]
            view = doc["bufferViews"][accessor["bufferView"]]
            fmt = {5123: "H", 5125: "I"}[accessor["componentType"]]
            offset = 28 + length + view.get("byteOffset", 0) + accessor.get("byteOffset", 0)
            count = accessor["count"]
            values = struct.unpack_from("<" + fmt * count, raw, offset)
            triangles = []
            for start in range(0, count, 3):
                tri = values[start:start + 3]
                first = tri.index(min(tri))
                triangles.append(tri[first:] + tri[:first])
            flattened = [v for tri in sorted(triangles) for v in tri]
            struct.pack_into("<" + fmt * count, raw, offset, *flattened)
    path.write_bytes(raw)
report = {"blender": bpy.app.version_string, "mpfb": "2.0.18", "upstreamCommit": "d0a32e57a7f915cb2f2b95410e2117648c7bbb7e",
    "macro": macro, "heightMetres": 1.82, "bodySourceVertices": len(body.data.vertices),
    "rig": [{"name": b.name, "parent": b.parent.name if b.parent else None, "head": list(b.head_local), "tail": list(b.tail_local)} for b in rig.data.bones],
    "parts": [obj.name for obj in meshes], "exportSettings": settings, "outputs": []}
if "--modular" in sys.argv:
    import importlib.util
    spec = importlib.util.spec_from_file_location("serrian_modular", ROOT / "scripts/prepare-appearance.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    module.prepare(globals())
    raise SystemExit(0)
for quality in ["standard", "low"]:
    if quality == "low":
        for obj in meshes:
            if len(obj.data.polygons) > 500 and obj.name in ["Body", "Separate short hair", "Separate linen tunic", "Separate trousers", "Separate boot shafts", "Separate belt", "Separate bracers"]:
                mod = obj.modifiers.new("Reduced geometry", "DECIMATE")
                mod.ratio = .52
                # Decimate before skin deformation, preserving interpolated groups.
                activate(obj)
                bpy.ops.object.modifier_move_up(modifier=mod.name)
    activate(rig)
    for obj in meshes:
        obj.select_set(True)
    path = OUT / ("traveler-r1-" + quality + ".glb")
    bpy.ops.export_scene.gltf(filepath=str(path), **settings)
    canonical_triangles(path)
    raw = path.read_bytes()
    report["outputs"].append({"quality": quality, "file": path.name, "bytes": len(raw), "sha256": hashlib.sha256(raw).hexdigest()})
    if quality == "low":
        for obj in meshes:
            for mod in list(obj.modifiers):
                if mod.type == "DECIMATE":
                    obj.modifiers.remove(mod)
bpy.ops.wm.save_as_mainfile(filepath=str(BUILD / "traveler-source.blend"))
(BUILD / "preparation-report.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")

if "--preview" in sys.argv:
    scene.render.engine = "BLENDER_EEVEE_NEXT"
    scene.render.resolution_x, scene.render.resolution_y, scene.render.resolution_percentage = 640, 800, 100
    scene.world.color = (.18, .18, .18)
    for at, power, size in [((3, -4, 5), 650, 4), ((-3, -1, 3), 400, 3)]:
        data = bpy.data.lights.new("Studio area", "AREA")
        data.energy, data.shape, data.size = power, "DISK", size
        obj = bpy.data.objects.new(data.name, data)
        scene.collection.objects.link(obj)
        obj.location = at
        obj.rotation_euler = (Vector((0, 0, 1)) - obj.location).to_track_quat("-Z", "Y").to_euler()
    data = bpy.data.cameras.new("Inspection")
    camera = bpy.data.objects.new("Inspection", data)
    scene.collection.objects.link(camera)
    camera.location = (2.8, -5, 2.5)
    camera.rotation_euler = (Vector((0, 0, .95)) - camera.location).to_track_quat("-Z", "Y").to_euler()
    data.type, data.ortho_scale = "ORTHO", 2.25
    scene.camera = camera
    scene.render.filepath = str(BUILD / "traveler-idle.png")
    bpy.ops.render.render(write_still=True)
print("SERRIAN_CHARACTER_PREPARATION_OK", json.dumps(report["outputs"]))
