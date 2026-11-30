extends "res://scripts/physical-preview.gd"

const VillageMotion = preload("res://scripts/village-motion.gd")
const VillageAnimator = preload("res://scripts/village-animation.gd")
const VillageNavigation = preload("res://scripts/village-navigation.gd")
const Furniture = preload("res://scripts/village-furniture.gd")
const Carry = preload("res://scripts/village-carry.gd")
const SkinSharing = preload("res://scripts/village-skin-sharing.gd")
var _animation_package: Dictionary = {}
var _animation_valid := false
var _animation_loading := false
var _configured_player := 0
var _village_sequence := -1
var _interior_id := ""
var _legacy_animation := false
var _background_target := 1
var _backgrounds: Array[Dictionary] = []
var _background_signature := ""
var _background_created := 0
var _background_disposed := 0
var _animation_cpu_us := 0
var _physical_load_ms := 0
var _physical_cache_used: Dictionary = {}
var _prior_yaw := 0.0
var _furniture_builder = Furniture.new()
var _tree_mesh: ArrayMesh
var _actor_initialization_ms := 0
var _actor_disposal_ms := 0
var _actor_animation_accumulator := 0.0
var _variation_materials: Dictionary = {}
var _background_wardrobe_signature := ""
var _support_material: ShaderMaterial
var _support_material_key := ""
var _background_physics_ticks := 0
var _background_pose_batches := 0
var _background_pose_steps := 0
var _background_animation_delta := 0.0
var _background_state_transfers := 0

func _expanded() -> bool:
	return _bridge!=null and str(_bridge.get_mode())=="consolidation"

func _village_api() -> String:
	return "/api/consolidation" if _expanded() else "/api/village"

func _uses_provisional_retention() -> bool:
	return true

func _create_scene() -> void:
	super._create_scene()
	_motion = VillageMotion.new()
	_nav = VillageNavigation.new()
	_motion.position = Vector3(0,0,6)
	_animator = VillageAnimator.new()
	_actor.position = _motion.position
	_camera_point = Vector2(0,5.2)
	_terrain_shader = preload("res://shaders/village-terrain.gdshader")
	_local_light.position = Vector3(7,1.5,-2)

func _environment_api() -> String:
	return _village_api()+"/environment"

func _place_camera() -> void:
	super._place_camera()
	if _camera!=null and not _scene_ready:
		_camera.size = float(_world.get("camera",{}).get("initialZoom",16))

func _validate_environment_catalog(json: String) -> String:
	return str(_bridge.validate_village_catalog(json))

func _validate_environment_world(json: String, catalog: String) -> String:
	return str(_bridge.validate_village_world(json,catalog))

func _validate_environment_chunk(json: String, catalog: String, world: String, file: String) -> String:
	return str(_bridge.validate_village_chunk(json,catalog,world,file))

func _load_artwork(revision: int = 0) -> void:
	if _animation_package.is_empty() and not _animation_loading: _load_animation()
	await super._load_artwork(revision)

func _load_animation() -> void:
	if _animation_loading: return
	_animation_loading = true
	_status("animation","loading","Validating the village movement library...")
	var manifest_response := await _http_get("/api/animation/manifest",16384)
	var manifest_text := ""
	if not manifest_response.is_empty(): manifest_text = str(_bridge.validate_animation_manifest((manifest_response["body"] as PackedByteArray).get_string_from_utf8()))
	var package: Dictionary = {}
	if not manifest_text.is_empty():
		var manifest: Dictionary = JSON.parse_string(manifest_text)
		var ref: Dictionary = manifest["package"]
		var response := await _http_get("/api/animation/packages/"+str(ref["file"]),2097152)
		if not response.is_empty() and (response["body"] as PackedByteArray).size()==int(ref["bytes"]) and _hash(response["body"])==str(ref["sha256"]):
			var valid := str(_bridge.validate_animation_package((response["body"] as PackedByteArray).get_string_from_utf8(),manifest_text))
			if not valid.is_empty(): package = JSON.parse_string(valid)
	_animation_loading = false
	if package.is_empty():
		_status("animation","error","Movement library is missing or invalid. Restore its registered files and Reload village.")
		if not _announced:
			_fatal = true
			_send({"type":"client.error","code":"CHARACTER","message":"The village movement library could not be validated. Restore it and retry."})
		return
	_animation_package = package
	_configured_player = 0
	_try_ready()

