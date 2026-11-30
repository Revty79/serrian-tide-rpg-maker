extends SceneTree

const Natural = preload("res://scripts/village-animation.gd")
const Legacy = preload("res://scripts/character-animation.gd")
var _checks := 0
var _samples := 0
var _minimum_sole := INF
var _maximum_sole := -INF
var _carry_samples := 0

func require(value: bool, message: String) -> void:
	if not value:
		push_error(message)
		quit(1)
		assert(value,message)
	_checks += 1

func _initialize() -> void:
	call_deferred("_run")

func _load_model(path: String) -> Node3D:
	var document := GLTFDocument.new()
	var state := GLTFState.new()
	if document.append_from_file(path,state) != OK: return null
	return document.generate_scene(state)

func _finite_pose(skeleton: Skeleton3D) -> bool:
	for i in range(skeleton.get_bone_count()):
		var pose := skeleton.get_bone_global_pose(i)
		if not pose.origin.is_finite() or not pose.basis.is_finite() or pose.origin.length()>4 or absf(pose.basis.determinant()-1)>.005: return false
	return true

func _sole(skeleton: Skeleton3D, side: String) -> float:
	var ankle := skeleton.find_bone("foot_"+side)
	var ball := skeleton.find_bone("ball_"+side)
	return minf(skeleton.get_bone_global_pose(ankle).origin.y-skeleton.get_bone_global_rest(ankle).origin.y,skeleton.get_bone_global_pose(ball).origin.y-skeleton.get_bone_global_rest(ball).origin.y)

func _carry_sample(adapter, skeleton: Skeleton3D, gait: String, at_phase: float, equipment: String, blend: float) -> Array[Dictionary]:
	# Reset the authored pose before each sample. Hold the same phase and carry
	# blend so this regression isolates hand occupancy, not time or smoothing.
	adapter.player.stop()
	adapter._reset_pose()
	adapter.player.clear_caches()
	adapter.player.play(adapter.clips[gait])
	adapter.player.seek(at_phase*adapter.player.current_animation_length,true)
	adapter.player.advance(0)
	adapter.set_equipment(equipment)
	adapter._carry_amount = blend
	adapter._apply_carry(0)
	require(absf(adapter.phase()-at_phase)<.00001,"Carry sampling changed the matched source phase")
	var poses: Array[Dictionary] = []
	for i in range(skeleton.get_bone_count()):
		poses.append({"rotation":skeleton.get_bone_pose_rotation(i),"position":skeleton.get_bone_pose_position(i),"global":skeleton.get_bone_global_pose(i)})
	_carry_samples += 1
	return poses

func _carry_equal(a: Dictionary, b: Dictionary) -> bool:
	var a_global: Transform3D = a["global"]
	var b_global: Transform3D = b["global"]
	return absf(Quaternion(a["rotation"]).normalized().dot(Quaternion(b["rotation"]).normalized()))>.999999 and Vector3(a["position"]).distance_to(Vector3(b["position"]))<.00001 and a_global.origin.distance_to(b_global.origin)<.00001 and a_global.basis.x.distance_to(b_global.basis.x)<.00001 and a_global.basis.y.distance_to(b_global.basis.y)<.00001 and a_global.basis.z.distance_to(b_global.basis.z)<.00001

