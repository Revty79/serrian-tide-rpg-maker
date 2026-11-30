extends "res://scripts/environment-preview.gd"

const Movement = preload("res://scripts/presentation-movement.gd")
const Animator = preload("res://scripts/character-animation.gd")
var _motion = Movement.new()
var _animator = Animator.new()
var _actor: Node3D
var _visual: Node3D
var _skeleton: Skeleton3D
var _character_asset: Dictionary = {}
var _character_variant: Dictionary = {}
var _templates: Dictionary = {}
var _character_busy := false
var _fatal := false
var _announced := false
var _character_ready := false
var _camera_mode := "follow"
var _camera_point := Vector2(1.5, 3.2)
var _run_mode := false
var _external_direction := Vector2.ZERO
var _external_run := false
var _external_deadline := 0
var _last_sequence := -1
var _model_downloads := 0
var _model_imports := 0
var _creations := 0
var _disposals := 0
var _initialization_ms := 0
var _stream_elapsed := 0.0
var _stream_failed_center := ""
var _blocked_noticed := false

func _create_scene() -> void:
	super._create_scene()
	_actor = Node3D.new()
	_actor.name = "LocalPresentationActor"
	_actor.position = _motion.position
	add_child(_actor)
	var shadow := MeshInstance3D.new()
	var plane := PlaneMesh.new()
	plane.size = Vector2(.85, .65)
	shadow.mesh = plane
	shadow.position.y = .018
	shadow.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var material := ShaderMaterial.new()
	material.shader = preload("res://shaders/contact-shadow.gdshader")
	shadow.material_override = material
	_actor.add_child(shadow)

func _place_camera() -> void:
	if not _scene_ready:
		_camera.size = 12.0
	if _camera_mode == "inspect":
		_camera_point = _target
	var point := Vector3(_camera_point.x, .7, _camera_point.y)
	_camera.position = point + Vector3(0, 11.472, 16.383)
	_camera.look_at(point)

func _send(payload: Dictionary) -> void:
	if payload.get("type") == "client.ready":
		_try_ready()
		return
	if payload.get("type") == "client.environment-metrics":
		payload["metrics"]["cameraX"] = _camera_point.x
		payload["metrics"]["cameraZ"] = _camera_point.y
	super._send(payload)

func _try_ready() -> void:
	if _scene_ready and _character_ready and not _announced and not _fatal:
		_announced = true
		await RenderingServer.frame_post_draw
		super._send({"type": "client.ready"})

func _load_artwork(_revision: int = 0) -> void:
	if _character_asset.is_empty() and not _character_busy:
		_reload_character(_quality)
	await super._load_artwork(_revision)
	_try_ready()

func _character_error() -> void:
	_character_busy = false
	_status("character", "error", "Character resource is missing or invalid. Reload to retry; the previous character and position are retained.")
	if not _character_ready:
		_fatal = true
		_send({"type": "client.error", "code": "CHARACTER", "message": "The character could not be validated. Check the registered package and retry."})

func _prepare_character(quality: String) -> Dictionary:
	var response := await _http_get("/api/character/manifest", 65536)
	if response.is_empty():
		return {}
	var raw: PackedByteArray = response["body"]
	var valid := str(_bridge.validate_character_asset(raw.get_string_from_utf8()))
	if valid.is_empty():
		return {}
	var asset: Dictionary = JSON.parse_string(valid)
	var variant: Dictionary = {}
	for item: Dictionary in asset["variants"]:
		if item["quality"] == quality:
			variant = item
	if variant.is_empty():
		return {}
	return await _prepare_registered_character(asset, variant, "/api/character/models/", valid)

func _validate_character_document(json: String, length: int, _asset: Dictionary, variant: Dictionary, registration_text: String) -> bool:
	# Preserve JS-validated rest floats exactly; a native JSON round trip truncates
	# them and cannot satisfy the original strict profile comparison.
	return bool(_bridge.validate_character_document(json, length, registration_text, JSON.stringify(variant)))

func _character_registration(asset: Dictionary, variant: Dictionary) -> String:
	return JSON.stringify([asset["rig"], asset["animations"], asset["physical"], asset["orientation"], asset["groundContact"], asset["materials"], asset["textures"], variant["stats"], variant["bytes"]])