func _try_ready() -> void:
	if _character_ready and _skeleton!=null and not _animation_package.is_empty() and _animator.player!=null:
		var instance := int(_animator.player.get_instance_id())
		if _configured_player!=instance:
			if not _animator.configure(_animation_package,_skeleton):
				_fatal = true
				_send({"type":"client.error","code":"CHARACTER","message":"The movement library does not match this character's registered rig."})
				return
			_configured_player = instance
			_animation_valid = true
			_animator.set_reference_legacy(_legacy_animation)
			_status("animation","ok","Movement library verified; improved gait and equipment carry enabled.")
	if _animation_valid: super._try_ready()

func _physical_chunk_job(ref: Dictionary, result: Dictionary) -> void:
	var token := str(ref["sha256"])
	var chunk: Dictionary = {}
	if _physical_cache.has(token): chunk = _physical_cache[token]
	else:
		var response := await _http_get(_village_api()+"/physical/chunks/"+str(ref["file"]),65536)
		if not response.is_empty() and _hash(response["body"])==token:
			var valid := str(_bridge.validate_village_physical_chunk((response["body"] as PackedByteArray).get_string_from_utf8(),_physical_text,str(ref["file"])))
			if not valid.is_empty():
				chunk = JSON.parse_string(valid)
				if _physical_cache.size()>=64 and not _physical_cache.has(token):
					var oldest := ""
					var oldest_time := 9223372036854775807
					for key: String in _physical_cache:
						if int(_physical_cache_used.get(key,0))<oldest_time:
							oldest = key
							oldest_time = int(_physical_cache_used.get(key,0))
					_physical_cache.erase(oldest)
					_physical_cache_used.erase(oldest)
				_physical_cache[token] = chunk
	if not chunk.is_empty(): _physical_cache_used[token] = Time.get_ticks_msec()
	if not chunk.is_empty() and (int(chunk["x"])!=int(ref["x"]) or int(chunk["z"])!=int(ref["z"]) or int(chunk["revision"])!=int(ref["revision"])): chunk = {}
	result[_key(int(ref["x"]),int(ref["z"]),_world)] = chunk

func _sync_physical(reload_world: bool) -> void:
	if _physical_busy:
		if not reload_world: return
		while _physical_busy: await get_tree().process_frame
	if _physical_failed and not reload_world: return
	var began := Time.get_ticks_msec()
	_physical_busy = true
	if reload_world: _physical_failed = false
	if _physical_world.is_empty() or reload_world:
		_physical_valid = false
		_motion.valid = false
		_status("physical","loading","Validating village floors, furniture and doorways...")
		var response := await _http_get(_village_api()+"/physical/world",131072)
		var valid := "" if response.is_empty() else str(_bridge.validate_village_physical_world((response["body"] as PackedByteArray).get_string_from_utf8()))
		if valid.is_empty():
			_physical_busy = false
			_physical_failure()
			return
		_physical_text = valid
		_physical_world = JSON.parse_string(valid)
		_physical_hash = _hash(valid.to_utf8_buffer())
		_physical_cache.clear()
		_physical_cache_used.clear()
		_cancel_navigation("idle")
	var candidates: Dictionary = {}
	var generation := -1
	while generation!=_commit_generation:
		generation = _commit_generation
		candidates.clear()
		var pending: Array[Dictionary] = []
		for ref: Dictionary in _physical_world["chunks"]:
			if _loaded.has(_key(int(ref["x"]),int(ref["z"]),_world)): pending.append(ref)
		if pending.size()!=_loaded.size():
			_physical_busy = false
			_physical_failure()
			return
		for start in range(0,pending.size(),4):
			var end := mini(start+4,pending.size())
			for i in range(start,end): _physical_chunk_job(pending[i],candidates)
			while candidates.size()<end: await get_tree().process_frame
		for chunk: Dictionary in candidates.values():
			if chunk.is_empty():
				_physical_busy = false
				_physical_failure()
				return
		if int(_world.get("chunkSizeM",0))!=16:
			_physical_busy = false
			_physical_failure()
			return
	var staged: Dictionary = {}
	for key: String in candidates:
		if not _physical_nodes.has(key) or reload_world or _adapter_quality!=_quality:
			var candidate := _build_physical_adapter(candidates[key])
			if candidate==null:
				for pending_node: Node3D in staged.values(): pending_node.free()
				_physical_busy = false
				_physical_failure()
				return
			staged[key] = candidate
	for key: String in _physical_nodes.keys():
		if not candidates.has(key) or reload_world or _adapter_quality!=_quality:
			var old: Node3D = _physical_nodes[key]
			remove_child(old)
			old.queue_free()
			_physical_nodes.erase(key)
			_adapter_disposed += 1
	for key: String in staged:
		add_child(staged[key])
		_physical_nodes[key] = staged[key]
		_adapter_created += 1
	_motion.configure(candidates,_physical_world["demonstrationBounds"])
	for npc: Dictionary in _backgrounds:
		npc["motion"].configure(candidates,_physical_world["demonstrationBounds"])
	_adapter_quality = _quality
	_support_triangles = 0
	for node: Node3D in _physical_nodes.values(): _support_triangles += int(node.get_meta("triangles",0))
	_physical_valid = true
	_physical_busy = false
	_physical_load_ms = Time.get_ticks_msec()-began
	_update_cutaway()
	_status("physical","ok","Village physical world verified; approach a door and press E. Local demonstration only.")
	_try_ready()
	_emit_metrics()

