extends "res://scripts/appearance-preview.gd"

const PhysicalMotion = preload("res://scripts/physical-motion.gd")
const Navigation = preload("res://scripts/physical-navigation.gd")
var _physical_world: Dictionary = {}
var _physical_text := ""
var _physical_hash := ""
var _physical_cache: Dictionary = {}
var _physical_nodes: Dictionary = {}
var _physical_busy := false
var _physical_valid := false
var _physical_failed := false
var _physical_initial_failed := false
var _physical_sequence := -1
var _adapter_created := 0
var _adapter_disposed := 0
var _support_triangles := 0
var _adapter_quality := ""
var _camera_height := 0.0
var _interior := false
var _interior_transitions := 0
var _roof_visible := true
var _nav = Navigation.new()
var _path: Array[Vector3] = []
var _full_path: Array[Vector3] = []
var _destination = null
var _nav_state := "idle"
var _travel_stall := 0.0
var _last_travel := Vector3.ZERO
var _local_light: OmniLight3D

func _create_scene() -> void:
	_motion = PhysicalMotion.new()
	_terrain_shader = preload("res://shaders/physical-terrain.gdshader")
	super._create_scene()
	_local_light = OmniLight3D.new()
	_local_light.position = Vector3(4.5,1.4,0)
	_local_light.light_color = Color("ffd28b")
	_local_light.light_energy = .35
	_local_light.omni_range = 3
	_local_light.shadow_enabled = false
	add_child(_local_light)

func _try_ready() -> void:
	if _physical_valid: super._try_ready()

func _physical_failure() -> void:
	_physical_failed = true
	_physical_valid = false
	_motion.valid = false
	_cancel_navigation("unavailable")
	_status("physical","error","Physical data is unavailable. Travel is paused; restore the definition and Reload physical world to retry.")
	if not _announced and not _physical_initial_failed:
		_physical_initial_failed = true
		_fatal = true
		_send({"type":"client.error","code":"CHARACTER","message":"The physical world could not be validated. Restore its registered data and retry the environment."})

func _refresh(wanted: Vector2, quality: String, reload_metadata: bool) -> void:
	await super._refresh(wanted,quality,reload_metadata)
	if _scene_ready and not _fatal:
		await _sync_physical(false)
		_apply_lighting()

func _sync_physical(reload_world: bool) -> void:
	if _physical_busy:
		if not reload_world: return
		while _physical_busy: await get_tree().process_frame
	if _physical_failed and not reload_world: return
	if int(_world.get("chunkSizeM",0)) != 16:
		_physical_failure()
		return
	if reload_world: _physical_failed = false
	_physical_busy = true
	if _physical_world.is_empty() or reload_world:
		_motion.valid = false
		_physical_valid = false
		_status("physical","loading","Validating independent surfaces and barriers...")
		var response := await _http_get("/api/physical/world",65536)
		if response.is_empty():
			_physical_busy = false
			_physical_failure()
			return
		var valid := str(_bridge.validate_physical_world((response["body"] as PackedByteArray).get_string_from_utf8()))
		if valid.is_empty():
			_physical_busy = false
			_physical_failure()
			return
		_physical_text = valid
		_physical_world = JSON.parse_string(valid)
		_physical_hash = _hash(valid.to_utf8_buffer())
		_physical_cache.clear()
		_cancel_navigation("idle")
	var candidates: Dictionary = {}
	var generation := -1
	while generation != _commit_generation:
		generation = _commit_generation
		candidates.clear()
		if int(_world.get("chunkSizeM",0)) != 16:
			_physical_busy = false
			_physical_failure()
			return
		for reference: Dictionary in _physical_world["chunks"]:
			var key := _key(int(reference["x"]),int(reference["z"]),_world)
			if not _loaded.has(key): continue
			var token: String = reference["sha256"]
			var chunk: Dictionary = {}
			if _physical_cache.has(token):
				chunk = _physical_cache[token]
			else:
				var response := await _http_get("/api/physical/chunks/"+str(reference["file"]),32768)
				if response.is_empty() or _hash(response["body"]) != token:
					_physical_busy = false
					_physical_failure()
					return
				var valid := str(_bridge.validate_physical_chunk((response["body"] as PackedByteArray).get_string_from_utf8(),_physical_text,str(reference["file"])))
				if valid.is_empty():
					_physical_busy = false
					_physical_failure()
					return
				chunk = JSON.parse_string(valid)
				_physical_cache[token] = chunk
			# A matching hash is not proof that this is the requested owner. Check
			# cached and fresh records against the exact registration before commit.
			if int(chunk["x"])!=int(reference["x"]) or int(chunk["z"])!=int(reference["z"]) or int(chunk["revision"])!=int(reference["revision"]):
				_physical_busy = false
				_physical_failure()
				return
			candidates[key] = chunk
	# Stage has no scene nodes. Retain unchanged adapters, dispose only departed ones.
	for key: String in _physical_nodes.keys():
		if not candidates.has(key) or reload_world or _adapter_quality != _quality:
			var node: Node3D = _physical_nodes[key]
			remove_child(node)
			node.queue_free()
			_physical_nodes.erase(key)
			_adapter_disposed += 1
	for key: String in candidates:
		if not _physical_nodes.has(key):
			var node := _build_physical_adapter(candidates[key])
			add_child(node)
			_physical_nodes[key] = node
			_adapter_created += 1
	_motion.configure(candidates,_physical_world["demonstrationBounds"])
	_adapter_quality = _quality
	_support_triangles = 0
	for node: Node3D in _physical_nodes.values():
		_support_triangles += int(node.get_meta("triangles",0))
	_physical_valid = true
	_physical_busy = false
	_status("physical","ok","Physical world verified; E opens a nearby door; click the ground to travel; local demonstration only")
	_try_ready()
	_emit_metrics()

