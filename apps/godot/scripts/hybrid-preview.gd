extends Node3D

# Presentation-only preview: no characters, rules or campaign state.
const MAX_IMAGE_BYTES := 8388608
const PNG_MAGIC := [137, 80, 78, 71, 13, 10, 26, 10]
var _bridge: JavaScriptObject
var _callback: JavaScriptObject
var _origin := ""
var _initialized := false
var _busy := false
var _scene_ready := false
var _tree_revision := 0
var _low_quality := false
var _texture_dimension := 1
var _camera: Camera3D
var _ground: MeshInstance3D
var _trees: Array[MeshInstance3D] = []
var _socket := WebSocketPeer.new()
var _probe_active := false
var _retry_pending := false
var _probe_sent := false
var _probe_attempts := 0
var _probe_deadline := 0
var _probe_request := ""
var _frames: Array[float] = []
var _metrics_elapsed := 0.0

func _ready() -> void:
	Engine.max_fps = 60
	_create_scene()
	if OS.has_feature("web"):
		_bridge = JavaScriptBridge.get_interface("SerrianPreview")
		if _bridge != null:
			_origin = str(_bridge.get_origin())
			_callback = JavaScriptBridge.create_callback(_on_host_message)
			_bridge.register(_callback)
	else:
		print("Hybrid preview loaded. Use the website for runtime artwork/bridge validation.")

func _create_scene() -> void:
	var environment := WorldEnvironment.new()
	var settings := Environment.new()
	settings.background_mode = Environment.BG_COLOR
	settings.background_color = Color("253a3a")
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
	_camera.size = 12.0
	_camera.position = Vector3(0, 11.472, 16.383)
	add_child(_camera)
	_camera.look_at(Vector3.ZERO)
	_camera.current = true
	_ground = MeshInstance3D.new()
	_ground.name = "IllustratedGround"
	add_child(_ground)
	for index in range(2):
		var tree := MeshInstance3D.new()
		tree.name = "IllustratedTree%d" % index
		tree.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		_trees.append(tree)
		add_child(tree)
	# Original 3D survey marker, plinth and supporting steps.
	_add_box(Vector3(-1.1, 0.15, 0.8), Vector3(1.5, 0.3, 1.5), Color("758779"))
	_add_box(Vector3(-1.1, 0.43, 0.8), Vector3(1.15, 0.28, 1.15), Color("a5b2a2"))
	_add_box(Vector3(-1.1, 1.25, 0.8), Vector3(0.5, 1.4, 0.5), Color("c9c7ae"))
	var orb := MeshInstance3D.new()
	var sphere := SphereMesh.new()
	sphere.radius = 0.34
	sphere.height = 0.68
	orb.mesh = sphere
	orb.position = Vector3(-1.1, 2.16, 0.8)
	var metal := StandardMaterial3D.new()
	metal.albedo_color = Color("caa15f")
	metal.metallic = 0.45
	metal.roughness = 0.35
	orb.material_override = metal
	add_child(orb)
	_add_box(Vector3(2.5, 0.25, 2.5), Vector3(1.4, 0.5, 0.7), Color("697f75"))
	_add_box(Vector3(2.5, 0.12, 3.0), Vector3(1.6, 0.24, 0.5), Color("819487"))
	# Partial overlap behind the right cutout makes depth/transparent areas observable.
	_add_box(Vector3(3.6, 0.5, -2.8), Vector3(1.3, 1.0, 1.0), Color("9a9e88"))

func _add_box(at: Vector3, dimensions: Vector3, color: Color) -> void:
	var instance := MeshInstance3D.new()
	var mesh := BoxMesh.new()
	mesh.size = dimensions
	instance.mesh = mesh
	instance.position = at
	var material := StandardMaterial3D.new()
	material.albedo_color = color
	material.roughness = 0.9
	instance.material_override = material
	add_child(instance)