func _refresh(wanted: Vector2, quality: String, reload_metadata: bool) -> void:
	await super._refresh(wanted,quality,reload_metadata)
	if _world.has("roads") and not _loaded.is_empty():
		var material: ShaderMaterial = (_loaded.values()[0]["node"].get_child(0) as MeshInstance3D).material_override
		var segments := PackedVector4Array()
		var meta := PackedVector2Array()
		for road: Dictionary in _world["roads"]:
			segments.append(Vector4(float(road["a"]["x"]),float(road["a"]["z"]),float(road["b"]["x"]),float(road["b"]["z"])))
			meta.append(Vector2(float(road["width"]),1 if road["surface"]=="stone" else 0))
		material.set_shader_parameter("road_count",segments.size())
		while segments.size()<24:
			segments.append(Vector4.ZERO)
			meta.append(Vector2.ZERO)
		material.set_shader_parameter("roads",segments)
		material.set_shader_parameter("road_meta",meta)

func _build_chunk(chunk: Dictionary, assets: Dictionary, resources: Dictionary, quality: String, size: int) -> Node3D:
	var node := super._build_chunk(chunk,assets,resources,quality,size)
	for child in node.get_children():
		if not child is MeshInstance3D or not child.has_meta("instanceId"): continue
		for definition: Dictionary in chunk["instances"]:
			if definition["instanceId"]==child.get_meta("instanceId") and definition["asset"]["assetId"]=="serrian.environment.oak":
				if _tree_mesh==null:
					var dimensions: Vector3 = child.mesh.get_aabb().size
					_tree_mesh = _segmented_cutout(dimensions.x,dimensions.y)
				child.mesh = _tree_mesh
				child.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	return node

func _village_stone_material() -> ShaderMaterial:
	for asset: Dictionary in _catalog["assets"]:
		if asset["assetId"]=="serrian.environment.stone":
			var token := str(_variant(asset,_quality)["sha256"])
			if _support_material!=null and _support_material_key==token: return _support_material
			_support_material = ShaderMaterial.new()
			_support_material.shader = preload("res://shaders/village-support.gdshader")
			_support_material_key = token
			if _textures.has(token): _support_material.set_shader_parameter("stone_texture",_textures[token]["texture"])
			return _support_material
	var fallback := ShaderMaterial.new()
	fallback.shader = preload("res://shaders/village-support.gdshader")
	return fallback