func _box(parent: Node3D, r: Dictionary, bottom: float, top: float, color: Color, name_id: String) -> MeshInstance3D:
	var object := MeshInstance3D.new()
	var box := BoxMesh.new()
	box.size = Vector3(float(r["maxX"])-float(r["minX"]),maxf(.025,top-bottom),float(r["maxZ"])-float(r["minZ"]))
	object.mesh = box
	object.position = Vector3((float(r["minX"])+float(r["maxX"]))/2,(bottom+top)/2,(float(r["minZ"])+float(r["maxZ"]))/2)
	var mat := ShaderMaterial.new()
	mat.shader = preload("res://shaders/physical-support.gdshader")
	mat.set_shader_parameter("base_color",color)
	mat.set_shader_parameter("wood",name_id=="workshop-door")
	object.material_override = mat
	object.name = name_id
	parent.add_child(object)
	parent.set_meta("triangles",int(parent.get_meta("triangles",0))+12)
	return object

func _ramp_mesh(surface: Dictionary) -> ArrayMesh:
	var r: Dictionary = surface["bounds"]
	var start := float(surface["startY"])
	var end := float(surface["endY"])
	var along_x: bool = surface["axis"] == "x"
	var a := Vector3(float(r["minX"]),start,float(r["minZ"]))
	var b := Vector3(float(r["maxX"]),end if along_x else start,float(r["minZ"]))
	var c := Vector3(float(r["maxX"]),end,float(r["maxZ"]))
	var d := Vector3(float(r["minX"]),start if along_x else end,float(r["maxZ"]))
	var bottom := minf(start,end)
	var a0 := Vector3(a.x,bottom,a.z)
	var b0 := Vector3(b.x,bottom,b.z)
	var c0 := Vector3(c.x,bottom,c.z)
	var d0 := Vector3(d.x,bottom,d.z)
	var faces := [[a,c,b],[a,d,c],[a,b,b0],[a,b0,a0],[d,d0,c0],[d,c0,c],[b,c,c0],[b,c0,b0],[a,a0,d0],[a,d0,d]]
	var vertices := PackedVector3Array()
	var normals := PackedVector3Array()
	for face: Array in faces:
		var edge1: Vector3 = face[1]-face[0]
		var edge2: Vector3 = face[2]-face[0]
		var normal := edge1.cross(edge2)
		if normal.length_squared()<.000000000001: continue
		for vertex: Vector3 in face:
			vertices.append(vertex)
			normals.append(normal.normalized())
	var arrays := []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = vertices
	arrays[Mesh.ARRAY_NORMAL] = normals
	var mesh := ArrayMesh.new()
	if not vertices.is_empty(): mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,arrays)
	return mesh

