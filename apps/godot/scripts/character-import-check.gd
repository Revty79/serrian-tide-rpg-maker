extends SceneTree

func _initialize() -> void:
	var paths := OS.get_cmdline_user_args()
	if paths.is_empty():
		push_error("Supply registered character GLB paths")
		quit(1)
		return
	for path: String in paths:
		var document := GLTFDocument.new()
		var state := GLTFState.new()
		var error := document.append_from_buffer(FileAccess.get_file_as_bytes(path), "", state, GLTFDocument.IMPORT_FLAG_USE_NAMED_SKIN_BINDS)
		if error != OK:
			push_error("Native character GLB import failed")
			quit(1)
			return
		var model := document.generate_scene(state)
		get_root().add_child(model)
		var skeletons := model.find_children("*", "Skeleton3D", true, false)
		var players := model.find_children("*", "AnimationPlayer", true, false)
		if skeletons.size() != 1 or players.size() != 1 or (skeletons[0] as Skeleton3D).get_bone_count() != 53:
			push_error("Unexpected native rig/player structure")
			quit(1)
			return
		var skeleton: Skeleton3D = skeletons[0]
		var player: AnimationPlayer = players[0]
		for clip in ["Idle", "Walk", "Run"]:
			if not player.has_animation(clip):
				push_error("Missing native skeletal clip")
				quit(1)
				return
			player.get_animation(clip).loop_mode = Animation.LOOP_LINEAR
		player.play("Idle")
		player.advance(0.0)
		var before := skeleton.get_bone_pose_rotation(skeleton.find_bone("thigh_l"))
		player.play("Walk")
		player.advance(0.23)
		var after := skeleton.get_bone_pose_rotation(skeleton.find_bone("thigh_l"))
		if before.angle_to(after) < .01:
			push_error("Native walk clip did not move the leg bone")
			quit(1)
			return
		print("Native GLB/skin/53-bone/Idle-Walk-Run check passed: ", path.get_file())
		model.free()
	quit(0)
