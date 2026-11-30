extends "res://scripts/character-preview.gd"

var _appearance_catalog: Dictionary = {}
var _catalog_text := ""
var _validation_catalog := ""
var _selection: Dictionary = {}
var _pending: Dictionary = {}
var _request_sequence := -1
var _accepted_sequence := -1
var _appearance_busy := false
var _pending_quality := ""
var _pending_quality_swap := false
var _part_templates: Dictionary = {}
var _part_cache_bytes := 0
var _active_hashes: Array = []
var _staging_hashes: Array = []
var _part_downloads := 0
var _part_imports := 0
var _wardrobe: Node3D
var _body_meshes: Dictionary = {}
var _component_creations := 0
var _component_disposals := 0
var _last_swap_ms := 0
var _visible_base: Array = []
var _visible_components: Array = []
var _socket_nodes: Array = []
var _rendered_meshes := 0
var _rendered_triangles := 0
var _active_resources := 1
var _material_hash := ""
var _body_group: Node3D
var _body_creations := 0
var _body_disposals := 0
var _anchor_group: Node3D
var _anchor_nodes: Array = []

func _fitted_variant(resource: Dictionary, quality: String, body_id: String) -> Dictionary:
	for variant: Dictionary in resource["variants"]:
		if variant["quality"] == quality and variant["bodies"].has(body_id): return variant
	return {}

func _resource(catalog: Dictionary, id: String) -> Dictionary:
	for resource: Dictionary in catalog["resources"]:
		if resource["assetId"] == id:
			return resource
	return {}

func _descriptor(catalog: Dictionary, resource: Dictionary) -> Dictionary:
	var result := resource.duplicate(true)
	for key in ["rig", "animations", "orientation", "groundContact", "inverseBinds"]:
		result[key] = catalog[key]
	return result

func _character_registration(asset: Dictionary, variant: Dictionary) -> String:
	return JSON.stringify([super._character_registration(asset, variant), asset["parts"], asset["inverseBinds"], asset["bodyFit"], asset["fitBodies"]])

func _load_appearance_catalog() -> Dictionary:
	var response := await _http_get("/api/appearance/catalog", 262144)
	if response.is_empty(): return {}
	var valid := str(_bridge.validate_appearance_catalog((response["body"] as PackedByteArray).get_string_from_utf8()))
	if valid.is_empty(): return {}
	return {"catalog": JSON.parse_string(valid), "text": valid}

func _validate_character_document(json: String, length: int, asset: Dictionary, variant: Dictionary, _registration_text: String) -> bool:
	return bool(_bridge.validate_appearance_document(json, length, _validation_catalog, str(asset["assetId"]), JSON.stringify(variant)))

func _verify_mesh_names(model: Node, resource: Dictionary) -> bool:
	var names: Array = []
	for mesh: MeshInstance3D in model.find_children("*", "MeshInstance3D", true, false): names.append(str(mesh.name))
	if names.size() != resource["parts"].size(): return false
	for part: Dictionary in resource["parts"]:
		if not names.has(part["mesh"]): return false
	return true

func _part_registration(catalog: Dictionary, resource: Dictionary) -> String:
	return JSON.stringify([resource, catalog["rig"], catalog["animations"], catalog["inverseBinds"], catalog["orientation"], catalog["groundContact"]])