func _build_physical_adapter(chunk: Dictionary) -> Node3D:
	var node := Node3D.new()
	node.name = "Physical_%d_%d" % [chunk["x"],chunk["z"]]
	for s: Dictionary in chunk["surfaces"]:
		if str(s["id"]).begins_with("terrace-"):
			var r: Dictionary = s["bounds"]
			if s["kind"] == "ramp":
				var mesh := _ramp_mesh(s)
				var instance := MeshInstance3D.new()
				instance.mesh = mesh
				var mat := ShaderMaterial.new()
				mat.shader = preload("res://shaders/physical-support.gdshader")
				mat.set_shader_parameter("base_color",Color("8c9582"))
				instance.material_override = mat
				node.add_child(instance)
				node.set_meta("triangles",int(node.get_meta("triangles",0))+int(mesh.get_faces().size()/3))
			else:
				_box(node,r,0,float(s["startY"]),Color("8c9582"),s["id"])
	for b: Dictionary in chunk["barriers"]:
		if str(b["id"]).begins_with("workshop-"):
			# Cutaway wall height keeps the actor legible without constructing a full building.
			_box(node,b["bounds"],float(b["minY"]),minf(float(b["maxY"]),float(b["minY"])+.8),Color("888d78"),b["id"])
	for f: Dictionary in chunk["floors"]:
		if f["space"] == "interior":
			var floor_mesh := _box(node,f["bounds"],0,float(f["y"]),Color("c1b894"),f["id"])
			for asset: Dictionary in _catalog["assets"]:
				if asset["assetId"] == "serrian.environment.stone":
					var token: String = _variant(asset,_quality)["sha256"]
					if _textures.has(token):
						var floor_mat := StandardMaterial3D.new()
						floor_mat.albedo_texture = _textures[token]["texture"]
						floor_mat.uv1_scale = Vector3(2,2,2)
						floor_mat.roughness = 1
						floor_mesh.material_override = floor_mat
	for d: Dictionary in chunk["doors"]:
		var leaf := _box(node,d["barrier"]["bounds"],float(d["barrier"]["minY"]),float(d["barrier"]["maxY"]),Color("805b37"),d["id"])
		leaf.set_meta("door",true)
		leaf.set_meta("door_id",d["id"])
		leaf.set_meta("visual_open",false)
	# Explicitly visible demonstration perimeter, not an unexplained invisible wall.
	var b: Dictionary = _physical_world["demonstrationBounds"]
	for axis in ["x","z"]:
		for value in [-32.0,32.0]:
			var center := Vector3((float(chunk["x"])+.5)*16,0,(float(chunk["z"])+.5)*16)
			if (axis == "x" and absf(center.x-value)>8.1) or (axis == "z" and absf(center.z-value)>8.1): continue
			if center.x < float(b["minX"]) or center.x > float(b["maxX"]) or center.z < float(b["minZ"]) or center.z > float(b["maxZ"]): continue
			var r := {"minX":center.x-8,"maxX":center.x+8,"minZ":value-.04,"maxZ":value+.04} if axis == "z" else {"minX":value-.04,"maxX":value+.04,"minZ":center.z-8,"maxZ":center.z+8}
			_box(node,r,.01,.07,Color("b18b54"),"StudyLimit")
	return node

func _segmented_cutout(width: float, height: float) -> ArrayMesh:
	var vertices := PackedVector3Array()
	var uv := PackedVector2Array()
	var indices := PackedInt32Array()
	var bands := [0.0,.52,.84,1.0]
	for i in range(3):
		var top: float = bands[i]
		var bottom: float = bands[i+1]
		var depth: float = [-.25,.12,0.0][i]
		var offset := vertices.size()
		vertices.append_array(PackedVector3Array([Vector3(-width/2,height*(.5-top),depth),Vector3(width/2,height*(.5-top),depth),Vector3(width/2,height*(.5-bottom),depth),Vector3(-width/2,height*(.5-bottom),depth)]))
		uv.append_array(PackedVector2Array([Vector2(0,top),Vector2(1,top),Vector2(1,bottom),Vector2(0,bottom)]))
		indices.append_array(PackedInt32Array([offset,offset+1,offset+2,offset,offset+2,offset+3]))
	var arrays := []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = vertices
	arrays[Mesh.ARRAY_TEX_UV] = uv
	arrays[Mesh.ARRAY_INDEX] = indices
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,arrays)
	return mesh

func _build_chunk(chunk: Dictionary, assets: Dictionary, resources: Dictionary, quality: String, size: int) -> Node3D:
	var node := super._build_chunk(chunk,assets,resources,quality,size)
	for child in node.get_children():
		if child is MeshInstance3D and child.has_meta("instanceId") and "oak-" in str(child.get_meta("instanceId")):
			var dimensions: Vector3 = child.mesh.get_aabb().size
			child.mesh = _segmented_cutout(dimensions.x,dimensions.y)
			child.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	return node

func _apply_lighting() -> void:
	for child in get_children():
		if child is DirectionalLight3D:
			child.shadow_enabled = _quality == "standard"
			child.directional_shadow_max_distance = 40
	_local_light.visible = _quality == "standard"

func _place_camera() -> void:
	super._place_camera()
	if _camera != null:
		var point := Vector3(_camera_point.x,_camera_height+.7,_camera_point.y)
		_camera.position = point+Vector3(0,11.472,16.383)
		_camera.look_at(point)

