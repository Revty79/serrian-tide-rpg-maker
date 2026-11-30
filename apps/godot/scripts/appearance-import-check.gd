extends SceneTree

func _initialize() -> void:
	call_deferred("_run")

func _load_model(path: String) -> Node3D:
	var document := GLTFDocument.new()
	var state := GLTFState.new()
	assert(document.append_from_buffer(FileAccess.get_file_as_bytes(path), "", state, GLTFDocument.IMPORT_FLAG_USE_NAMED_SKIN_BINDS) == OK)
	return document.generate_scene(state)

func _check_bindings(group: Node3D, skeleton: Skeleton3D) -> void:
	for mesh: MeshInstance3D in group.find_children("*", "MeshInstance3D", true, false):
		if mesh.skin != null:
			assert(mesh.get_node(mesh.skeleton) == skeleton)
			for bind in range(mesh.skin.get_bind_count()):
				assert(skeleton.find_bone(mesh.skin.get_bind_name(bind)) >= 0)

func _check_attachment(item: Dictionary, skeleton: Skeleton3D) -> void:
	var node: Node3D = item["node"]
	var expected := skeleton.global_transform * skeleton.get_bone_global_pose(skeleton.find_bone(item["bone"])) * node.transform
	assert(node.global_position.distance_to(expected.origin) < .005)
	assert(node.global_transform.basis.get_rotation_quaternion().angle_to(expected.basis.get_rotation_quaternion()) < .01)

func _run() -> void:
	var args := OS.get_cmdline_user_args()
	assert(args.size() == 2)
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(args[0]))
	var catalog: Dictionary = data["catalog"]
	var renderer = load("res://scripts/appearance-preview.gd").new()
	var models := 0
	for resource: Dictionary in catalog["resources"]:
		for variant: Dictionary in resource["variants"]:
			var model := _load_model(args[1].path_join(variant["file"]))
			assert(model != null and renderer._validate_native(model, renderer._descriptor(catalog, resource), variant))
			assert(renderer._verify_mesh_names(model, resource))
			models += 1
			model.free()
	var plans := 0
	for quality in ["standard", "low"]:
		for base_resource: Dictionary in catalog["resources"]:
			if base_resource["kind"] != "base": continue
			var body_id: String = base_resource["assetId"]
			var scenes: Dictionary = {}
			var base: Node3D
			for resource: Dictionary in catalog["resources"]:
				if not resource["fitBodies"].has(body_id): continue
				var variant: Dictionary = renderer._fitted_variant(resource, quality, body_id)
				var model := _load_model(args[1].path_join(variant["file"]))
				if resource["kind"] == "base": base = model
				else:
					var packed := PackedScene.new()
					assert(packed.pack(model) == OK)
					scenes[resource["assetId"]] = packed
					model.free()
			get_root().add_child(base)
			var skeleton: Skeleton3D = base.find_children("*", "Skeleton3D", true, false)[0]
			var player: AnimationPlayer = base.find_children("*", "AnimationPlayer", true, false)[0]
			var body: Dictionary = renderer._build_body(skeleton, base, base_resource)
			assert(not body.is_empty())
			for source: MeshInstance3D in body["sources"]:
				source.get_parent().remove_child(source)
				source.free()
			var body_group: Node3D = body["group"]
			body_group.visible = true
			_check_bindings(body_group, skeleton)
			renderer._skeleton = skeleton
			renderer._replace_anchors(catalog)
			assert(renderer._anchor_nodes.size() == 7)
			player.callback_mode_process = AnimationMixer.ANIMATION_CALLBACK_MODE_PROCESS_MANUAL
			for plan: Dictionary in data["plans"]:
				if plan["selection"]["body"] != body_id: continue
				var built: Dictionary = renderer._build_components(skeleton, {"plan": plan, "scenes": scenes}, catalog)
				assert(not built.is_empty())
				var group: Node3D = built["group"]
				group.visible = true
				assert(base.find_children("*", "Skeleton3D", true, false).size() == 1)
				assert(base.find_children("*", "AnimationPlayer", true, false).size() == 1)
				_check_bindings(group, skeleton)
				player.play("Walk")
				player.advance(.23)
				skeleton.force_update_all_bone_transforms()
				await process_frame
				await process_frame
				for item: Dictionary in built["sockets"]: _check_attachment(item, skeleton)
				for item: Dictionary in renderer._anchor_nodes: _check_attachment(item, skeleton)
				group.free()
				plans += 1
			base.free()
			renderer._anchor_group = null
			renderer._anchor_nodes.clear()
			print("Native fitted assembly passed: ", body_id, "/", quality, "; shared named Skin, seven anchors and animated prop orientation")
	renderer.free()
	print("Native appearance import passed: ", models, " registered files; ", plans, " resolved body/quality/preset plans")
	quit()
