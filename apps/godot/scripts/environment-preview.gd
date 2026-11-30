extends "res://scripts/hybrid-preview.gd"

# Presentation-only data loader. No gameplay, AI, collision or database authority.
const CACHE_LIMIT := 100663296
const CACHE_COUNT := 32
var _catalog: Dictionary = {}
var _world: Dictionary = {}
var _loaded: Dictionary = {}
var _chunk_cache: Dictionary = {}
var _textures: Dictionary = {}
var _render_assets: Dictionary = {}
var _active_pins: Dictionary = {}
var _staging_pins: Dictionary = {}
var _quality := "standard"
var _target := Vector2(0, 3)
var _cache_bytes := 0
var _cache_hits := 0
var _downloads := 0
var _download_bytes := 0
var _decodes := 0
var _chunk_requests := 0
var _chunk_hits := 0
var _added := 0
var _removed := 0
var _peak_chunks := 0
var _missing := 0
var _last_load_ms := 0
var _dragging := false
var _commit_generation := 0
var _image_wait_ms := 0
var _image_decode_ms := 0
var _texture_reservations := 0
var _texture_reservation_count := 0
var _texture_jobs_peak := 0
var _texture_inflight: Dictionary = {}
var _profile_cache: Dictionary = {}

func _profile_for(quality: String) -> Dictionary:
	if not _profile_cache.has(quality):
		_profile_cache[quality] = JSON.parse_string(str(_bridge.get_quality_profile(quality))) if _bridge!=null else {"imageParallelism":4,"textureCacheBytes":33554432 if quality=="low" else CACHE_LIMIT,"textureCacheEntries":24 if quality=="low" else CACHE_COUNT,"animationHz":30 if quality=="low" else 60}
	return _profile_cache[quality]
var _load_phases := {"metadataMs": 0, "chunkMs": 0, "imageWaitMs": 0, "validationDecodeUploadMs": 0, "metadataPairParses": 0, "metadataPairHits": 0, "chunkParallelism": 4}
var _terrain_shader: Shader = preload("res://shaders/environment-terrain.gdshader")

func _ready() -> void:
	if OS.has_feature("web"):
		var bridge = JavaScriptBridge.get_interface("SerrianPreview")
		if bridge != null:
			_quality = str(bridge.get_initial_quality())
	super._ready()

func _create_scene() -> void:
	var environment := WorldEnvironment.new()
	var settings := Environment.new()
	settings.background_mode = Environment.BG_COLOR
	settings.background_color = Color("425a53")
	settings.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	settings.ambient_light_color = Color("d5dfd2")
	settings.ambient_light_energy = 0.45
	environment.environment = settings
	add_child(environment)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-55, -30, 0)
	sun.light_color = Color("fff0d1")
	sun.light_energy = 0.75
	sun.shadow_enabled = true
	add_child(sun)
	_camera = Camera3D.new()
	_camera.projection = Camera3D.PROJECTION_ORTHOGONAL
	_camera.size = 16.0
	add_child(_camera)
	_camera.current = true
	_place_camera()

func _place_camera() -> void:
	var point := Vector3(_target.x, 0, _target.y)
	_camera.position = point + Vector3(0, 11.472, 16.383)
	_camera.look_at(point)

func _on_host_message(args: Array) -> void:
	if args.size() != 1 or not args[0] is String:
		return
	var message: Dictionary = JSON.parse_string(args[0])
	if message.get("type") == "host.navigate" and _initialized:
		_refresh(Vector2(float(message["x"]), float(message["z"])), _quality, false)
	elif message.get("type") == "host.command" and _initialized:
		match str(message.get("action", "")):
			"reload-artwork": _refresh(_target, _quality, true)
			"quality-standard": _refresh(_target, "standard", true)
			"quality-low": _refresh(_target, "low", true)
			"home": _refresh(Vector2(float(_world["camera"]["home"]["x"]), float(_world["camera"]["home"]["z"])), _quality, false)
			"tree-r1", "tree-r2": pass
			_: super._on_host_message(args)
	else:
		super._on_host_message(args)