func _on_host_message(args: Array) -> void:
	if args.size() != 1 or not args[0] is String:
		return
	var message = JSON.parse_string(args[0])
	if not message is Dictionary:
		return
	# Browser adapter validates the shared strict host schema before this callback.
	if message.get("type") == "host.initialize" and not _initialized:
		_initialized = true
		_load_artwork()
		_start_probe()
	elif message.get("type") == "host.command" and _initialized:
		match str(message.get("action", "")):
			"zoom-in": _zoom(-1.0)
			"zoom-out": _zoom(1.0)
			"tree-r1": _load_artwork(1)
			"tree-r2": _load_artwork(2)
			"reload-artwork": _load_artwork()
			"quality-standard":
				_low_quality = false
				_load_artwork(_tree_revision)
			"quality-low":
				_low_quality = true
				_load_artwork(_tree_revision)
			"probe": _start_probe()
			"focus": pass
			"exit":
				_socket.close()
				get_tree().quit()

func _send(payload: Dictionary) -> void:
	if _bridge != null:
		_bridge.send(JSON.stringify(payload))

func _status(scope: String, state: String, message: String) -> void:
	_send({"type": "client.status", "scope": scope, "state": state, "message": message})

func _art_failure() -> void:
	_busy = false
	_status("artwork", "error", "Artwork is missing or failed validation. Check the catalog and retry.")
	if not _scene_ready:
		_send({"type": "client.error", "code": "ARTWORK", "message": "Artwork could not be validated. Check the server and preview assets, then retry."})

func _http_get(path: String, limit: int, revalidate: bool = true) -> Dictionary:
	var http := HTTPRequest.new()
	# Browser fetch already decompresses HTTP; do not decompress its bytes again.
	http.accept_gzip = false
	http.max_redirects = 0
	http.body_size_limit = limit
	# Bound each read, while avoiding a frame/poll for every default64KiB slice.
	# The response body cap, redirect refusal and every downstream hash stay intact.
	http.download_chunk_size = clampi(limit,65536,1048576)
	http.timeout = 12.0
	add_child(http)
	var error := http.request(_origin + path, ["Cache-Control: no-cache"] if revalidate else [])
	if error != OK:
		http.queue_free()
		return {}
	var result: Array = await http.request_completed
	http.queue_free()
	if int(result[0]) != HTTPRequest.RESULT_SUCCESS or int(result[1]) != 200:
		return {}
	return {"body": result[3]}

func _load_artwork(revision: int = 0) -> void:
	if _busy:
		return
	_busy = true
	_status("artwork", "loading", "Loading and validating artwork…")
	var response := await _http_get("/api/preview/catalog", 32768)
	if response.is_empty():
		_art_failure()
		return
	var raw: PackedByteArray = response["body"]
	var validated := str(_bridge.validate_catalog(raw.get_string_from_utf8()))
	if validated.is_empty():
		_art_failure()
		return
	var catalog: Dictionary = JSON.parse_string(validated)
	var wanted := revision if revision > 0 and revision <= 10000 else int(catalog["activeTreeRevision"])
	var ground: Dictionary = {}
	var tree: Dictionary = {}
	for entry in catalog["assets"]:
		if entry["assetId"] == "serrian.preview.ground" and int(entry["revision"]) == 1:
			ground = entry
		if entry["assetId"] == "serrian.preview.tree" and int(entry["revision"]) == wanted:
			tree = entry
	if ground.is_empty() or tree.is_empty():
		_art_failure()
		return
	var ground_image := await _load_image(ground)
	var tree_image := await _load_image(tree)
	if ground_image == null or tree_image == null:
		_art_failure()
		return
	# Atomic visual replacement: failed validation leaves the previous art intact.
	_apply_ground(ground, ground_image)
	_apply_trees(tree, tree_image)
	_tree_revision = wanted
	_texture_dimension = maxi(maxi(ground_image.get_width(), ground_image.get_height()), maxi(tree_image.get_width(), tree_image.get_height()))
	_busy = false
	_status("artwork", "ok", "Artwork verified · tree revision %d · %d px textures" % [wanted, _texture_dimension])
	if not _scene_ready:
		_scene_ready = true
		await RenderingServer.frame_post_draw
		_send({"type": "client.ready"})
	_emit_metrics()