func _prepare_part(catalog: Dictionary, text: String, resource: Dictionary, quality: String, body_id: String) -> PackedScene:
	var variant := _fitted_variant(resource, quality, body_id)
	var token: String = variant["sha256"]
	var registration := _part_registration(catalog, resource)
	_staging_hashes.append(token)
	if _part_templates.has(token):
		var cached: Dictionary = _part_templates[token]
		if cached["registration"] != registration: return null
		cached["used"] = Time.get_ticks_msec()
		return cached["scene"]
	var response := await _http_get("/api/appearance/models/" + str(variant["file"]), 8388608, false)
	if response.is_empty(): return null
	_part_downloads += 1
	var bytes: PackedByteArray = response["body"]
	if bytes.size() != int(variant["bytes"]) or bytes.size() < 32 or _hash(bytes) != token: return null
	if bytes.decode_u32(0) != 0x46546c67 or bytes.decode_u32(4) != 2 or bytes.decode_u32(8) != bytes.size(): return null
	var length := int(bytes.decode_u32(12))
	if length % 4 != 0 or length > 1048576 or length + 28 > bytes.size() or bytes.decode_u32(16) != 0x4e4f534a: return null
	var at := 20 + length
	var binary_length := int(bytes.decode_u32(at))
	if at + 8 + binary_length != bytes.size() or bytes.decode_u32(at + 4) != 0x004e4942: return null
	if not bool(_bridge.validate_appearance_document(bytes.slice(20, at).get_string_from_utf8(), binary_length, text, str(resource["assetId"]), JSON.stringify(variant))): return null
	var document := GLTFDocument.new()
	var state := GLTFState.new()
	if document.append_from_buffer(bytes, "", state, GLTFDocument.IMPORT_FLAG_USE_NAMED_SKIN_BINDS) != OK: return null
	var candidate := document.generate_scene(state)
	if candidate == null: return null
	if not _validate_native(candidate, _descriptor(catalog, resource), variant) or not _verify_mesh_names(candidate, resource):
		candidate.free()
		return null
	var packed := PackedScene.new()
	if packed.pack(candidate) != OK:
		candidate.free()
		return null
	candidate.free()
	while _part_templates.size() >= 24 or _part_cache_bytes + bytes.size() > 33554432:
		var oldest := ""
		var used := 9223372036854775807
		for key: String in _part_templates:
			if not _active_hashes.has(key) and not _staging_hashes.has(key) and int(_part_templates[key]["used"]) < used:
				oldest = key
				used = int(_part_templates[key]["used"])
		if oldest.is_empty(): return null
		_part_cache_bytes -= int(_part_templates[oldest]["bytes"])
		_part_templates.erase(oldest)
	_part_templates[token] = {"scene": packed, "registration": registration, "used": Time.get_ticks_msec(), "bytes": bytes.size()}
	_part_cache_bytes += bytes.size()
	_part_imports += 1
	return packed

func _prepare_components(catalog: Dictionary, text: String, wanted: Dictionary, quality: String) -> Dictionary:
	var valid := str(_bridge.appearance_plan(text, JSON.stringify(wanted)))
	if valid.is_empty(): return {}
	var plan: Dictionary = JSON.parse_string(valid)
	var scenes: Dictionary = {}
	_staging_hashes.clear()
	for component: Dictionary in plan["components"]:
		if component["visibleMeshes"].is_empty(): continue
		var resource := _resource(catalog, component["assetId"])
		var scene := await _prepare_part(catalog, text, resource, quality, wanted["body"])
		if scene == null: return {}
		scenes[resource["assetId"]] = scene
	return {"plan": plan, "scenes": scenes, "hashes": _staging_hashes.duplicate()}

func _tint(mesh: MeshInstance3D, resource: Dictionary, catalog: Dictionary, selection: Dictionary) -> void:
	for surface in range(mesh.mesh.get_surface_count()):
		var original := mesh.mesh.surface_get_material(surface)
		mesh.set_surface_override_material(surface, null)
		if original == null: continue
		var role := ""
		for candidate: String in resource["tintMaterials"]:
			if resource["tintMaterials"][candidate].has(original.resource_name): role = candidate
		if role.is_empty(): continue
		var selected: String = selection["hairColor" if role == "hair" else role]
		for palette: Dictionary in catalog["palettes"][role]:
			if palette["id"] == selected:
				var material := original.duplicate() as BaseMaterial3D
				if material != null:
					var color: Array = palette["color"]
					material.albedo_color = Color(float(color[0]), float(color[1]), float(color[2]), 1)
					mesh.set_surface_override_material(surface, material)

func _build_components(skeleton: Skeleton3D, prepared: Dictionary, catalog: Dictionary) -> Dictionary:
	var group := Node3D.new()
	group.name = "AppearanceComponents"
	group.visible = false
	group.add_to_group("modular_components")
	skeleton.add_child(group)
	var sockets: Array = []
	var names: Array = []
	var plan: Dictionary = prepared["plan"]
	for component: Dictionary in plan["components"]:
		if component["visibleMeshes"].is_empty(): continue
		var resource := _resource(catalog, component["assetId"])
		var model: Node = (prepared["scenes"][resource["assetId"]] as PackedScene).instantiate()
		if not _verify_mesh_names(model, resource):
			model.free()
			group.free()
			return {}
		var parent: Node3D = group
		var bind := Transform3D.IDENTITY
		if resource["kind"] == "rigid":
			var socket: Dictionary = component["socket"]
			var attachment := BoneAttachment3D.new()
			attachment.name = "Socket_" + str(resource["slot"])
			group.add_child(attachment)
			attachment.use_external_skeleton = true
			attachment.external_skeleton = NodePath("../..")
			attachment.bone_name = socket["bone"]
			var offset := Node3D.new()
			attachment.add_child(offset)
			var p: Array = socket["position"]
			var q: Array = socket["rotation"]
			offset.position = Vector3(float(p[0]), float(p[1]), float(p[2]))
			offset.quaternion = Quaternion(float(q[0]), float(q[1]), float(q[2]), float(q[3]))
			parent = offset
			bind = skeleton.get_bone_global_rest(skeleton.find_bone(resource["attachment"]["bindBone"])).affine_inverse()
			sockets.append({"resource": resource["assetId"], "bone": socket["bone"], "node": offset})
		for source: MeshInstance3D in model.find_children("*", "MeshInstance3D", true, false):
			if not component["visibleMeshes"].has(str(source.name)): continue
			var mesh := MeshInstance3D.new()
			mesh.name = source.name
			mesh.mesh = source.mesh
			mesh.transform = bind * source.transform
			parent.add_child(mesh)
			if resource["kind"] == "skinned":
				mesh.skin = source.skin
				mesh.skeleton = NodePath("../..")
			_tint(mesh, resource, catalog, plan["selection"])
			names.append(str(mesh.name))
		model.free()
	return {"group": group, "sockets": sockets, "names": names}