func _check_carry_independence(adapter, skeleton: Skeleton3D, fit: String) -> bool:
	var distinct_right_poses := false
	for gait: String in ["idle","walk","run"]:
		for at_phase: float in [0.0,.17,.35,.63,.91]:
			for blend: float in [.25,1.0]:
				var shield := _carry_sample(adapter,skeleton,gait,at_phase,"shield",blend)
				var sword_shield := _carry_sample(adapter,skeleton,gait,at_phase,"sword-shield",blend)
				var staff_shield := _carry_sample(adapter,skeleton,gait,at_phase,"staff-shield",blend)
				var staff := _carry_sample(adapter,skeleton,gait,at_phase,"staff",blend)
				for i in range(skeleton.get_bone_count()):
					var bone_name := str(skeleton.get_bone_name(i))
					var context := "%s %s phase %.2f blend %.2f bone %s" % [fit,gait,at_phase,blend,bone_name]
					if not bone_name.ends_with("_r"):
						if not _carry_equal(shield[i],sword_shield[i]):
							require(false,"Right-hand sword changed shield-side/body pose: "+context)
							return false
						require(true,"Shield-side sword independence")
						if not _carry_equal(shield[i],staff_shield[i]):
							require(false,"Right-hand staff changed shield-side/body pose: "+context)
							return false
						require(true,"Shield-side staff independence")
					else:
						if not _carry_equal(staff[i],staff_shield[i]):
							require(false,"Left-hand shield changed staff-side pose: "+context)
							return false
						require(true,"Staff-side shield independence")
					if bone_name=="upperarm_r" and absf(Quaternion(sword_shield[i]["rotation"]).dot(Quaternion(staff_shield[i]["rotation"])))<.9999:
						distinct_right_poses = true
	require(distinct_right_poses,"Carry regression lost distinct sword/staff right-arm poses: "+fit)
	adapter.set_equipment("unarmed")
	adapter._carry_amount = 0
	print("Matched carry-side independence passed: ",fit,";3 gaits;5 phases;2 carry blends;4 equipment modes")
	return true