func _prepare_registered_character(asset: Dictionary, variant: Dictionary, endpoint: String, registration_text: String = "") -> Dictionary:
	var token: String = variant["sha256"]
	if _templates.has(token):
		var cached: Dictionary = _templates[token]
		if cached["registration"] != _character_registration(asset, variant):
			return {}
		cached["used"] = Time.get_ticks_msec()
		return {"asset": asset, "variant": variant, "scene": cached["scene"]}
	var model_response := await _http_get(endpoint + str(variant["file"]), 8388608, false)
	if model_response.is_empty():
		return {}
	var bytes: PackedByteArray = model_response["body"]
	_model_downloads += 1
	if bytes.size() != int(variant["bytes"]) or _hash(bytes) != token or bytes.size() < 32 or bytes.decode_u32(0) != 0x46546c67 or bytes.decode_u32(4) != 2 or bytes.decode_u32(8) != bytes.size():
		return {}
	var json_length := int(bytes.decode_u32(12))
	if json_length > 1048576 or json_length % 4 != 0 or json_length + 28 > bytes.size() or bytes.decode_u32(16) != 0x4e4f534a:
		return {}
	var binary_at := 20 + json_length
	var bin_length := int(bytes.decode_u32(binary_at))
	if bytes.decode_u32(binary_at + 4) != 0x004e4942 or binary_at + 8 + bin_length != bytes.size() or not _validate_character_document(bytes.slice(20, binary_at).get_string_from_utf8(), bin_length, asset, variant, registration_text):
		return {}
	var document := GLTFDocument.new()
	var state := GLTFState.new()
	if document.append_from_buffer(bytes, "", state, GLTFDocument.IMPORT_FLAG_USE_NAMED_SKIN_BINDS) != OK:
		return {}
	var candidate := document.generate_scene(state)
	if candidate == null or not _validate_native(candidate, asset, variant):
		if candidate != null:
			candidate.free()
		return {}
	var packed := PackedScene.new()
	if packed.pack(candidate) != OK:
		candidate.free()
		return {}
	candidate.free()
	if _templates.size() >= 2:
		var oldest := ""
		var used := 9223372036854775807
		for key: String in _templates:
			if key != str(_character_variant.get("sha256", "")) and int(_templates[key]["used"]) < used:
				oldest = key
				used = int(_templates[key]["used"])
		if oldest.is_empty():
			return {}
		_templates.erase(oldest)
	_templates[token] = {"scene": packed, "used": Time.get_ticks_msec(), "registration": _character_registration(asset, variant)}
	_model_imports += 1
	return {"asset": asset, "variant": variant, "scene": packed}

func _validate_native(model: Node, asset: Dictionary, variant: Dictionary) -> bool:
	var skeletons := model.find_children("*", "Skeleton3D", true, false)
	var players := model.find_children("*", "AnimationPlayer", true, false)
	if skeletons.size() != 1 or players.size() != 1:
		return false
	var skeleton: Skeleton3D = skeletons[0]
	var player: AnimationPlayer = players[0]
	if skeleton.get_bone_count() != asset["rig"]["bones"].size():
		return false
	for bone: Dictionary in asset["rig"]["bones"]:
		var index := skeleton.find_bone(bone["name"])
		if index < 0:
			return false
		var parent := skeleton.get_bone_parent(index)
		if (parent == -1 and bone["parent"] != null) or (parent >= 0 and skeleton.get_bone_name(parent) != bone["parent"]):
			return false
	for clip: Dictionary in asset["animations"]:
		if not player.has_animation(clip["clip"]) or absf(player.get_animation(clip["clip"]).length - float(clip["durationSeconds"])) > .04:
			return false
	var count := 0
	for mesh: MeshInstance3D in model.find_children("*", "MeshInstance3D", true, false):
		if mesh.skin == null or mesh.mesh == null:
			return false
		count += 1
	return count == int(variant["stats"]["meshes"])

func _reload_character(quality: String, swap_environment: bool = false) -> void:
	if _character_busy:
		return
	_character_busy = true
	_status("character", "loading", "Loading and validating the rigged traveler…")
	var started := Time.get_ticks_msec()
	var prepared := await _prepare_character(quality)
	if prepared.is_empty():
		_character_error()
		return
	if swap_environment:
		while _busy:
			await get_tree().process_frame
		var previous := _commit_generation
		await _refresh(_target, quality, true)
		if _commit_generation == previous:
			_character_error()
			return
	var model: Node3D = (prepared["scene"] as PackedScene).instantiate()
	if not _validate_native(model, prepared["asset"], prepared["variant"]):
		model.free()
		_character_error()
		return
	var phase: float = _animator.phase()
	if _visual != null:
		_actor.remove_child(_visual)
		_visual.queue_free()
		_disposals += 1
	_visual = model
	_visual.name = "CharacterModel"
	_visual.add_to_group("preview_character")
	_visual.position.y = float(prepared["asset"]["groundContact"]["offsetMetres"])
	_actor.add_child(_visual)
	_character_asset = prepared["asset"]
	_character_variant = prepared["variant"]
	_skeleton = _visual.find_children("*", "Skeleton3D", true, false)[0]
	_animator.bind(_visual.find_children("*", "AnimationPlayer", true, false)[0], _character_asset["animations"], phase, _motion.gait)
	_creations += 1
	_initialization_ms = Time.get_ticks_msec() - started
	_character_ready = true
	_character_busy = false
	_status("character", "ok", "Traveler verified · idle, walk and run · local presentation only")
	_try_ready()
	_emit_metrics()