func _load_artwork(_revision: int = 0) -> void:
	await _refresh(_target, _quality, true)

func _hash(bytes: PackedByteArray) -> String:
	var hashing := HashingContext.new()
	hashing.start(HashingContext.HASH_SHA256)
	hashing.update(bytes)
	return hashing.finish().hex_encode()

func _key(x: int, z: int, world: Dictionary) -> String:
	return "%s:%d:%d" % [world["worldId"], x, z]

func _asset_key(reference: Dictionary) -> String:
	return "%s@%d" % [reference["assetId"], int(reference["revision"])]

func _variant(asset: Dictionary, quality: String) -> Dictionary:
	for entry in asset["variants"]:
		if entry["quality"] == quality:
			return entry
	return {}

func _evict_for(bytes: int) -> bool:
	while _textures.size()+_texture_reservation_count >= CACHE_COUNT or _cache_bytes+_texture_reservations + bytes > CACHE_LIMIT:
		var oldest := ""
		var time := 9223372036854775807
		for token: String in _textures:
			if not _active_pins.has(token) and not _staging_pins.has(token) and int(_textures[token]["used"]) < time:
				oldest = token
				time = int(_textures[token]["used"])
		if oldest.is_empty():
			return false
		_cache_bytes -= int(_textures[oldest]["bytes"])
		_textures.erase(oldest)
	return true

func _release_texture_reservation(cost: int) -> void:
	_texture_reservations -= cost
	_texture_reservation_count -= 1

func _uses_provisional_retention() -> bool:
	# Historical reference previews retain their documented hot-swap cache.
	return false

func _trim_quality_cache() -> void:
	if not _uses_provisional_retention(): return
	# A quality swap retains the old validated view until commit. Its transition
	# uses the existing96MiB cap; afterwards Low evicts inactive textures to32MiB.
	var limit := int(_profile_for(_quality)["textureCacheBytes"])
	var count := int(_profile_for(_quality)["textureCacheEntries"])
	while _cache_bytes>limit or _textures.size()>count:
		var oldest := ""
		var used := 9223372036854775807
		for key: String in _textures:
			if not _active_pins.has(key) and int(_textures[key]["used"])<used:
				oldest = key
				used = int(_textures[key]["used"])
		if oldest.is_empty(): break
		_cache_bytes -= int(_textures[oldest]["bytes"])
		_textures.erase(oldest)

func _environment_api() -> String:
	return "/api/environment"

func _validate_environment_catalog(json: String) -> String:
	return str(_bridge.validate_environment_catalog(json))

func _validate_environment_world(json: String, catalog: String) -> String:
	return str(_bridge.validate_environment_world(json,catalog))

func _validate_environment_chunk(json: String, catalog: String, world: String, _file: String) -> String:
	return str(_bridge.validate_environment_chunk(json,catalog,world))