func _build_physical_adapter(chunk: Dictionary) -> Node3D:
	var node := Node3D.new()
	node.name = "VillageSupport_%d_%d"%[chunk["x"],chunk["z"]]
	for s: Dictionary in chunk["surfaces"]:
		if not str(s["id"]).begins_with("terrace-"): continue
		var r: Dictionary = s["bounds"]
		if floori((float(r["minX"])+float(r["maxX"]))/32)!=int(chunk["x"]) or floori((float(r["minZ"])+float(r["maxZ"]))/32)!=int(chunk["z"]): continue
		if s["kind"]=="ramp":
			var mesh := MeshInstance3D.new()
			mesh.mesh = _ramp_mesh(s)
			mesh.material_override = _village_stone_material()
			node.add_child(mesh)
			node.set_meta("triangles",int(node.get_meta("triangles",0))+int((mesh.mesh as ArrayMesh).get_faces().size()/3))
		else:
			var mesh := _box(node,s["bounds"],0,float(s["startY"]),Color("8c9582"),s["id"])
			mesh.material_override = _village_stone_material()
	for structure: Dictionary in _physical_world["structures"]:
		var floor_id := str(structure["floorId"])
		var floors: Array = chunk["floors"].filter(func(f: Dictionary) -> bool: return str(f["id"])==floor_id)
		if floors.is_empty(): continue
		var group := Node3D.new()
		group.set_meta("structure",structure["id"])
		node.add_child(group)
		# Floor can span owners; draw it once in the artwork's owner.
		var art_owner := str(structure["instanceId"]).get_slice("/",0)
		if art_owner==_key(int(chunk["x"]),int(chunk["z"]),_world):
			var floor_mesh := _box(group,structure["bounds"],0,.04,Color("b9ae8c"),"InteriorFloor")
			for a: Dictionary in _catalog["assets"]:
				if a["assetId"]=="serrian.environment.stone":
					var token := str(_variant(a,_quality)["sha256"])
					if _textures.has(token):
						var mat := StandardMaterial3D.new()
						mat.albedo_texture = _textures[token]["texture"]
						mat.albedo_color = Color(.78,.74,.63)
						mat.uv1_scale = Vector3(3,3,3)
						floor_mesh.material_override = mat
		for b: Dictionary in chunk["barriers"]:
			if str(b["id"]).begins_with(str(structure["id"])+"-") and not str(b["id"]).contains("-solid"):
				var r: Dictionary = b["bounds"]
				if floori((float(r["minX"])+float(r["maxX"]))/32)!=int(chunk["x"]) or floori((float(r["minZ"])+float(r["maxZ"]))/32)!=int(chunk["z"]): continue
				_box(group,b["bounds"],float(b["minY"]),minf(.85,float(b["maxY"])),Color("a5a080"),b["id"])
		for f: Dictionary in chunk["furniture"]:
			if f["floorId"]==floor_id:
				var item: MeshInstance3D = _furniture_builder.build(f)
				if item==null:
					node.free()
					return null
				group.add_child(item)
				group.set_meta("triangles",int(group.get_meta("triangles",0))+item.mesh.get_faces().size()/3)
		group.visible = false
		node.set_meta("triangles",int(node.get_meta("triangles",0))+int(group.get_meta("triangles",0)))
	for f: Dictionary in chunk["furniture"]:
		if f["floorId"]=="village-ground":
			var item: MeshInstance3D = _furniture_builder.build(f)
			if item==null:
				node.free()
				return null
			node.add_child(item)
			node.set_meta("triangles",int(node.get_meta("triangles",0))+item.mesh.get_faces().size()/3)
	for d: Dictionary in chunk["doors"]:
		var leaf := _box(node,d["barrier"]["bounds"],0,2.15,Color("805b37"),str(d["id"]))
		leaf.set_meta("village_door",d)
	var limits: Dictionary = _physical_world["demonstrationBounds"]
	var cx := (float(chunk["x"])+.5)*16
	var cz := (float(chunk["z"])+.5)*16
	for axis in ["x","z"]:
		for value in [float(limits["minX"]),float(limits["maxX"])] if axis=="x" else [float(limits["minZ"]),float(limits["maxZ"])]:
			if (axis=="x" and absf(cx-value)>8) or (axis=="z" and absf(cz-value)>8): continue
			var r := {"minX":cx-8,"maxX":cx+8,"minZ":value-.035,"maxZ":value+.035} if axis=="z" else {"minX":value-.035,"maxX":value+.035,"minZ":cz-8,"maxZ":cz+8}
			_box(node,r,.01,.065,Color("ad8e53"),"VillageStudyBoundary")
	return node

func _toggle_door() -> void:
	var nearest: Dictionary = {}
	var distance := INF
	for d: Dictionary in _motion.doors:
		var at := Vector2(float(d["interaction"]["x"]),float(d["interaction"]["z"]))
		var dist := Vector2(_motion.position.x,_motion.position.z).distance_to(at)
		if dist<float(d["radiusM"]) and dist<distance:
			distance = dist
			nearest = d
	if nearest.is_empty():
		_status("physical","error","Approach a village doorway before interacting.")
		return
	var opened := bool(_motion.door_states[nearest["id"]])
	var target: Dictionary = nearest["barrier"] if opened else nearest["openBarrier"]
	if _motion.circle_hits(target["bounds"],_motion.position):
		_status("physical","error","Move clear of the doorway and door swing before closing or opening it.")
		return
	_motion.door_states[nearest["id"]] = not opened
	_cancel_navigation()
	_update_cutaway()
	_status("physical","ok",("Door closed" if opened else "Door open")+"; local demonstration.")
	_emit_metrics()