func _build_body(skeleton: Skeleton3D, source_model: Node3D, base: Dictionary) -> Dictionary:
	if not _verify_mesh_names(source_model, base): return {}
	var sources := source_model.find_children("*", "MeshInstance3D", true, false)
	var group := Node3D.new()
	group.name = "AppearanceBaseBody"
	group.add_to_group("modular_body")
	group.visible = false
	skeleton.add_child(group)
	var meshes: Dictionary = {}
	for source: MeshInstance3D in sources:
		var mesh := MeshInstance3D.new()
		mesh.name = source.name
		mesh.mesh = source.mesh
		mesh.skin = source.skin
		mesh.transform = source.transform
		group.add_child(mesh)
		mesh.skeleton = NodePath("../..")
		meshes[str(mesh.name)] = mesh
	return {"group": group, "meshes": meshes, "sources": sources}

func _replace_anchors(catalog: Dictionary) -> void:
	if _anchor_group != null:
		_anchor_group.get_parent().remove_child(_anchor_group)
		_anchor_group.queue_free()
	_anchor_group = Node3D.new()
	_anchor_group.name = "AppearanceAnchors"
	_skeleton.add_child(_anchor_group)
	_anchor_nodes.clear()
	for standard: Dictionary in catalog["attachmentStandards"]:
		var attachment := BoneAttachment3D.new()
		attachment.name = "Anchor_" + str(standard["id"]).replace("-", "_")
		_anchor_group.add_child(attachment)
		attachment.use_external_skeleton = true
		attachment.external_skeleton = NodePath("../..")
		attachment.bone_name = standard["bone"]
		var offset := Node3D.new()
		attachment.add_child(offset)
		var p: Array = standard["position"]
		var q: Array = standard["rotation"]
		offset.position = Vector3(p[0], p[1], p[2])
		offset.quaternion = Quaternion(q[0], q[1], q[2], q[3])
		_anchor_nodes.append({"id": standard["id"], "bone": standard["bone"], "node": offset})

func _commit_components(built: Dictionary, prepared: Dictionary, catalog: Dictionary, text: String, base: Dictionary, sequence: int) -> void:
	if _wardrobe != null:
		_wardrobe.get_parent().remove_child(_wardrobe)
		_wardrobe.queue_free()
		_component_disposals += 1
	_wardrobe = built["group"]
	_wardrobe.visible = true
	_socket_nodes = built["sockets"]
	_visible_components.clear()
	for mesh: MeshInstance3D in _wardrobe.find_children("*", "MeshInstance3D", true, false):
		if mesh.visible: _visible_components.append(str(mesh.name))
	var wanted_base: Array = prepared["plan"]["baseVisible"]
	_visible_base.clear()
	_selection = prepared["plan"]["selection"]
	_appearance_catalog = catalog
	_catalog_text = text
	_active_hashes = prepared["hashes"]
	_staging_hashes.clear()
	_accepted_sequence = sequence
	for part: Dictionary in base["parts"]:
		var mesh: MeshInstance3D = _body_meshes[part["mesh"]]
		mesh.visible = wanted_base.has(part["mesh"])
		if mesh.visible: _visible_base.append(str(mesh.name))
		_tint(mesh, base, catalog, _selection)
	_component_creations += 1
	_active_resources = prepared["scenes"].size() + 1
	_rendered_meshes = 0
	_rendered_triangles = 0
	var materials: Array = []
	for mesh: MeshInstance3D in _visual.find_children("*", "MeshInstance3D", true, false):
		if not mesh.visible: continue
		_rendered_meshes += 1
		for surface in range(mesh.mesh.get_surface_count()):
			var arrays := mesh.mesh.surface_get_arrays(surface)
			var indices: PackedInt32Array = arrays[Mesh.ARRAY_INDEX]
			_rendered_triangles += indices.size() / 3
			var material := mesh.get_surface_override_material(surface)
			if material == null: material = mesh.mesh.surface_get_material(surface)
			if material is BaseMaterial3D:
				materials.append([str(mesh.name), surface, material.resource_name, (material as BaseMaterial3D).albedo_color.to_html()])
	_material_hash = _hash(JSON.stringify(materials).to_utf8_buffer())
	_status("appearance", "ok", "Appearance verified · visual layers and sockets · no inventory or mechanics")