func _texture(asset: Dictionary, quality: String) -> Texture2D:
	var variant := _variant(asset, quality)
	var token: String = variant["sha256"]
	if _texture_inflight.has(token):
		while _texture_inflight.has(token): await get_tree().process_frame
		return await _texture(asset,quality)
	if _textures.has(token):
		var cached: Dictionary = _textures[token]
		var cached_texture: Texture2D = cached["texture"]
		if cached_texture.get_width() != int(variant["image"]["width"]) or cached_texture.get_height() != int(variant["image"]["height"]) or int(cached["sourceBytes"]) != int(variant["image"]["bytes"]) or ((asset["transparency"] == "opaque") == bool(cached["alpha"])):
			return null
		_cache_hits += 1
		_textures[token]["used"] = Time.get_ticks_msec()
		return _textures[token]["texture"]
	var cost := ceili(float(variant["image"]["width"]) * float(variant["image"]["height"]) * 16.0 / 3.0)
	if not _evict_for(cost):
		return null
	_texture_reservations += cost
	_texture_reservation_count += 1
	_texture_inflight[token] = true
	_texture_jobs_peak = maxi(_texture_jobs_peak,_texture_reservation_count)
	var request_started := Time.get_ticks_msec()
	var response := await _http_get(_environment_api()+"/artwork/" + str(variant["file"]), MAX_IMAGE_BYTES, false)
	_release_texture_reservation(cost)
	_texture_inflight.erase(token)
	_image_wait_ms += Time.get_ticks_msec() - request_started
	if response.is_empty():
		return null
	var decode_started := Time.get_ticks_msec()
	var bytes: PackedByteArray = response["body"]
	_downloads += 1
	_download_bytes += bytes.size()
	if bytes.size() != int(variant["image"]["bytes"]) or bytes.size() < 33:
		return null
	for index in range(8):
		if bytes[index] != PNG_MAGIC[index]:
			return null
	if _png_integer(bytes, 16) != int(variant["image"]["width"]) or _png_integer(bytes, 20) != int(variant["image"]["height"]) or _hash(bytes) != token:
		return null
	var image := Image.new()
	if image.load_png_from_buffer(bytes) != OK or image.get_width() != int(variant["image"]["width"]) or image.get_height() != int(variant["image"]["height"]):
		return null
	if (asset["transparency"] == "opaque") != (image.detect_alpha() == Image.ALPHA_NONE):
		return null
	if image.generate_mipmaps() != OK:
		return null
	_decodes += 1
	var texture := ImageTexture.create_from_image(image)
	_textures[token] = {"texture": texture, "bytes": cost, "sourceBytes": bytes.size(), "alpha": image.detect_alpha() != Image.ALPHA_NONE, "used": Time.get_ticks_msec()}
	_cache_bytes += cost
	_image_decode_ms += Time.get_ticks_msec() - decode_started
	return texture

func _texture_job(key: String, asset: Dictionary, quality: String, result: Dictionary) -> void:
	result[key] = await _texture(asset,quality)

func _chunk_job(ref: Dictionary, catalog_json: String, world_json: String, result: Dictionary) -> void:
	result[ref["chunkId"]] = await _chunk(ref, catalog_json, world_json)

func _chunk(ref: Dictionary, catalog_json: String, world_json: String) -> Dictionary:
	var token: String = ref["sha256"]
	var data: Dictionary = {}
	if _loaded.has(ref["chunkId"]) and _loaded[ref["chunkId"]]["sha"] == token:
		_chunk_hits += 1
		data = _loaded[ref["chunkId"]]["data"]
	elif _chunk_cache.has(token):
		_chunk_hits += 1
		data = _chunk_cache[token]["data"]
	else:
		_chunk_requests += 1
		var response := await _http_get(_environment_api()+"/chunks/" + str(ref["file"]), 32768)
		if response.is_empty():
			return {}
		var bytes: PackedByteArray = response["body"]
		if _hash(bytes) != token:
			return {}
		var valid := _validate_environment_chunk(bytes.get_string_from_utf8(), catalog_json, world_json,str(ref["file"]))
		if valid.is_empty():
			return {}
		data = JSON.parse_string(valid)
	if _validate_environment_chunk(JSON.stringify(data), catalog_json, world_json,str(ref["file"])).is_empty():
		return {}
	if _chunk_cache.size() >= 64 and not _chunk_cache.has(token):
		var oldest := ""
		var time := 9223372036854775807
		for key: String in _chunk_cache:
			if int(_chunk_cache[key]["used"]) < time:
				oldest = key
				time = int(_chunk_cache[key]["used"])
		_chunk_cache.erase(oldest)
	_chunk_cache[token] = {"data": data, "used": Time.get_ticks_msec()}
	return data

func _fail_environment(staged: Dictionary, message: String = "An environment resource is missing or invalid. Check the package/scene and retry.") -> void:
	for entry: Dictionary in staged.values():
		(entry["node"] as Node3D).free()
	_staging_pins.clear()
	_busy = false
	_status("artwork", "error", message + (" The previous view is retained." if _scene_ready else ""))
	if not _scene_ready:
		_send({"type": "client.error", "code": "ARTWORK", "message": message})