func _update_cutaway() -> void:
	if _physical_world.is_empty(): return
	if _can_enter(_motion.position):
		var inside := ""
		for s: Dictionary in _physical_world["structures"]:
			if str(_motion.floor_id)==str(s["floorId"]): inside = str(s["id"])
		if inside!=_interior_id:
			_interior_transitions += 1
			_interior_id = inside
		_interior = not inside.is_empty()
		_roof_visible = not _interior
	var open_views: Dictionary = {}
	for s: Dictionary in _physical_world["structures"]:
		var doorstep := Vector2(float(s["doorstep"]["x"]),float(s["doorstep"]["z"]))
		open_views[s["id"]] = _interior_id==str(s["id"]) or (bool(_motion.door_states.get(s["doorId"],false)) and Vector2(_motion.position.x,_motion.position.z).distance_to(doorstep)<4.5)
		for entry: Dictionary in _loaded.values():
			for child in entry["node"].get_children():
				if child.has_meta("instanceId") and str(child.get_meta("instanceId"))==str(s["instanceId"]): child.visible = not open_views[s["id"]]
	for node: Node3D in _physical_nodes.values():
		for child in node.get_children():
			if child.has_meta("structure"): child.visible = open_views.get(child.get_meta("structure"),false)
			if child is MeshInstance3D and child.has_meta("village_door"):
				var d: Dictionary = child.get_meta("village_door")
				var opened := bool(_motion.door_states.get(d["id"],false))
				var b: Dictionary = d["openBarrier"] if opened else d["barrier"]
				var r: Dictionary = b["bounds"]
				if not child.has_meta("visual_open") or bool(child.get_meta("visual_open"))!=opened:
					(child.mesh as BoxMesh).size = Vector3(float(r["maxX"])-float(r["minX"]),float(b["maxY"])-float(b["minY"]),float(r["maxZ"])-float(r["minZ"]))
					child.position = Vector3((float(r["maxX"])+float(r["minX"]))/2,(float(b["maxY"])+float(b["minY"]))/2,(float(r["maxZ"])+float(r["minZ"]))/2)
					child.set_meta("visual_open",opened)
				child.visible = open_views.get(d["structureId"],false)

func _carry() -> String:
	return Carry.mode(_selection)

func _rebuild_backgrounds() -> void:
	var began := Time.get_ticks_msec()
	var wardrobe := str(_accepted_sequence)+":"+_quality
	var replace_wardrobe := wardrobe!=_background_wardrobe_signature
	var desired := mini(_background_target,_physical_world.get("backgrounds",[]).size())
	var saved: Dictionary = {}
	if replace_wardrobe:
		for npc: Dictionary in _backgrounds:
			var pose: Dictionary = npc["animator"].summary()
			saved[str(npc["definition"]["id"])] = {"motion":npc["motion"],"next":npc["next"],"pause":npc["pause"],"phase":npc["animator"].phase(),"state":npc["animator"].state,"carry":pose["carry"],"carryBlend":pose["carryBlend"]}
	while _backgrounds.size()>(0 if replace_wardrobe else desired):
		var npc: Dictionary = _backgrounds.pop_back()
		remove_child(npc["node"])
		npc["node"].queue_free()
		_background_disposed += 1
	_actor_disposal_ms = Time.get_ticks_msec()-began
	began = Time.get_ticks_msec()
	if replace_wardrobe: _variation_materials.clear()
	_background_wardrobe_signature = wardrobe
	if not _character_ready or not _animation_valid or _physical_world.is_empty(): return
	for i in range(_backgrounds.size(),desired):
		var definition: Dictionary = _physical_world["backgrounds"][i]
		var prior: Dictionary = saved.get(str(definition["id"]),{})
		var node := _actor.duplicate() as Node3D
		node.name = str(definition["id"])
		add_child(node)
		var skeleton: Skeleton3D = node.find_children("*","Skeleton3D",true,false)[0]
		# The seven empty inspection anchors belong to foreground diagnostics.
		# Actual held/worn equipment sockets are separate and remain untouched.
		SkinSharing.prune_diagnostic_anchors(skeleton)
		SkinSharing.share(node,skeleton)
		var player: AnimationPlayer = node.find_children("*","AnimationPlayer",true,false)[0]
		var animator = VillageAnimator.new()
		var initial_phase := float(prior["phase"]) if not prior.is_empty() else (fmod(float(i)*.381966,1.0) if _expanded() else float(i)/3)
		animator.bind(player,_appearance_catalog["animations"],initial_phase,str(prior.get("state","idle")))
		if not animator.configure(_animation_package,skeleton):
			remove_child(node)
			node.queue_free()
			continue
		animator.set_reference_legacy(_legacy_animation)
		animator.set_refinement_enabled(_animator.refinement_enabled)
		animator.set_equipment(_carry())
		if not prior.is_empty(): animator.preserve_carry_blend(str(prior["carry"]),float(prior["carryBlend"]))
		var motion = prior["motion"] if not prior.is_empty() else VillageMotion.new()
		motion.configure(_motion.chunks,_physical_world["demonstrationBounds"])
		if prior.is_empty(): motion.position = Vector3(float(definition["points"][0]["x"]),0,float(definition["points"][0]["z"]))
		else: _background_state_transfers += 1
		node.position = motion.position
		if _expanded(): _vary_actor(node,i)
		var visual := node.find_child("CharacterModel",true,false) as Node3D
		if visual!=null: visual.rotation.y = motion.yaw
		_backgrounds.append({"definition":definition,"node":node,"skeleton":skeleton,"player":player,"animator":animator,"motion":motion,"next":int(prior.get("next",1)),"pause":float(prior.get("pause",float(i%3)*.35 if _expanded() else float(i))),"visual":visual})
		_background_created += 1
	_actor_initialization_ms = Time.get_ticks_msec()-began