func _png_integer(bytes: PackedByteArray, offset: int) -> int:
	return (int(bytes[offset]) << 24) | (int(bytes[offset + 1]) << 16) | (int(bytes[offset + 2]) << 8) | int(bytes[offset + 3])

func _load_image(asset: Dictionary) -> Image:
	var response := await _http_get("/api/preview/artwork/" + str(asset["file"]), MAX_IMAGE_BYTES)
	if response.is_empty():
		return null
	var bytes: PackedByteArray = response["body"]
	if bytes.size() != int(asset["image"]["bytes"]) or bytes.size() < 33:
		return null
	for index in range(8):
		if int(bytes[index]) != PNG_MAGIC[index]:
			return null
	if _png_integer(bytes, 16) != int(asset["image"]["width"]) or _png_integer(bytes, 20) != int(asset["image"]["height"]):
		return null
	var hashing := HashingContext.new()
	hashing.start(HashingContext.HASH_SHA256)
	hashing.update(bytes)
	if hashing.finish().hex_encode() != str(asset["sha256"]):
		return null
	var image := Image.new()
	if image.load_png_from_buffer(bytes) != OK:
		return null
	if image.get_width() != int(asset["image"]["width"]) or image.get_height() != int(asset["image"]["height"]):
		return null
	if _low_quality and maxi(image.get_width(), image.get_height()) > 512:
		var scale_ratio := 512.0 / float(maxi(image.get_width(), image.get_height()))
		image.resize(maxi(1, roundi(image.get_width() * scale_ratio)), maxi(1, roundi(image.get_height() * scale_ratio)), Image.INTERPOLATE_LANCZOS)
	image.generate_mipmaps()
	return image

func _apply_ground(asset: Dictionary, image: Image) -> void:
	var mesh := PlaneMesh.new()
	mesh.size = Vector2(float(asset["physical"]["width"]), float(asset["physical"]["depth"]))
	_ground.mesh = mesh
	_ground.position = Vector3(mesh.size.x * (0.5 - float(asset["anchor"]["u"])) + float(asset["visualOffset"]["x"]), float(asset["visualOffset"]["y"]), mesh.size.y * (0.5 - float(asset["anchor"]["v"])) + float(asset["visualOffset"]["z"]))
	var material := StandardMaterial3D.new()
	material.albedo_texture = ImageTexture.create_from_image(image)
	material.roughness = 1.0
	_ground.material_override = material

func _apply_trees(asset: Dictionary, image: Image) -> void:
	var mesh := QuadMesh.new()
	mesh.size = Vector2(float(asset["physical"]["width"]), float(asset["physical"]["height"]))
	var material := StandardMaterial3D.new()
	material.albedo_texture = ImageTexture.create_from_image(image)
	material.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR
	material.alpha_scissor_threshold = 0.18
	material.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	material.cull_mode = BaseMaterial3D.CULL_DISABLED
	var origins := [Vector3(3.1, 0, -1.6), Vector3(-3.7, 0, -3.6)]
	for index in range(_trees.size()):
		var tree := _trees[index]
		tree.mesh = mesh
		tree.material_override = material
		tree.scale = Vector3.ONE * (1.0 if index == 0 else 0.72)
		var anchor := Vector3(mesh.size.x * (0.5 - float(asset["anchor"]["u"])), mesh.size.y * (float(asset["anchor"]["v"]) - 0.5), 0)
		var offset := Vector3(float(asset["visualOffset"]["x"]), float(asset["visualOffset"]["y"]), float(asset["visualOffset"]["z"]))
		tree.position = origins[index] + (anchor + offset) * tree.scale.x
		tree.rotation_degrees = Vector3.ZERO

func _zoom(amount: float) -> void:
	_camera.size = clampf(_camera.size + amount, 8.0, 18.0)
	_emit_metrics()