func _refresh(wanted: Vector2, quality: String, reload: bool) -> void:
	if _busy:
		return
	_busy = true
	var started := Time.get_ticks_msec()
	var prior_wait := _image_wait_ms
	var prior_decode := _image_decode_ms
	var prior_validation: Dictionary = JSON.parse_string(str(_bridge.environment_validation_counts()))
	_status("artwork", "loading", "Loading nearby landscape and validating its artwork…")
	var catalog := _catalog
	var world := _world
	if reload or catalog.is_empty():
		var catalog_response := await _http_get(_environment_api()+"/catalog", 262144)
		if catalog_response.is_empty():
			_fail_environment({})
			return
		var catalog_bytes: PackedByteArray = catalog_response["body"]
		var catalog_valid := _validate_environment_catalog(catalog_bytes.get_string_from_utf8())
		if catalog_valid.is_empty():
			_fail_environment({})
			return
		catalog = JSON.parse_string(catalog_valid)
		var world_response := await _http_get(_environment_api()+"/world", 131072)
		if world_response.is_empty():
			_fail_environment({})
			return
		var world_bytes: PackedByteArray = world_response["body"]
		var world_valid := _validate_environment_world(world_bytes.get_string_from_utf8(), catalog_valid)
		if world_valid.is_empty():
			_fail_environment({})
			return
		world = JSON.parse_string(world_valid)
	var bounds: Dictionary = world["inspectionBounds"]
	if not _scene_ready:
		wanted = Vector2(float(world["camera"]["home"]["x"]), float(world["camera"]["home"]["z"]))
		_camera.size = float(world["camera"]["initialZoom"])
	wanted = Vector2(clampf(wanted.x, float(bounds["minX"]), float(bounds["maxX"])), clampf(wanted.y, float(bounds["minZ"]), float(bounds["maxZ"])))
	var size := int(world["chunkSizeM"])
	var cx := floori(wanted.x / size)
	var cz := floori(wanted.y / size)
	var radius := 3 if size == 8 else (2 if size == 16 else 1)
	var references: Dictionary = {}
	for ref: Dictionary in world["chunks"]:
		references[ref["chunkId"]] = ref
	if not references.has(_key(cx, cz, world)):
		_fail_environment({}, "The selected area has no registered chunk. Restore its registration and reload.")
		return
	var assets: Dictionary = {}
	for asset: Dictionary in catalog["assets"]:
		assets[_asset_key(asset)] = asset
	var metadata_ms := Time.get_ticks_msec() - started
	var chunks_started := Time.get_ticks_msec()
	var data: Dictionary = {}
	var pending: Array[Dictionary] = []
	var missing := 0
	var catalog_json := JSON.stringify(catalog)
	var world_json := JSON.stringify(world)
	for x in range(cx - radius, cx + radius + 1):
		for z in range(cz - radius, cz + radius + 1):
			var key := _key(x, z, world)
			if not references.has(key):
				missing += 1
				continue
			pending.append(references[key])
	# At most four nearby metadata requests coexist. Validation and transactional
	# ownership stay unchanged; no entire-world request or parallel image decode.
	var parallelism := clampi(int(_bridge.get_chunk_parallelism()), 1, 4)
	for start in range(0, pending.size(), parallelism):
		var end := mini(start + parallelism, pending.size())
		for i in range(start, end):
			_chunk_job(pending[i], catalog_json, world_json, data)
		while data.size() < end:
			await get_tree().process_frame
	for chunk: Dictionary in data.values():
		if chunk.is_empty():
			_fail_environment({})
			return
	var chunk_ms := Time.get_ticks_msec() - chunks_started
	_staging_pins.clear()
	var required: Dictionary = {}
	for reference: Dictionary in world["terrain"]["layers"]:
		required[_asset_key(reference)] = assets[_asset_key(reference)]
	for chunk: Dictionary in data.values():
		for instance: Dictionary in chunk["instances"]:
			required[_asset_key(instance["asset"])] = assets[_asset_key(instance["asset"])]
	for asset: Dictionary in required.values():
		_staging_pins[_variant(asset, quality)["sha256"]] = true
	var textures: Dictionary = {}
	var max_dimension := 1
	var texture_keys := required.keys()
	var image_parallelism := clampi(int(_profile_for(quality)["imageParallelism"]),1,4)
	# All jobs in a batch finish before failure/commit. Reservations include every
	# in-flight texture, so parallel downloads cannot evade the cache budget.
	for start in range(0,texture_keys.size(),image_parallelism):
		var end := mini(start+image_parallelism,texture_keys.size())
		_status("artwork","loading","Validating nearby textures · %d / %d"%[start,texture_keys.size()])
		for i in range(start,end):
			var key: String = texture_keys[i]
			_texture_job(key,required[key],quality,textures)
		while textures.size()<end: await get_tree().process_frame
	for texture: Texture2D in textures.values():
		if texture==null:
			_fail_environment({})
			return
		max_dimension = maxi(max_dimension,maxi(texture.get_width(),texture.get_height()))
	var terrain := ShaderMaterial.new()
	terrain.shader = _terrain_shader
	for index in range(4):
		terrain.set_shader_parameter("layer%d" % index, textures[_asset_key(world["terrain"]["layers"][index])])
	terrain.set_shader_parameter("tile_metres", float(world["terrain"]["tileMetres"]))
	terrain.set_shader_parameter("path_width", float(world["terrain"]["pathWidthMetres"]))
	terrain.set_shader_parameter("plaza_radius", float(world["terrain"]["plazaRadiusMetres"]))
	terrain.set_shader_parameter("sand_edge", float(world["terrain"]["sandEdgeZ"]))
	var resources: Dictionary = {}
	for key: String in required:
		var asset: Dictionary = required[key]
		if asset["renderingType"] == "terrain":
			continue
		var stamp := _hash((JSON.stringify(asset) + quality).to_utf8_buffer())
		if _render_assets.has(stamp):
			resources[stamp] = _render_assets[stamp]
		else:
			resources[stamp] = _asset_resource(asset, textures[key])
	var staged: Dictionary = {}
	var keep: Dictionary = {}
	for key: String in data:
		var chunk: Dictionary = data[key]
		var parts := str(references[key]["sha256"]) + str(size)
		for instance: Dictionary in chunk["instances"]:
			parts += JSON.stringify(assets[_asset_key(instance["asset"])]) + quality
		var stamp := _hash(parts.to_utf8_buffer())
		if _loaded.has(key) and _loaded[key]["stamp"] == stamp:
			keep[key] = _loaded[key]
		else:
			staged[key] = {"node": _build_chunk(chunk, assets, resources, quality, size), "data": chunk, "stamp": stamp, "sha": references[key]["sha256"]}
	_peak_chunks = maxi(_peak_chunks, _loaded.size() + staged.size())
	# Only commit after every candidate JSON/texture is validated. Retain unchanged nodes.
	for key: String in _loaded:
		if not keep.has(key):
			var old: Node3D = _loaded[key]["node"]
			remove_child(old)
			old.queue_free()
			_removed += 1
	for key: String in staged:
		add_child(staged[key]["node"])
		keep[key] = staged[key]
		_added += 1
	for entry: Dictionary in keep.values():
		(entry["node"].get_child(0) as MeshInstance3D).material_override = terrain
	_loaded = keep
	_render_assets = resources
	_active_pins = _staging_pins.duplicate()
	_staging_pins.clear()
	_catalog = catalog
	_world = world
	_quality = quality
	_trim_quality_cache()
	_target = wanted
	_texture_dimension = max_dimension
	_missing = missing
	_place_camera()
	_last_load_ms = Time.get_ticks_msec() - started
	var validation: Dictionary = JSON.parse_string(str(_bridge.environment_validation_counts()))
	_load_phases = {"metadataMs": metadata_ms, "chunkMs": chunk_ms, "imageWaitMs": _image_wait_ms - prior_wait, "validationDecodeUploadMs": _image_decode_ms - prior_decode, "metadataPairParses": int(validation["parses"]) - int(prior_validation["parses"]), "metadataPairHits": int(validation["hits"]) - int(prior_validation["hits"]), "chunkParallelism": parallelism}
	_commit_generation += 1
	_busy = false
	_status("artwork", "ok", "Environment verified · %d nearby chunks · %s artwork%s" % [_loaded.size(), quality, " · %d unavailable neighbors" % missing if missing > 0 else ""])
	if not _scene_ready:
		_scene_ready = true
		await RenderingServer.frame_post_draw
		_send({"type": "client.ready"})
	_emit_metrics()