func _appearance_failure() -> void:
	_staging_hashes.clear()
	_status("appearance", "error", "Appearance could not be validated. The previous complete appearance is retained. Reload appearance or choose another look to retry.")
	if not _character_ready: _character_error()
	else:
		_status("character", "ok", "Traveler verified · idle, walk and run · local presentation only")
		_resume_pending.call_deferred()

func _prepare_transaction(catalog: Dictionary, text: String, wanted: Dictionary, quality: String, sequence: int, swap_environment: bool, check_sequence: bool) -> Dictionary:
	var prepared := await _prepare_components(catalog, text, wanted, quality)
	if check_sequence and sequence != _request_sequence: return {"stale": true}
	if prepared.is_empty(): return {}
	var base := _resource(catalog, wanted["body"])
	var variant := _fitted_variant(base, quality, wanted["body"])
	_validation_catalog = text
	var body := await _prepare_registered_character(_descriptor(catalog, base), variant, "/api/appearance/models/")
	if check_sequence and sequence != _request_sequence: return {"stale": true}
	if body.is_empty(): return {}
	var initial := not _character_ready
	var replace_body: bool = initial or variant["sha256"] != _character_variant["sha256"] or wanted["body"] != _selection["body"]
	var model: Node3D = (body["scene"] as PackedScene).instantiate() if replace_body else null
	var skeleton: Skeleton3D = model.find_children("*", "Skeleton3D", true, false)[0] if initial else _skeleton
	var body_built: Dictionary = {}
	if replace_body:
		body_built = _build_body(skeleton, model, base)
		if body_built.is_empty():
			model.free()
			return {}
		if not initial: model.free()
	else:
		for part: Dictionary in base["parts"]:
			if not _body_meshes.has(part["mesh"]): return {}
	var built := _build_components(skeleton, prepared, catalog)
	if built.is_empty():
		if not body_built.is_empty(): (body_built["group"] as Node3D).free()
		if initial: model.free()
		return {}
	if swap_environment:
		while _busy: await get_tree().process_frame
		var before := _commit_generation
		await _refresh(_target, quality, true)
		if _commit_generation == before:
			(built["group"] as Node3D).free()
			if not body_built.is_empty(): (body_built["group"] as Node3D).free()
			if initial: model.free()
			return {}
	if initial:
		# The original imported base meshes are replaced by a named Skin group.
		# Keep this one rig/player for all later compatible body/quality changes.
		for source: MeshInstance3D in body_built["sources"]:
			source.get_parent().remove_child(source)
			source.free()
		_visual = model
		_visual.name = "CharacterModel"
		_visual.add_to_group("preview_character")
		_visual.position.y = float(catalog["groundContact"]["offsetMetres"])
		_actor.add_child(_visual)
		_skeleton = skeleton
		_animator.bind(_visual.find_children("*", "AnimationPlayer", true, false)[0], catalog["animations"], 0, _motion.gait)
		_creations += 1
	if replace_body:
		if _body_group != null:
			_body_group.get_parent().remove_child(_body_group)
			_body_group.queue_free()
			_body_disposals += 1
		_body_group = body_built["group"]
		_body_group.visible = true
		_body_meshes = body_built["meshes"]
		_body_creations += 1
	_character_asset = _descriptor(catalog, base)
	_character_variant = variant
	_replace_anchors(catalog)
	_commit_components(built, prepared, catalog, text, base, sequence)
	return {"ok": true}