func _can_enter(point: Vector3) -> bool:
	if not _physical_valid or not super._can_enter(point): return false
	return _motion.chunks.has(_key(floori(point.x/16),floori(point.z/16),_world))

func _cancel_navigation(state: String = "cancelled") -> void:
	_path.clear()
	_nav_state = state
	_motion.release()
	_external_deadline = 0

func _request_destination(point: Vector2) -> void:
	_cancel_navigation()
	_destination = point
	_full_path = _nav.find_path(_motion,point,_can_enter)
	_path = _full_path.duplicate()
	_nav_state = "unavailable" if _path.is_empty() else "traveling"
	_camera_mode = "follow"
	_travel_stall = 0
	_last_travel = _motion.position
	_status("physical","error" if _path.is_empty() else "ok","No available local route. Open the door or choose reachable ground." if _path.is_empty() else "Following a physical path; demonstration travel only")

func _toggle_door() -> void:
	for d: Dictionary in _motion.doors:
		if Vector2(_motion.position.x,_motion.position.z).distance_to(Vector2(float(d["interaction"]["x"]),float(d["interaction"]["z"]))) > float(d["radiusM"]): continue
		if _motion.door_open and _motion.circle_hits(d["barrier"]["bounds"],_motion.position):
			_status("physical","error","Move clear of the doorway before closing it.")
			return
		if not _motion.door_open and _motion.circle_hits(d["openBarrier"]["bounds"],_motion.position):
			_status("physical","error","Move clear of the door swing before opening it.")
			return
		_motion.door_open = not _motion.door_open
		_cancel_navigation()
		_status("physical","ok","Door open; local demonstration" if _motion.door_open else "Door closed; passage blocked")
		_update_cutaway()
		_emit_metrics()
		return
	_status("physical","error","Approach the workshop door before interacting.")

func _update_cutaway() -> void:
	# Inspection may unload the actor's area. Visibility culling is not a floor
	# transition; retain its last known space until that owner is available again.
	if _can_enter(_motion.position):
		var inside := false
		for f: Dictionary in _motion.floors:
			if f["space"] == "interior" and _motion.contains_point(f["bounds"],_motion.position): inside = true
		if inside != _interior:
			_interior_transitions += 1
			_interior = inside
		var near_open_door := false
		for door: Dictionary in _motion.doors:
			if _motion.door_open and Vector2(_motion.position.x,_motion.position.z).distance_to(Vector2(float(door["interaction"]["x"]),float(door["interaction"]["z"])))<float(door["radiusM"])+.2: near_open_door = true
		_roof_visible = not inside and not near_open_door
	for entry: Dictionary in _loaded.values():
		for child in entry["node"].get_children():
			if child.has_meta("instanceId") and str(child.get_meta("instanceId")).ends_with("/workshop"): child.visible = _roof_visible
	for node: Node3D in _physical_nodes.values():
		for child in node.get_children():
			if child.has_meta("door"):
				if bool(child.get_meta("visual_open",false))==_motion.door_open: continue
				for door: Dictionary in _motion.doors:
					if door["id"]!=child.get_meta("door_id"): continue
					var barrier: Dictionary = door["openBarrier"] if _motion.door_open else door["barrier"]
					var r: Dictionary = barrier["bounds"]
					var leaf := child as MeshInstance3D
					(leaf.mesh as BoxMesh).size = Vector3(float(r["maxX"])-float(r["minX"]),float(barrier["maxY"])-float(barrier["minY"]),float(r["maxZ"])-float(r["minZ"]))
					leaf.position = Vector3((float(r["minX"])+float(r["maxX"]))/2,(float(barrier["minY"])+float(barrier["maxY"]))/2,(float(r["minZ"])+float(r["maxZ"]))/2)
					child.set_meta("visual_open",_motion.door_open)