func _asset_resource(asset: Dictionary, texture: Texture2D) -> Dictionary:
	var mesh: Mesh
	if asset["renderingType"] == "overlay":
		var plane := PlaneMesh.new()
		plane.size = Vector2(float(asset["physical"]["width"]), float(asset["physical"]["depth"]))
		mesh = plane
	else:
		var quad := QuadMesh.new()
		quad.size = Vector2(float(asset["physical"]["width"]), float(asset["physical"]["height"]))
		mesh = quad
	var material := StandardMaterial3D.new()
	material.albedo_texture = texture
	material.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	material.cull_mode = BaseMaterial3D.CULL_DISABLED
	material.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	material.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA if asset["transparency"] == "alpha-blend" else BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR
	material.alpha_scissor_threshold = 0.25
	return {"mesh": mesh, "material": material}

func _build_chunk(chunk: Dictionary, assets: Dictionary, resources: Dictionary, quality: String, size: int) -> Node3D:
	var node := Node3D.new()
	node.name = "Chunk_%d_%d" % [chunk["x"], chunk["z"]]
	var surface := MeshInstance3D.new()
	var plane := PlaneMesh.new()
	plane.size = Vector2(size, size)
	surface.mesh = plane
	surface.position = Vector3((float(chunk["x"]) + 0.5) * size, 0, (float(chunk["z"]) + 0.5) * size)
	node.add_child(surface)
	for instance: Dictionary in chunk["instances"]:
		var asset: Dictionary = assets[_asset_key(instance["asset"])]
		var resource: Dictionary = resources[_hash((JSON.stringify(asset) + quality).to_utf8_buffer())]
		var object := MeshInstance3D.new()
		object.mesh = resource["mesh"]
		object.material_override = resource["material"]
		object.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		var width := float(asset["physical"]["width"])
		var height := float(asset["physical"]["height"])
		var depth := float(asset["physical"]["depth"])
		var anchor := Vector3(width * (0.5 - float(asset["anchor"]["u"])), height * (float(asset["anchor"]["v"]) - 0.5), 0)
		if asset["renderingType"] == "overlay":
			anchor = Vector3(width * (0.5 - float(asset["anchor"]["u"])), 0, depth * (0.5 - float(asset["anchor"]["v"])))
		else:
			# Fixed camera-facing planes preserve baked illustration proportions.
			object.rotation_degrees.x = -35
		object.scale = Vector3.ONE * float(instance["scale"])
		var offset := Vector3(float(asset["visualOffset"]["x"]), float(asset["visualOffset"]["y"]), float(asset["visualOffset"]["z"]))
		object.position = Vector3(float(instance["position"]["x"]), float(instance["position"]["y"]), float(instance["position"]["z"])) + object.basis * anchor + offset * object.scale.x
		object.set_meta("instanceId", instance["instanceId"])
		object.set_meta("anchorPoint", -anchor)
		node.add_child(object)
	for geometry: Dictionary in chunk["geometry"]:
		var object := MeshInstance3D.new()
		var box := BoxMesh.new()
		box.size = Vector3(float(geometry["size"]["x"]), float(geometry["size"]["y"]), float(geometry["size"]["z"]))
		object.mesh = box
		object.position = Vector3(float(geometry["position"]["x"]), float(geometry["position"]["y"]), float(geometry["position"]["z"]))
		var material := StandardMaterial3D.new()
		material.albedo_color = Color(str(geometry["color"]))
		object.material_override = material
		object.set_meta("instanceId", geometry["instanceId"])
		node.add_child(object)
	return node