func _vary_actor(node: Node3D, index: int) -> void:
	# Bounded four-color material sharing; modular geometry/skin/socket resources
	# remain independent and reusable. This is appearance only, never equipment.
	var colors := [Color("395e49"),Color("7b4140"),Color("5c597e"),Color("94754c")]
	for mesh: MeshInstance3D in node.find_children("*","MeshInstance3D",true,false):
		if not (str(mesh.name).contains("Linen") or str(mesh.name).contains("Trousers")): continue
		for surface in range(mesh.mesh.get_surface_count()):
			var original := mesh.get_active_material(surface)
			if not original is BaseMaterial3D: continue
			var key := str(original.get_instance_id())+":"+str(index%4)
			if not _variation_materials.has(key) and _variation_materials.size()<64:
				var mat := original.duplicate() as BaseMaterial3D
				mat.albedo_color = colors[index%4]
				_variation_materials[key] = mat
			if _variation_materials.has(key): mesh.set_surface_override_material(surface,_variation_materials[key])

func _physics_process(delta: float) -> void:
	if _animation_valid:
		_animator.set_equipment(_carry())
		_animator.set_turn_rate(angle_difference(_prior_yaw,_motion.yaw)/maxf(.001,delta))
	_prior_yaw = _motion.yaw
	super._physics_process(delta)
	if not _animation_valid or not _physical_valid: return
	var signature := str(_accepted_sequence)+":"+_quality+":"+str(_background_target)
	if signature!=_background_signature and not _appearance_busy:
		_background_signature = signature
		_rebuild_backgrounds()
	_animation_cpu_us = int(_animator.last_step_us)
	_actor_animation_accumulator += delta
	if not _backgrounds.is_empty(): _background_physics_ticks += 1
	for npc: Dictionary in _backgrounds:
		var motion = npc["motion"]
		var node: Node3D = npc["node"]
		node.visible = _can_enter(motion.position)
		if not node.visible: continue
		motion.door_states = _motion.door_states
		var definition: Dictionary = npc["definition"]
		var point: Dictionary = definition["points"][int(npc["next"])]
		var difference := Vector2(float(point["x"])-motion.position.x,float(point["z"])-motion.position.z)
		var direction := Vector2.ZERO
		if float(npc["pause"])>0: npc["pause"] = float(npc["pause"])-delta
		elif difference.length()<.12:
			npc["next"] = (int(npc["next"])+1)%definition["points"].size()
			npc["pause"] = float(definition["pauseSeconds"])
		else: direction = difference.normalized()*float(definition["speedMps"])/1.4
		motion.step(delta,direction,false,{},_can_enter)
		node.position = motion.position
		if npc["visual"]!=null: npc["visual"].rotation.y = motion.yaw

