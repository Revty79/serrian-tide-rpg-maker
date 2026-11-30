"""Original bounded modular studies, called by the pinned character recipe.

No MPFB implementation or downloaded outfit/animation pack is vendored here.
All garments are derived from the core CC0 source using the same rig/rest data.
"""
import bpy, json, math, hashlib
from pathlib import Path
from mathutils import Vector, Matrix

def prepare(c):
    root, rig, body = c["ROOT"], c["rig"], c["body"]
    out = Path(c["OUT"])
    build = root / ".local/appearance"
    build.mkdir(parents=True, exist_ok=True)
    original = {obj.name: obj for obj in c["meshes"]}
    units = []
    def center(obj, poly):
        return sum((obj.data.vertices[i].co for i in poly.vertices), Vector()) / len(poly.vertices)
    def dominant(obj, poly):
        totals = {}
        for i in poly.vertices:
            for name, weight in c["weights"](obj.data.vertices[i], obj):
                totals[name] = totals.get(name, 0) + weight
        return max(totals, key=totals.get)
    def cut(source, label, predicate, material=None):
        polys = [p for p in source.data.polygons if predicate(p)]
        indices = sorted({i for p in polys for i in p.vertices})
        assert indices, label
        lookup = {old: new for new, old in enumerate(indices)}
        mesh = bpy.data.meshes.new(label)
        mesh.from_pydata([source.data.vertices[i].co.copy() for i in indices], [], [[lookup[i] for i in p.vertices] for p in polys])
        mesh.update()
        source_map = mesh.attributes.new("SerrianBodyVertex", "INT", "POINT")
        inherited = source.data.attributes.get("SerrianBodyVertex")
        for value, index in zip(source_map.data, indices):
            value.value = inherited.data[index].value if inherited else index
        obj = bpy.data.objects.new(label, mesh)
        bpy.context.collection.objects.link(obj)
        obj.data.materials.append(material or source.data.materials[0])
        c["bind"](obj, [c["weights"](source.data.vertices[i], source) for i in indices])
        return obj
    def copy(source, name):
        obj = source.copy()
        obj.data = source.data.copy()
        obj.name = name
        obj.data.name = name
        bpy.context.collection.objects.link(obj)
        return obj
    def region(poly):
        point, bone = center(body, poly), dominant(body, poly)
        if point.z < .29 and bone.startswith(("foot", "calf", "ball")):
            return "feet"
        if .78 < point.z < 1.08 and bone.startswith(("pelvis", "thigh")):
            return "pelvis"
        if point.z < 1.08 and bone.startswith(("thigh", "calf", "pelvis")):
            return "legs"
        if 1.04 < point.z < 1.56 and (bone.startswith(("spine", "clavicle")) or bone == "pelvis"):
            return "torso"
        if 1.04 < point.z < 1.56 and bone.startswith("upperarm"):
            return "upper-arms"
        return "head-hands"
    def part(obj, regions, cover=True):
        return {"mesh": obj.name, "regions": regions, "coversBody": cover}
    def unit(key, label, kind, slot, layer, objects, parts, tint=None, attachment=None):
        u = {"key": key, "assetId": "serrian.appearance." + key, "revision": 1, "displayName": label,
             "kind": kind, "slot": slot, "layer": layer, "objects": objects, "parts": parts,
             "tintMaterials": tint or {"skin": [], "cloth": [], "hair": []}, "attachment": attachment, "outputs": []}
        units.append(u)
        return u
    base, parts = [], []
    for zone, label in [("head-hands", "BodyExposed"), ("torso", "BodyTorso"), ("upper-arms", "BodyUpperArms"), ("legs", "BodyLegs"), ("feet", "BodyFeet")]:
        obj = cut(body, label, lambda p, z=zone: region(p) == z)
        base.append(obj)
        parts.append(part(obj, [zone], False))
    modest = c["material"]("Base modesty cloth", (.045, .035, .025))
    underwear = cut(original["Separate trousers"], "BaseUnderwear", lambda p: center(original["Separate trousers"], p).z > .78, modest)
    base.append(underwear)
    parts.append(part(underwear, ["pelvis"], False))
    for prefix in ["Eye", "Iris", "Pupil", "Eyebrow"]:
        for side in ["l", "r"]:
            obj = copy(original[prefix + " " + side], "Base" + prefix + side.upper())
            base.append(obj)
            parts.append(part(obj, ["head-hands"], False))
    unit("body", "Adult male body", "base", "base", 0, base, parts,
         {"skin": ["Warm skin"], "cloth": [], "hair": ["Chestnut hair"]})

    tunic = original["Separate linen tunic"]
    sleeves = cut(tunic, "LinenSleeves", lambda p: dominant(tunic, p).startswith("upperarm"))
    torso = cut(tunic, "LinenTorso", lambda p: not dominant(tunic, p).startswith("upperarm"))
    unit("linen", "Linen tunic", "skinned", "inner", 10, [torso, sleeves], [part(torso, ["torso"]), part(sleeves, ["upper-arms"])], {"skin": [], "cloth": ["Forest linen"], "hair": []})
    trousers = copy(original["Separate trousers"], "WovenTrousers")
    unit("trousers", "Woven trousers", "skinned", "legs", 10, [trousers], [part(trousers, ["pelvis", "legs"])])
    boots = [copy(original["Separate boot shafts"], "BootShafts")]
    boots += [copy(original["Separate rounded shoe " + s], "Boot" + s.upper()) for s in ["l", "r"]]
    unit("boots", "Leather boots", "skinned", "feet", 20, boots, [part(o, ["feet"]) for o in boots])
    plate_mat = c["material"]("Study bronze", (.26, .17, .075), .36)
    plate_mat.node_tree.nodes.get("Principled BSDF").inputs["Metallic"].default_value = .65
    plate = c["shell"]("ChestPlate", lambda p: region(p) == "torso", plate_mat, .045)
    plate.data.name = plate.name
    unit("cuirass", "Bronze chest armor study", "skinned", "outer", 20, [plate], [part(plate, ["torso"])])
    short = copy(original["Separate short hair"], "ShortHair")
    unit("short-hair", "Short hair", "skinned", "hair", 10, [short], [part(short, ["hair"], False)], {"skin": [], "cloth": [], "hair": ["Chestnut hair"]})
    swept = copy(original["Separate short hair"], "SweptHair")
    for v in swept.data.vertices:
        if v.co.z > 1.745:
            v.co.y += .012
            v.co.z += .010
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, location=(0, .095, 1.74))
    knot = bpy.context.object
    knot.name = knot.data.name = "HairKnot"
    for v in knot.data.vertices:
        v.co = Vector((v.co.x * .035, v.co.y * .038, v.co.z * .033)) + knot.location
    knot.location = Vector()
    knot.data.materials.append(c["hair_mat"])
    c["bind"](knot, rigid="head")
    unit("tied-hair", "Tied hair", "skinned", "hair", 10, [swept, knot], [part(o, ["hair"], False) for o in [swept, knot]], {"skin": [], "cloth": [], "hair": ["Chestnut hair"]})

    def socket(which, bone, bind, desired=None, offset=None):
        target = rig.pose.bones[bone].matrix
        source = rig.data.bones[bind].matrix_local
        basis = target.to_3x3().inverted() @ (desired or Matrix.Identity(3)) @ source.to_3x3()
        q = basis.to_quaternion().normalized()
        p = target.to_3x3().inverted() @ (offset or Vector())
        return {"id": which, "bone": bone, "position": list(p), "rotation": [q.x, q.y, q.z, q.w]}
    def combine(objects, label, bone):
        for obj in objects:
            c["bind"](obj, rigid=bone)
        c["activate"](objects[0])
        for obj in objects:
            obj.select_set(True)
        bpy.ops.object.join()
        obj = bpy.context.object
        obj.name = obj.data.name = label
        # Bevel generates coplanar n-gons with cyclic loop starts that may vary
        # across processes. Canonical vertex/face order precedes triangulation;
        # these original untextured rigid props do not require the primitive UVs.
        old = obj.data
        ordered = sorted(old.vertices, key=lambda v: (v.co.x, v.co.y, v.co.z, v.index))
        remap = {v.index: i for i, v in enumerate(ordered)}
        polygons = []
        for polygon in old.polygons:
            face = [remap[i] for i in polygon.vertices]
            start = face.index(min(face))
            face = face[start:] + face[:start]
            polygons.append((face, polygon.material_index))
        polygons.sort(key=lambda p: tuple(p[0]))
        mesh = bpy.data.meshes.new(label + "Canonical")
        mesh.from_pydata([v.co.copy() for v in ordered], [], [p[0] for p in polygons])
        for material in old.materials: mesh.materials.append(material)
        for polygon, (_, material) in zip(mesh.polygons, polygons): polygon.material_index = material
        obj.data = mesh
        c["bind"](obj, rigid=bone)
        return obj
    def cube(label, at, dimensions, mat, bevel=.005):
        bpy.ops.mesh.primitive_cube_add(size=1, location=at)
        obj = bpy.context.object
        obj.name = label
        for v in obj.data.vertices:
            v.co = Vector((v.co.x * dimensions[0], v.co.y * dimensions[1], v.co.z * dimensions[2])) + obj.location
        obj.location = Vector()
        obj.data.materials.append(mat)
        if bevel:
            mod = obj.modifiers.new("Rounded edges", "BEVEL")
            mod.width, mod.segments = bevel, 2
            c["activate"](obj)
            bpy.ops.object.modifier_apply(modifier=mod.name)
        return obj
    metal = c["material"]("Study steel", (.35, .38, .39), .3)
    metal.node_tree.nodes.get("Principled BSDF").inputs["Metallic"].default_value = .75
    wood = c["material"]("Study walnut", (.14, .065, .023), .8)
    hand = rig.data.bones["hand_r"].head_local.copy()
    blade = cube("blade", hand + Vector((0, 0, .40)), (.045, .014, .65), metal, .004)
    guard = cube("guard", hand + Vector((0, 0, .055)), (.15, .026, .025), plate_mat)
    grip = cube("grip", hand + Vector((0, 0, -.035)), (.027, .027, .15), c["leather"])
    pommel = cube("pommel", hand + Vector((0, 0, -.12)), (.045, .035, .035), metal)
    sword = combine([blade, guard, grip, pommel], "StudySword", "hand_r")
    back = socket("back", "spine_03", "hand_r", Matrix.Rotation(math.pi - .25, 3, "Y"), Vector((0, .18, -.03)))
    unit("sword", "Visible sword study", "rigid", "right", 10, [sword], [part(sword, ["head-hands"], False)], attachment={"bindBone": "hand_r", "sockets": [socket("hand", "hand_r", "hand_r"), back]})
    staff = cube("staff", hand + Vector((0, 0, .40)), (.035, .035, 1.24), wood)
    cap = cube("staff-cap", hand + Vector((0, 0, 1.03)), (.048, .048, .05), plate_mat)
    staff = combine([staff, cap], "StudyStaff", "hand_r")
    unit("staff", "Visible staff study", "rigid", "right", 10, [staff], [part(staff, ["head-hands"], False)], attachment={"bindBone": "hand_r", "sockets": [socket("hand", "hand_r", "hand_r"), back]})
    at = rig.data.bones["hand_l"].head_local + Vector((0, -.06, .04))
    # A shallow beveled wooden disc, explicitly original geometry.
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=1, depth=1, location=at)
    shield = bpy.context.object
    for v in shield.data.vertices:
        v.co = Vector((v.co.x * .235, v.co.z * .035, v.co.y * .30)) + shield.location
    shield.location = Vector()
    shield.data.materials.append(wood)
    shield = combine([shield], "StudyShield", "hand_l")
    unit("shield", "Visible wooden shield", "rigid", "left", 10, [shield], [part(shield, ["head-hands"], False)], attachment={"bindBone": "hand_l", "sockets": [socket("hand", "hand_l", "hand_l")]})
    hat = copy(short, "LeatherCap")
    for v in hat.data.vertices:
        v.co.x *= 1.06
        v.co.y *= 1.06
        v.co.z += .014
    hat.data.materials.clear()
    hat.data.materials.append(c["leather"])
    # Rigid geometry is authored against the same named rest bone, then detached
    # from Skin and re-expressed in that bone's local space by the Web renderer.
    c["bind"](hat, rigid="head")
    unit("cap", "Leather cap", "rigid", "head", 30, [hat], [part(hat, ["hair"], False)], attachment={"bindBone": "head", "sockets": [{"id": "head", "bone": "head", "position": [0, 0, 0], "rotation": [0, 0, 0, 1]}]})

    male_id, female_id = "serrian.appearance.body", "serrian.appearance.body-female"
    female_coordinates = c["female_body_coordinates"]
    assert female_coordinates is not None
    def fitted(source):
        obj = copy(source, source.name + "FemaleFit")
        # Preserve registered mesh identities across compatible fitted files.
        obj["export_mesh_name"] = source.name
        mapping = obj.data.attributes.get("SerrianBodyVertex")
        if mapping:
            for vertex, index in zip(obj.data.vertices, mapping.data):
                vertex.co += female_coordinates[index.value] - body.data.vertices[index.value].co
        obj.data.update()
        return obj
    female_base = [fitted(obj) for obj in base]
    female_parts = [dict(p) for p in parts]
    # A neutral chest wrap remains with the female base whenever torso layers
    # are removed. It is not anatomy, armor or a canonical equipment item.
    wrap = c["shell"]("BaseChestWrap", lambda p: region(p) == "torso" and 1.29 < center(body, p).z < 1.49, modest, .025)
    wrap = fitted(wrap)
    female_base.append(wrap)
    female_parts.append({"mesh": "BaseChestWrap", "regions": ["torso"], "coversBody": False})
    female_unit = unit("body-female", "Adult female body", "base", "base", 0, female_base, female_parts,
         {"skin": ["Warm skin"], "cloth": [], "hair": ["Chestnut hair"]})
    for u in units:
        u["fitBodies"] = [male_id] if u["key"] == "body" else [female_id] if u["key"] == "body-female" else [male_id, female_id]
        u["bodyFit"] = "serrian.bodyfit.adult-" + ("female" if u["key"] == "body-female" else "male") + ".v1" if u["kind"] == "base" else None
        batches = [(u["objects"], u["fitBodies"], "")]
        if u["key"] in ["linen", "trousers", "cuirass"]:
            batches = [(u["objects"], [male_id], ""), ([fitted(obj) for obj in u["objects"]], [female_id], "-female")]
        for objects, fitted_bodies, suffix in batches:
          for quality in ["standard", "low"]:
            # Export names must agree with the common authored region metadata.
            renamed = []
            for obj in objects:
                wanted_name = obj.get("export_mesh_name")
                if wanted_name:
                    previous = bpy.data.objects.get(wanted_name)
                    if previous and previous != obj:
                        previous.name = wanted_name + "UnselectedSource"
                        renamed.append((previous, wanted_name))
                    old_name = obj.name
                    obj.name = wanted_name
                    renamed.append((obj, old_name))
            mods = []
            if quality == "low":
                for obj in objects:
                    if len(obj.data.polygons) > 400 and obj.name not in ["BootL", "BootR"] and not obj.name.startswith("BaseEye"):
                        mod = obj.modifiers.new("Reduced modular geometry", "DECIMATE")
                        mod.ratio = .60
                        c["activate"](obj)
                        bpy.ops.object.modifier_move_up(modifier=mod.name)
                        mods.append((obj, mod))
            c["activate"](rig)
            for obj in objects:
                obj.select_set(True)
            path = out / ("appearance-" + u["key"] + suffix + "-r1-" + quality + ".glb")
            bpy.ops.export_scene.gltf(filepath=str(path), **c["settings"])
            c["canonical_triangles"](path)
            data = path.read_bytes()
            u["outputs"].append({"quality": quality, "bodies": fitted_bodies, "file": path.name, "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()})
            for obj, mod in mods:
                obj.modifiers.remove(mod)
            for obj, old_name in reversed(renamed): obj.name = old_name
    report = {"blender": bpy.app.version_string, "mpfb": "2.0.18", "sourceCommit": "d0a32e57a7f915cb2f2b95410e2117648c7bbb7e", "sourceRecipe": "scripts/prepare-character.py", "recipe": "scripts/prepare-appearance.py", "rigProfile": "serrian.humanoid.mh-game.v1", "baseAnatomy": "adult male and female core-shape studies; shared head/hands/feet and exact rig; fitted trunk/upper limbs; no canonical race/body definition", "units": [{k: v for k, v in u.items() if k != "objects"} for u in units]}
    (build / "preparation-report.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    bpy.ops.wm.save_as_mainfile(filepath=str(build / "modular-source.blend"))
    print("SERRIAN_APPEARANCE_PREPARATION_OK", json.dumps([{"id": u["assetId"], "outputs": u["outputs"]} for u in units]))