func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_MIDDLE:
		_dragging = event.pressed
	elif event is InputEventMouseMotion and _dragging:
		var scale_factor := _camera.size / maxf(1, get_viewport().get_visible_rect().size.y)
		_refresh(_target - Vector2(event.relative.x, event.relative.y / sin(deg_to_rad(35))) * scale_factor, _quality, false)
	elif event is InputEventKey and event.pressed:
		match event.keycode:
			KEY_W, KEY_UP: _refresh(_target + Vector2(0, -2), _quality, false)
			KEY_S, KEY_DOWN: _refresh(_target + Vector2(0, 2), _quality, false)
			KEY_A, KEY_LEFT: _refresh(_target + Vector2(-2, 0), _quality, false)
			KEY_D, KEY_RIGHT: _refresh(_target + Vector2(2, 0), _quality, false)
			KEY_HOME: _refresh(Vector2(float(_world["camera"]["home"]["x"]), float(_world["camera"]["home"]["z"])), _quality, false)
	super._unhandled_input(event)

func _emit_metrics() -> void:
	if not _scene_ready or _world.is_empty():
		return
	var ordered := _frames.duplicate()
	ordered.sort()
	var records: Array[String] = []
	var instances := 0
	var inspection = null
	for entry: Dictionary in _loaded.values():
		for object in entry["node"].get_children():
			if not object.has_meta("instanceId"):
				continue
			instances += 1
			var mesh: MeshInstance3D = object
			var at: Vector3 = mesh.global_position
			var bounds: Vector3 = mesh.mesh.get_aabb().size
			records.append(JSON.stringify([object.get_meta("instanceId"), at.x, at.y, at.z, bounds.x, bounds.y, bounds.z, mesh.scale.x]))
			if object.get_meta("instanceId") == _world["inspectionInstanceId"]:
				var anchor: Vector3 = mesh.to_global(mesh.get_meta("anchorPoint", Vector3.ZERO))
				inspection = {"instanceId": object.get_meta("instanceId"), "x": anchor.x, "y": anchor.y, "z": anchor.z, "width": bounds.x * mesh.scale.x, "height": bounds.y * mesh.scale.y}
	records.sort()
	var keys := _loaded.keys()
	keys.sort()
	_send({"type": "client.environment-metrics", "metrics": {
		"fps": Engine.get_frames_per_second(), "frameP50Ms": 0.0 if ordered.is_empty() else float(ordered[int((ordered.size() - 1) * .5)]), "frameP95Ms": 0.0 if ordered.is_empty() else float(ordered[int((ordered.size() - 1) * .95)]),
		"staticMemoryBytes": Performance.get_monitor(Performance.MEMORY_STATIC), "textureMemoryBytes": Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED),
		"zoom": _camera.size, "cameraX": _target.x, "cameraZ": _target.y, "chunkSizeM": int(_world["chunkSizeM"]), "worldRevision": int(_world["revision"]),
		"loadedChunks": _loaded.size(), "loadedInstances": instances, "missingChunks": _missing, "addedChunks": _added, "removedChunks": _removed, "peakSceneChunks": _peak_chunks, "chunkRequests": _chunk_requests, "chunkCacheHits": _chunk_hits,
		"cacheEntries": _textures.size(), "cacheBytes": _cache_bytes, "cacheHits": _cache_hits, "downloads": _downloads, "downloadBytes": _download_bytes, "decodes": _decodes,
		"lastLoadMs": _last_load_ms, "loadPhases": _load_phases, "textureMaxDimension": _texture_dimension, "quality": _quality, "placementHash": _hash(JSON.stringify(records).to_utf8_buffer()), "loadedKeys": keys, "inspection": inspection
	}})

func _exit_tree() -> void:
	super._exit_tree()
	_textures.clear()
	_chunk_cache.clear()
	_render_assets.clear()