func _run() -> void:
	var args := OS.get_cmdline_user_args()
	require(args.size()==1 or args.size()==3,"Supply assets directory and optional --package path")
	var assets: String = args[0]
	var package_path: String = args[2] if args.size()==3 else assets.path_join("runtime/animation/village-motion-r1.json")
	var package_text := FileAccess.get_file_as_string(package_path)
	var package: Dictionary = JSON.parse_string(package_text)
	var report_path := package_path.get_base_dir().path_join("preparation-report.json") if args.size()==3 else assets.path_join("source/animation/preparation-report.json")
	var preparation: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(report_path))
	require(preparation.get("packageSha256","")==package_text.sha256_text(),"Posture evidence differs from the checked package")
	require(preparation.has("torsoRestCorrection") and float(preparation["torsoRestCorrection"]["angleDegrees"])<=15,"Missing bounded torso-rest correction evidence")
	var catalog: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(assets.path_join("manifests/appearance.json")))
	require(not package.is_empty() and package["clips"].size()==3,"Missing prepared movement package")
	for body: String in ["serrian.appearance.body","serrian.appearance.body-female"]:
		var resource: Dictionary = {}
		for candidate: Dictionary in catalog["resources"]:
			if candidate["assetId"]==body: resource=candidate
		for quality: String in ["standard","low"]:
			var variant: Dictionary = {}
			for candidate: Dictionary in resource["variants"]:
				if candidate["quality"]==quality: variant=candidate
			var path := assets.path_join("runtime/appearance").path_join(variant["file"])
			var model := _load_model(path)
			require(model != null,"Registered base GLB import failed")
			root.add_child(model)
			var skeleton: Skeleton3D = model.find_children("*","Skeleton3D",true,false)[0]
			var player: AnimationPlayer = model.find_children("*","AnimationPlayer",true,false)[0]
			var adapter := Natural.new()
			require(adapter.configure(package,skeleton),"Prepared package does not match unchanged rest rig")
			adapter.bind(player,catalog["animations"],0,"idle")
			require(player.get_animation_library_list().size()==2,"Animation installation added duplicate libraries")
			for repeat in range(3): require(adapter.configure(package,skeleton),"Repeated configuration failed")
			require(player.get_animation_library_list().size()==2,"Repeated configuration leaked clip libraries")
			var altered: Dictionary = package.duplicate(true)
			altered["rig"][2]["translation"][1] += .02
			require(not adapter.configure(altered,skeleton),"Incompatible rest rig was accepted")
			var shoulder_samples: Array[Quaternion] = []
			var hip_samples: Array[Quaternion] = []
			for gait: String in ["idle","walk","run"]:
				adapter.player.play(adapter.clips[gait])
				adapter.player.seek(0,true)
				adapter.player.advance(0)
				var vector := skeleton.get_bone_global_pose(skeleton.find_bone("head")).origin-skeleton.get_bone_global_pose(skeleton.find_bone("pelvis")).origin
				var lean := rad_to_deg(atan2(vector.z,vector.y))
				var expected: Dictionary = {}
				for observation: Dictionary in preparation["torsoRestCorrection"]["observations"]:
					if observation["state"]==gait and float(observation["phase"])==0: expected=observation
				require(not expected.is_empty() and absf(lean-float(expected["correctedLeanDegrees"]))<.05,"Native torso posture differs from independent preparation measurements")
				require(absf(lean-float(expected["sourceLeanDegrees"]))<absf(float(expected["priorRetargetLeanDegrees"])-float(expected["sourceLeanDegrees"])),"Torso rest correction did not reduce excess source-relative lean")
			if not _check_carry_independence(adapter,skeleton,body+"/"+quality): return
			adapter.player.play(adapter.clips["idle"])
			adapter.player.seek(0,true)
			adapter.player.advance(0)
			for equipment: String in ["unarmed","sword","shield","sword-shield","staff","staff-shield"]:
				adapter.set_equipment(equipment)
				for gait: String in ["idle","walk","run"]:
					for frame in range(90):
						adapter.set_turn_rate(sin(frame*.05)*2)
						adapter.step(1.0/30,gait,0 if gait=="idle" else (1.4 if gait=="walk" else 3.2))
						require(_finite_pose(skeleton),"Animation/carry/transition produced a nonfinite or stretched pose")
						var sole_y := minf(_sole(skeleton,"l"),_sole(skeleton,"r"))
						_minimum_sole = minf(_minimum_sole,sole_y)
						_maximum_sole = maxf(_maximum_sole,sole_y)
						_samples += 1
						if equipment=="unarmed" and gait=="walk":
							shoulder_samples.append(skeleton.get_bone_pose_rotation(skeleton.find_bone("clavicle_l")))
							hip_samples.append(skeleton.get_bone_pose_rotation(skeleton.find_bone("pelvis")))
					require(str(player.current_animation).begins_with("v006_"),"Natural mode did not use retargeted clips")
					require(adapter.last_step_us>=0,"Animation CPU observation invalid")
			require(shoulder_samples.any(func(value: Quaternion) -> bool: return absf(value.dot(shoulder_samples[0]))<.9999),"Authored shoulder motion was lost")
			require(hip_samples.any(func(value: Quaternion) -> bool: return absf(value.dot(hip_samples[0]))<.9999),"Authored hip weight transfer was lost")
			adapter.set_reference_legacy(true)
			adapter.player.play("Walk")
			adapter.player.seek(adapter.player.get_animation("Walk").length*.35,true)
			adapter.player.advance(0)
			var original := _load_model(path)
			root.add_child(original)
			var old_skeleton: Skeleton3D = original.find_children("*","Skeleton3D",true,false)[0]
			var old_player: AnimationPlayer = original.find_children("*","AnimationPlayer",true,false)[0]
			var legacy := Legacy.new()
			legacy.bind(old_player,catalog["animations"],.35,"walk")
			for i in range(skeleton.get_bone_count()):
				var old_index := old_skeleton.find_bone(skeleton.get_bone_name(i))
				require(skeleton.get_bone_pose_position(i).distance_to(old_skeleton.get_bone_pose_position(old_index))<.0001 and absf(skeleton.get_bone_pose_rotation(i).dot(old_skeleton.get_bone_pose_rotation(old_index)))>.99999,"Legacy reference differs from independent original animator")
			original.free()
			adapter.set_reference_legacy(false)
			require(str(adapter.player.current_animation).begins_with("v006_"),"Natural mode did not restore after legacy comparison")
			print("Native authored animation passed: ",body,"/",quality,";53 unchanged rest bones;6 carry modes;3 gaits;legacy pose parity")
			model.free()
	require(_minimum_sole>-.0001,"Blended pose penetrated the prepared flat-ground sole landmarks")
	print("Native animation checks passed: ",_checks," assertions;",_samples," actual stepped pose samples;",_carry_samples," matched carry pose samples;estimated sole range ",_minimum_sole," to ",_maximum_sole,"m. No GPU/artistic acceptance claim.")
	quit(0)