func _release_input() -> void:
	for key in [KEY_W, KEY_A, KEY_S, KEY_D, KEY_UP, KEY_DOWN, KEY_LEFT, KEY_RIGHT, KEY_SHIFT]:
		var release := InputEventKey.new()
		release.keycode = key
		release.physical_keycode = key
		release.pressed = false
		Input.parse_input_event(release)
	_external_direction = Vector2.ZERO
	_external_deadline = 0
	_motion.release()

func _on_host_message(args: Array) -> void:
	if args.size() != 1 or not args[0] is String:
		return
	var message: Dictionary = JSON.parse_string(args[0])
	if message.get("type") == "host.character-intent" and _initialized:
		if int(message["sequence"]) <= _last_sequence:
			return
		_last_sequence = int(message["sequence"])
		_external_direction = Vector2(float(message["direction"]["x"]), float(message["direction"]["z"])).limit_length(1.0)
		_external_run = message["gait"] == "run"
		_external_deadline = Time.get_ticks_msec() + 750
	elif message.get("type") == "host.character-command" and _initialized:
		match str(message["action"]):
			"follow":
				_release_input()
				_camera_mode = "follow"
				_stream_failed_center = ""
			"inspect":
				_release_input()
				_camera_mode = "inspect"
				_target = _camera_point
			"release": _release_input()
			"reload": _reload_character(_quality)
			"walk": _run_mode = false
			"run": _run_mode = true
			"animation-on":
				_animator.enabled = true
				_frames.clear()
			"animation-off":
				_animator.enabled = false
				_frames.clear()
	elif message.get("type") == "host.navigate" and _initialized:
		_release_input()
		_camera_mode = "inspect"
		_refresh(Vector2(float(message["x"]), float(message["z"])), _quality, false)
	elif message.get("type") == "host.command" and _initialized and message.get("action") == "reload-artwork":
		_stream_failed_center = ""
		_refresh(_target, _quality, true)
	elif message.get("type") == "host.command" and _initialized and message.get("action") in ["quality-standard", "quality-low"]:
		_release_input()
		_reload_character("low" if message["action"] == "quality-low" else "standard", true)
	elif message.get("type") == "host.command" and _initialized and message.get("action") == "home":
		_release_input()
		_camera_mode = "follow"
	else:
		super._on_host_message(args)

func _can_enter(point: Vector3) -> bool:
	var key := _key(floori(point.x / int(_world["chunkSizeM"])), floori(point.z / int(_world["chunkSizeM"])), _world)
	return _loaded.has(key)

func _stream_to(ahead: Vector2, key: String) -> void:
	var previous := _commit_generation
	await _refresh(ahead, _quality, false)
	if _commit_generation == previous:
		_stream_failed_center = key

func _physics_process(delta: float) -> void:
	if not _scene_ready or not _character_ready or _fatal:
		return
	var direction := Vector2.ZERO
	var running := _run_mode
	if _camera_mode == "follow" and bool(_bridge.is_canvas_focused()):
		direction.x = float(Input.is_physical_key_pressed(KEY_D) or Input.is_key_pressed(KEY_RIGHT)) - float(Input.is_physical_key_pressed(KEY_A) or Input.is_key_pressed(KEY_LEFT))
		direction.y = float(Input.is_physical_key_pressed(KEY_S) or Input.is_key_pressed(KEY_DOWN)) - float(Input.is_physical_key_pressed(KEY_W) or Input.is_key_pressed(KEY_UP))
		running = running or Input.is_key_pressed(KEY_SHIFT)
	if _external_deadline > Time.get_ticks_msec():
		direction = _external_direction
		running = _external_run
	_motion.step(minf(delta, .05), direction, running, _world["inspectionBounds"], _can_enter)
	_actor.position = _motion.position
	_actor.rotation.y = _motion.yaw
	_animator.step(delta, _motion.gait, _motion.velocity.length())
	if _motion.blocked and not _blocked_noticed:
		_blocked_noticed = true
		_status("character", "error", "Travel paused at unavailable landscape. Reload environment after restoring its data, then continue.")
	elif not _motion.blocked and _blocked_noticed:
		_blocked_noticed = false
		_status("character", "ok", "Traveler verified · idle, walk and run · local presentation only")
	if _camera_mode == "follow":
		var desired := Vector2(_motion.position.x, _motion.position.z - .8)
		if _can_enter(_motion.position):
			_camera_point = _camera_point.lerp(desired, 1.0 - exp(-8.0 * delta))
		_place_camera()
		_stream_elapsed += delta
		if _stream_elapsed > .1 and not _busy:
			_stream_elapsed = 0
			var ahead: Vector2 = Vector2(_motion.position.x, _motion.position.z) + _motion.velocity.normalized() * 8
			var b: Dictionary = _world["inspectionBounds"]
			ahead = Vector2(clampf(ahead.x, float(b["minX"]), float(b["maxX"])), clampf(ahead.y, float(b["minZ"]), float(b["maxZ"])))
			var size := float(_world["chunkSizeM"])
			var key := _key(floori(ahead.x / size), floori(ahead.y / size), _world)
			var registered := false
			for ref: Dictionary in _world["chunks"]:
				if ref["chunkId"] == key:
					registered = true
					break
			if registered and key != _stream_failed_center and (floori(ahead.x / size) != floori(_target.x / size) or floori(ahead.y / size) != floori(_target.y / size)):
				_stream_to(ahead, key)