func _physics_process(delta: float) -> void:
	if not _physical_valid:
		if _character_ready: _animator.step(delta,"idle",0)
		return
	if _nav_state == "traveling":
		if bool(_bridge.is_canvas_focused()) and (Input.is_physical_key_pressed(KEY_W) or Input.is_physical_key_pressed(KEY_A) or Input.is_physical_key_pressed(KEY_S) or Input.is_physical_key_pressed(KEY_D) or Input.is_key_pressed(KEY_UP) or Input.is_key_pressed(KEY_DOWN) or Input.is_key_pressed(KEY_LEFT) or Input.is_key_pressed(KEY_RIGHT)):
			_cancel_navigation()
		else:
			while not _path.is_empty() and Vector2(_path[0].x-_motion.position.x,_path[0].z-_motion.position.z).length()<.07: _path.pop_front()
			if _path.is_empty():
				_cancel_navigation("arrived")
				_status("physical","ok","Destination reached; physical travel only")
			else:
				var distance := Vector2(_path[0].x-_motion.position.x,_path[0].z-_motion.position.z)
				_external_direction = distance.normalized()*minf(1,distance.length()/.18)
				_external_run = _run_mode
				_external_deadline = Time.get_ticks_msec()+100
				_travel_stall = _travel_stall+delta if _last_travel.distance_squared_to(_motion.position)<.000001 else 0
				_last_travel = _motion.position
				if _travel_stall>2: _cancel_navigation("unavailable")
	super._physics_process(delta)
	_camera_height = lerpf(_camera_height,_motion.position.y,1-exp(-8*delta))
	_update_cutaway()

func _on_host_message(args: Array) -> void:
	if args.size()==1 and args[0] is String:
		var message: Dictionary = JSON.parse_string(args[0])
		if message.get("type")=="host.physical" and _initialized:
			if int(message["sequence"])<=_physical_sequence: return
			_physical_sequence = int(message["sequence"])
			match str(message["action"]):
				"destination":
					if _physical_valid: _request_destination(Vector2(float(message["destination"]["x"]),float(message["destination"]["z"])))
				"cancel": _cancel_navigation()
				"door":
					if _physical_valid: _toggle_door()
				"reload": await _sync_physical(true)
			return
		if message.get("type")=="host.character-command" and message.get("action") in ["release","inspect"]: _cancel_navigation()
	super._on_host_message(args)

func _unhandled_input(event: InputEvent) -> void:
	if _physical_valid and event is InputEventKey and event.pressed and not event.echo and event.keycode==KEY_E:
		_toggle_door()
		return
	if _physical_valid and event is InputEventMouseButton and event.pressed and event.button_index==MOUSE_BUTTON_LEFT and _camera_mode=="follow":
		var from := _camera.project_ray_origin(event.position)
		var ray := _camera.project_ray_normal(event.position)
		if absf(ray.y)>.001:
			var point := from+ray*(-from.y/ray.y)
			_request_destination(Vector2(point.x,point.z))
		return
	super._unhandled_input(event)

func _emit_metrics() -> void:
	super._emit_metrics()
	_emit_physical_metrics()

func _emit_physical_metrics() -> void:
	if _physical_world.is_empty(): return
	var path: Array = []
	for p: Vector3 in _full_path: path.append([p.x,p.y,p.z])
	var nodes := 0
	for node: Node3D in _physical_nodes.values(): nodes += node.get_child_count()+1
	var interior_key := _key(0,-1,_world)
	var interior_instance := str((_physical_nodes[interior_key] as Node3D).get_instance_id()) if _physical_nodes.has(interior_key) else ""
	_send({"type":"client.physical-metrics","metrics":{
		"presentationVersion":"0.0.1","authority":"local-presentation-only","revision":int(_physical_world["revision"]),"worldHash":_physical_hash,"valid":_physical_valid,"activeChunks":_motion.chunks.size(),"cachedChunks":_physical_cache.size(),"surfaces":_motion.surfaces.size(),"barriers":_motion.barriers.size(),
		"collisionTests":_motion.tests,"collisionContacts":_motion.contacts,"collisionLastUs":_motion.last_us,"collisionPeakUs":_motion.peak_us,"floorId":_motion.floor_id,"supportY":_motion.support_y,"cameraY":_camera_height,"doorOpen":_motion.door_open,"interior":_interior,"interiorTransitions":_interior_transitions,"roofVisible":_roof_visible,
		"navigationState":_nav_state,"destination":null if _destination==null else [_destination.x,_destination.y],"path":path,"remainingWaypoints":_path.size(),"navigationExpanded":_nav.expanded,"navigationLastUs":_nav.last_us,
		"adapterCreations":_adapter_created,"adapterDisposals":_adapter_disposed,"adapterNodes":nodes,"interiorAdapterInstance":interior_instance,"supportTriangles":_support_triangles,"nativePhysicsBodies":0,"sceneNodes":int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT)),"physicsFrameMs":Performance.get_monitor(Performance.TIME_PHYSICS_PROCESS)*1000,
		"directionalShadows":_quality=="standard","localLights":1 if _quality=="standard" else 0,"shadowPolicy":"directional-and-contact" if _quality=="standard" else "contact-only","sequence":_physical_sequence
	}})

func _exit_tree() -> void:
	super._exit_tree()
	_physical_cache.clear()
	_physical_nodes.clear()
	_path.clear()