func _reload_character(quality: String, swap_environment: bool = false) -> void:
	if _character_busy or _appearance_busy:
		_pending_quality = quality
		_pending_quality_swap = swap_environment
		return
	_character_busy = true
	_status("character", "loading", "Loading the compatible body and modular appearance…")
	_status("appearance", "loading", "Preparing and validating visual layers…")
	var started := Time.get_ticks_msec()
	var loaded := await _load_appearance_catalog()
	if loaded.is_empty():
		_character_busy = false
		_appearance_failure()
		return
	var catalog: Dictionary = loaded["catalog"]
	var text: String = loaded["text"]
	var wanted: Dictionary = catalog["defaults"] if _selection.is_empty() else _selection
	var result := await _prepare_transaction(catalog, text, wanted, quality, _accepted_sequence, swap_environment, false)
	_character_busy = false
	if result.is_empty():
		_appearance_failure()
		return
	_initialization_ms = Time.get_ticks_msec() - started
	_last_swap_ms = _initialization_ms
	_character_ready = true
	_status("character", "ok", "Traveler verified · idle, walk and run · local presentation only")
	_try_ready()
	_emit_metrics()
	_resume_pending()


func _resume_pending() -> void:
	if not _pending_quality.is_empty():
		var quality := _pending_quality
		var swap := _pending_quality_swap
		_pending_quality = ""
		_reload_character(quality, swap)
	elif not _pending.is_empty(): _apply_pending()

func _apply_pending() -> void:
	if _appearance_busy or _character_busy or not _character_ready: return
	_appearance_busy = true
	while not _pending.is_empty():
		var request := _pending.duplicate(true)
		_pending.clear()
		var sequence := int(request["sequence"])
		var started := Time.get_ticks_msec()
		_status("appearance", "loading", "Preparing and validating visual layers…")
		var result := await _prepare_transaction(_appearance_catalog, _catalog_text, request["selection"], _quality, sequence, false, true)
		if result.get("stale", false): continue
		if result.is_empty():
			_appearance_failure()
			continue
		_last_swap_ms = Time.get_ticks_msec() - started
		_emit_metrics()
	_appearance_busy = false
	_resume_pending()

func _on_host_message(args: Array) -> void:
	if args.size() == 1 and args[0] is String:
		var message: Dictionary = JSON.parse_string(args[0])
		if message.get("type") == "host.appearance" and _initialized:
			if int(message["sequence"]) <= _request_sequence: return
			_request_sequence = int(message["sequence"])
			_pending = {"selection": message["selection"], "sequence": message["sequence"]}
			_apply_pending()
			return
	super._on_host_message(args)

func _emit_metrics() -> void:
	super._emit_metrics()
	if not _character_ready or _wardrobe == null: return
	var sockets: Array = []
	var groups := 0
	var bodies := 0
	for child in _skeleton.get_children():
		if child.is_in_group("modular_components") and (child as Node3D).visible: groups += 1
		if child.is_in_group("modular_body") and (child as Node3D).visible: bodies += 1
	var anchors: Array = []
	for item: Dictionary in _anchor_nodes:
		var p: Vector3 = (item["node"] as Node3D).global_position
		anchors.append({"id": item["id"], "bone": item["bone"], "position": [p.x, p.y, p.z]})
	for item: Dictionary in _socket_nodes:
		var p: Vector3 = (item["node"] as Node3D).global_position
		sockets.append({"resource": item["resource"], "bone": item["bone"], "position": [p.x, p.y, p.z]})
	_send({"type": "client.appearance-metrics", "metrics": {
		"drawCalls": int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)),
		"presentationVersion": "0.0.2", "authority": "local-presentation-only", "catalogRevision": int(_appearance_catalog["revision"]), "selection": _selection, "sequence": _accepted_sequence,
		"skeletonInstance": str(_skeleton.get_instance_id()), "playerInstance": str(_animator.player.get_instance_id()), "bodyCreations": _body_creations, "bodyDisposals": _body_disposals, "bodyGroups": bodies, "anchors": anchors,
		"activeResources": _active_resources, "liveSkeletons": _visual.find_children("*", "Skeleton3D", true, false).size(), "livePlayers": _visual.find_children("*", "AnimationPlayer", true, false).size(), "componentGroups": groups, "materialHash": _material_hash,
		"renderedMeshes": _rendered_meshes, "triangles": _rendered_triangles, "componentCreations": _component_creations, "componentDisposals": _component_disposals, "templateEntries": _part_templates.size(), "templateSourceBytes": _part_cache_bytes,
		"downloads": _part_downloads, "imports": _part_imports, "lastSwapMs": _last_swap_ms, "visibleBase": _visible_base, "visibleComponents": _visible_components, "sockets": sockets
	}})

func _exit_tree() -> void:
	super._exit_tree()
	_part_templates.clear()