func _process(delta: float) -> void:
	# Coalesce invisible intermediate poses from physics catch-up. Locomotion,
	# collision and foreground animation still run at their original fixed rate.
	# Consume simulated time so browser stalls cannot create extra animation time.
	if _animation_valid and _physical_valid and _actor_animation_accumulator+0.00001>=1.0/float(_profile_for(_quality)["animationHz"]):
		var animation_delta := _actor_animation_accumulator
		_actor_animation_accumulator = 0
		_animation_cpu_us = int(_animator.last_step_us)
		var stepped := 0
		for npc: Dictionary in _backgrounds:
			if not npc["node"].visible: continue
			npc["animator"].set_equipment(_carry())
			npc["animator"].enabled = _animator.enabled
			npc["animator"].step(animation_delta,npc["motion"].gait,npc["motion"].velocity.length())
			_animation_cpu_us += int(npc["animator"].last_step_us)
			if _animator.enabled: stepped += 1
		if stepped>0:
			_background_pose_batches += 1
			_background_pose_steps += stepped
			_background_animation_delta = animation_delta
	super._process(delta)

func _on_host_message(args: Array) -> void:
	if args.size()==1 and args[0] is String:
		var m: Dictionary = JSON.parse_string(args[0])
		if m.get("type")=="host.village" and _initialized:
			if int(m["sequence"])<=_village_sequence: return
			_village_sequence = int(m["sequence"])
			match str(m["action"]):
				"destination":
					if _physical_valid: _request_destination(Vector2(float(m["destination"]["x"]),float(m["destination"]["z"])))
				"cancel": _cancel_navigation()
				"door":
					if _physical_valid: _toggle_door()
				"reload":
					await _load_animation()
					await _sync_physical(true)
				"frame-sample": _frames.clear()
				"backgrounds": _background_target = int(m["backgrounds"])
				"animation-refinement":
					_animator.set_refinement_enabled(bool(m["refinement"]))
					for npc: Dictionary in _backgrounds: npc["animator"].set_refinement_enabled(bool(m["refinement"]))
				"animation-reference":
					_legacy_animation = bool(m["legacy"])
					_animator.set_reference_legacy(_legacy_animation)
					for npc: Dictionary in _backgrounds: npc["animator"].set_reference_legacy(_legacy_animation)
			_emit_metrics()
			return
	super._on_host_message(args)

func _actor_resource_metrics() -> Dictionary:
	var roots: Array[Node3D] = [_actor]
	for npc: Dictionary in _backgrounds: roots.append(npc["node"])
	var meshes: Dictionary = {}
	var materials: Dictionary = {}
	var libraries: Dictionary = {}
	var skin_bindings := 0
	var identities: Array = []
	var visible := 0
	var visible_triangles := 0
	var allocated_triangles := 0
	for root: Node3D in roots:
		var actor_skins: Dictionary = {}
		var rig: Skeleton3D = root.find_children("*","Skeleton3D",true,false)[0]
		var playback: AnimationPlayer = root.find_children("*","AnimationPlayer",true,false)[0]
		identities.append({"actor":str(root.name),"skeleton":str(rig.get_instance_id()),"player":str(playback.get_instance_id()),"phase":fmod(playback.current_animation_position/maxf(.001,playback.current_animation_length),1.0)})
		# Frustum inclusion of a character-center sample, plus actual scene visibility.
		# Not a GPU occlusion query or a count of independently visible pixels.
		var in_view := root.is_visible_in_tree() and _camera.is_position_in_frustum(root.global_position+Vector3(0,.9,0))
		if in_view: visible += 1
		for mesh: MeshInstance3D in root.find_children("*","MeshInstance3D",true,false):
			if mesh.mesh==null: continue
			var enabled := true
			var parent: Node3D = mesh
			while parent!=root:
				if not parent.visible: enabled = false
				parent = parent.get_parent() as Node3D
			if not enabled: continue
			if mesh.skin!=null: actor_skins[mesh.skin.get_instance_id()] = true
			meshes[mesh.mesh.get_instance_id()] = true
			for surface in range(mesh.mesh.get_surface_count()):
				var triangles: int = 0
				if mesh.mesh is ArrayMesh:
					var geometry := mesh.mesh as ArrayMesh
					triangles = geometry.surface_get_array_index_len(surface)/3
					if triangles==0: triangles = geometry.surface_get_array_len(surface)/3
				elif mesh.mesh is PrimitiveMesh:
					triangles = (mesh.mesh as PrimitiveMesh).get_mesh_arrays()[Mesh.ARRAY_INDEX].size()/3
				allocated_triangles += triangles
				if in_view: visible_triangles += triangles
				var mat := mesh.get_active_material(surface)
				if mat!=null: materials[mat.get_instance_id()] = true
		for player: AnimationPlayer in root.find_children("*","AnimationPlayer",true,false):
			for library: StringName in player.get_animation_library_list(): libraries[player.get_animation_library(library).get_instance_id()] = true
		skin_bindings += actor_skins.size()
	return {"visibleActors":visible,"visibleActorTriangles":visible_triangles,"allocatedActorTriangles":allocated_triangles,"uniqueActorMeshes":meshes.size(),"uniqueActorMaterials":materials.size(),"actorLibraries":libraries.size(),"actorSkinBindings":skin_bindings,"actorInstances":identities}