func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventMouseButton and event.pressed:
		if event.button_index == MOUSE_BUTTON_WHEEL_UP:
			_zoom(-0.5)
		elif event.button_index == MOUSE_BUTTON_WHEEL_DOWN:
			_zoom(0.5)

func _start_probe() -> void:
	if not _probe_active and not _retry_pending:
		_probe_attempts = 0
		_begin_probe()

func _begin_probe() -> void:
	_probe_attempts += 1
	_socket = WebSocketPeer.new()
	_socket.inbound_buffer_size = 4096
	_socket.outbound_buffer_size = 4096
	_probe_sent = false
	_probe_active = true
	_probe_request = str(_bridge.new_request_id())
	_probe_deadline = Time.get_ticks_msec() + 3500
	_status("server", "loading", "Checking the independent game server…")
	if _socket.connect_to_url("ws://127.0.0.1:4100/protocol") != OK:
		_probe_failed()

func _probe_failed() -> void:
	print("Preview protocol attempt %d failed; transport state %d, close code %d" % [_probe_attempts, _socket.get_ready_state(), _socket.get_close_code()])
	_probe_active = false
	_socket.close()
	if _probe_attempts < 2:
		_retry_pending = true
		await get_tree().create_timer(0.5).timeout
		_retry_pending = false
		_begin_probe()
	else:
		_status("server", "error", "The server did not complete the protocol check. Start it, then retry the connection.")

func _poll_probe() -> void:
	if not _probe_active:
		return
	_socket.poll()
	if _socket.get_ready_state() == WebSocketPeer.STATE_OPEN:
		if not _probe_sent:
			_probe_sent = true
			_socket.send_text(JSON.stringify({"type": "client.hello", "protocolVersion": "0.0.0", "requestId": _probe_request}))
	# A one-shot server may close between browser frames; consume queued text first.
	while _socket.get_available_packet_count() > 0:
		var packet := _socket.get_packet()
		var raw := packet.get_string_from_utf8()
		if not _socket.was_string_packet() or packet.size() > 4096 or not bool(_bridge.validate_hello(raw)):
			_probe_failed()
			return
		var reply: Dictionary = JSON.parse_string(raw)
		if str(reply["requestId"]) != _probe_request:
			_probe_failed()
			return
		_probe_active = false
		_socket.close(1000, "Probe complete")
		_status("server", "ok", "Website ↔ Godot ↔ independent server verified · protocol 0.0.0")
		return
	if Time.get_ticks_msec() > _probe_deadline or _socket.get_ready_state() == WebSocketPeer.STATE_CLOSED:
		_probe_failed()

func _process(delta: float) -> void:
	_poll_probe()
	if _scene_ready:
		_frames.append(minf(delta * 1000.0, 60000.0))
		if _frames.size() > 600:
			_frames.pop_front()
		_metrics_elapsed += delta
		if _metrics_elapsed >= 1.0:
			_metrics_elapsed = 0
			_emit_metrics()

func _emit_metrics() -> void:
	if not _scene_ready:
		return
	var ordered := _frames.duplicate()
	ordered.sort()
	var p50 := 0.0 if ordered.is_empty() else float(ordered[int((ordered.size() - 1) * 0.5)])
	var p95 := 0.0 if ordered.is_empty() else float(ordered[int((ordered.size() - 1) * 0.95)])
	_send({"type": "client.metrics", "metrics": {
		"fps": Engine.get_frames_per_second(), "frameP50Ms": p50, "frameP95Ms": p95,
		"staticMemoryBytes": Performance.get_monitor(Performance.MEMORY_STATIC),
		"textureMemoryBytes": Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED),
		"zoom": _camera.size, "treeRevision": maxi(1, _tree_revision), "textureMaxDimension": _texture_dimension,
		"groundWidthM": (_ground.mesh as PlaneMesh).size.x, "treeWidthM": (_trees[0].mesh as QuadMesh).size.x
	}})

func _exit_tree() -> void:
	_socket.close()