func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventMouseButton:
		if event.button_index == MOUSE_BUTTON_MIDDLE:
			_dragging = event.pressed
			if _dragging:
				_release_input()
				_camera_mode = "inspect"
				_target = _camera_point
		elif event.pressed and event.button_index == MOUSE_BUTTON_WHEEL_UP:
			_zoom(-.5)
		elif event.pressed and event.button_index == MOUSE_BUTTON_WHEEL_DOWN:
			_zoom(.5)
	elif event is InputEventMouseMotion and _dragging:
		_refresh(_target - Vector2(event.relative.x, event.relative.y / sin(deg_to_rad(35))) * _camera.size / maxf(1, get_viewport().get_visible_rect().size.y), _quality, false)
	elif event is InputEventKey and event.pressed:
		if event.keycode == KEY_HOME:
			_release_input()
			_camera_mode = "follow"
		elif _camera_mode == "inspect":
			match event.keycode:
				KEY_W, KEY_UP: _refresh(_target + Vector2(0, -2), _quality, false)
				KEY_S, KEY_DOWN: _refresh(_target + Vector2(0, 2), _quality, false)
				KEY_A, KEY_LEFT: _refresh(_target + Vector2(-2, 0), _quality, false)
				KEY_D, KEY_RIGHT: _refresh(_target + Vector2(2, 0), _quality, false)

func _emit_metrics() -> void:
	super._emit_metrics()
	if not _character_ready or _skeleton == null:
		return
	var records: Array = []
	for i in range(_skeleton.get_bone_count()):
		var pose := _skeleton.get_bone_global_pose(i)
		var q := pose.basis.get_rotation_quaternion()
		records.append([pose.origin.x, pose.origin.y, pose.origin.z, q.x, q.y, q.z, q.w])
	var left := _skeleton.to_global(_skeleton.get_bone_global_pose(_skeleton.find_bone("foot_l")).origin)
	var right := _skeleton.to_global(_skeleton.get_bone_global_pose(_skeleton.find_bone("foot_r")).origin)
	var live := 0
	for child in _actor.get_children():
		if child.is_in_group("preview_character"):
			live += 1
	var skinned := 0
	for mesh: MeshInstance3D in _visual.find_children("*", "MeshInstance3D", true, false):
		if mesh.skin != null and mesh.is_visible_in_tree():
			skinned += 1
	_send({"type": "client.character-metrics", "metrics": {
		"presentationVersion": "0.0.1", "characterId": "preview-traveler", "authority": "local-presentation-only", "assetId": _character_asset["assetId"], "revision": int(_character_asset["revision"]), "modelHash": _character_variant["sha256"], "quality": _character_variant["quality"],
		"position": [_actor.position.x, _actor.position.y, _actor.position.z], "yaw": _actor.rotation.y, "speedMps": _motion.velocity.length(), "desiredDirection": {"x": _motion.desired.x, "z": _motion.desired.y}, "gait": _motion.gait, "animation": _animator.player.current_animation, "animationTime": _animator.player.current_animation_position, "poseHash": _hash(JSON.stringify(records).to_utf8_buffer()),
		"bones": _skeleton.get_bone_count(), "skinnedMeshes": skinned, "triangles": int(_character_variant["stats"]["triangles"]), "modelBytes": int(_character_variant["bytes"]), "initializationMs": _initialization_ms, "modelDownloads": _model_downloads, "modelImports": _model_imports, "creations": _creations, "disposals": _disposals, "liveCharacters": live, "templateCacheEntries": _templates.size(), "cameraMode": _camera_mode, "followingErrorM": _camera_point.distance_to(Vector2(_actor.position.x, _actor.position.z - .8)), "blocked": _motion.blocked, "animationEnabled": _animator.enabled, "leftAnkleY": left.y, "rightAnkleY": right.y
	}})

func _exit_tree() -> void:
	super._exit_tree()
	_templates.clear()