func _emit_physical_metrics() -> void:
	if _physical_world.is_empty() or not _character_ready: return
	var doors: Array = []
	for s: Dictionary in _physical_world["structures"]: doors.append({"id":s["doorId"],"open":bool(_motion.door_states.get(s["doorId"],false))})
	var skeletons := _actor.find_children("*","Skeleton3D",true,false).size()
	var players := _actor.find_children("*","AnimationPlayer",true,false).size()
	var positions: Array = []
	for npc: Dictionary in _backgrounds:
		skeletons += npc["node"].find_children("*","Skeleton3D",true,false).size()
		players += npc["node"].find_children("*","AnimationPlayer",true,false).size()
		var p: Vector3 = npc["motion"].position
		positions.append({"id":npc["definition"]["id"],"position":[p.x,p.y,p.z],"gait":npc["motion"].gait})
	var resource_metrics := _actor_resource_metrics()
	_send({"type":"client.village-metrics","metrics":{"presentationVersion":"0.0.1","authority":"local-presentation-only","valid":_physical_valid,"worldHash":_physical_hash,"worldRevision":int(_physical_world["revision"]),"physicalChunks":_motion.chunks.size(),"physicalCache":_physical_cache.size(),"adapterCreations":_adapter_created,"adapterDisposals":_adapter_disposed,"floorId":_motion.floor_id,"interiorId":_interior_id,"interiorTransitions":_interior_transitions,"doors":doors,"navigationState":_nav_state,"destination":null if _destination==null else [_destination.x,_destination.y],"remainingWaypoints":_path.size(),"navigationExpanded":_nav.expanded,"navigationLastUs":_nav.last_us,"collisionLastUs":_motion.last_us,"collisionPeakUs":_motion.peak_us,"supportTriangles":_support_triangles,"sceneNodes":int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT)),"nativePhysicsBodies":0,"shadowPolicy":"directional-and-contact" if _quality=="standard" else "contact-only","actors":1+_backgrounds.size(),"actorSkeletons":skeletons,"actorPlayers":players,"actorCreations":_background_created,"actorDisposals":_background_disposed,"backgroundPositions":positions,"animationReference":"legacy" if _legacy_animation else "natural","animationReady":_animation_valid,"animationState":_animator.state,"carry":_carry(),"actorInstances":resource_metrics["actorInstances"],"frameSampleCount":_frames.size(),"visibleActors":resource_metrics["visibleActors"],"visibleActorTriangles":resource_metrics["visibleActorTriangles"],"allocatedActorTriangles":resource_metrics["allocatedActorTriangles"],"uniqueActorMeshes":resource_metrics["uniqueActorMeshes"],"uniqueActorMaterials":resource_metrics["uniqueActorMaterials"],"actorLibraries":resource_metrics["actorLibraries"],"actorSkinBindings":resource_metrics["actorSkinBindings"],"actorInitializationMs":_actor_initialization_ms,"actorDisposalMs":_actor_disposal_ms,"backgroundStateTransfers":_background_state_transfers,"backgroundPhysicsTicks":_background_physics_ticks,"backgroundPoseBatches":_background_pose_batches,"backgroundPoseSteps":_background_pose_steps,"backgroundAnimationDelta":_background_animation_delta,"animationStepHz":int(_profile_for(_quality)["animationHz"]),"animationRefinement":_animator.refinement_enabled,"animationCpuUs":_animation_cpu_us,"physicalLoadMs":_physical_load_ms,"sequence":_village_sequence}})
