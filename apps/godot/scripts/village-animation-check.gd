extends SceneTree

const Natural = preload("res://scripts/village-animation.gd")
const Legacy = preload("res://scripts/character-animation.gd")
var _checks := 0
var _failures := 0
var _samples := 0
var _minimum_sole := INF
var _maximum_sole := -INF
var _carry_samples := 0
var _refinement_samples := 0
var _coarse_checks := 0
var _coarse_samples := 0
var _coarse_transitions := 0
var _coarse_minimum_sole := INF
var _coarse_maximum_sole := -INF

func coarse_require(value: bool, message: String) -> bool:
	if not value:
		_failures += 1
		push_error(message)
		quit(1)
		return false
	_coarse_checks += 1
	return true

func require(value: bool, message: String) -> void:
	if not value:
		_failures += 1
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

func _carry_sample(adapter, skeleton: Skeleton3D, gait: String, at_phase: float, equipment: String, blend: float, refinement_sample: bool = false) -> Array[Dictionary]:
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
	if refinement_sample: _refinement_samples += 1
	else: _carry_samples += 1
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

func _refinement_invariants(before: Array[Dictionary], after: Array[Dictionary], skeleton: Skeleton3D, blend: float, context: String) -> bool:
	var hand := skeleton.find_bone("hand_l")
	var local_invariants := true
	var global_invariants := true
	for i in range(skeleton.get_bone_count()):
		var name_id := str(skeleton.get_bone_name(i))
		var position_error := Vector3(before[i]["position"]).distance_to(Vector3(after[i]["position"]))
		var rotation_cosine := absf(Quaternion(before[i]["rotation"]).normalized().dot(Quaternion(after[i]["rotation"]).normalized()))
		local_invariants = local_invariants and position_error<.00001
		if i != hand:
			local_invariants = local_invariants and rotation_cosine>.999999
		if position_error>=.00001 or (i != hand and rotation_cosine<=.999999):
			print("Refinement local invariant diagnostic: ",context,"/",name_id,";position error ",position_error,";rotation cosine ",rotation_cosine)
		# Only the occupied wrist and its attached finger descendants may move.
		var left_finger := name_id.ends_with("_l") and (name_id.begins_with("index_") or name_id.begins_with("middle_") or name_id.begins_with("pinky_") or name_id.begins_with("ring_") or name_id.begins_with("thumb_"))
		if i != hand and not left_finger:
			var same_global := _carry_equal(before[i],after[i])
			global_invariants = global_invariants and same_global
			if not same_global:
				var old_global: Transform3D = before[i]["global"]
				var new_global: Transform3D = after[i]["global"]
				print("Refinement global invariant diagnostic: ",context,"/",name_id,";origin error ",old_global.origin.distance_to(new_global.origin),";basis axis errors ",old_global.basis.x.distance_to(new_global.basis.x),"/",old_global.basis.y.distance_to(new_global.basis.y),"/",old_global.basis.z.distance_to(new_global.basis.z))
	if not local_invariants or not global_invariants:
		require(false,"Shield wrist refinement changed unoccupied joints/body/legs: "+context)
		return false
	require(true,"Shield wrist refinement preserved other local/global joints")
	var old_hand: Transform3D = before[hand]["global"]
	var new_hand: Transform3D = after[hand]["global"]
	if old_hand.origin.distance_to(new_hand.origin)>.00001:
		require(false,"Shield wrist refinement translated the attachment origin: "+context)
		return false
	require(true,"Shield wrist refinement preserved hand origin")
	var cosine := absf(Quaternion(before[hand]["rotation"]).normalized().dot(Quaternion(after[hand]["rotation"]).normalized()))
	var angle := rad_to_deg(2*acos(clampf(cosine,0,1)))
	if absf(angle-42.75*blend)>.08:
		require(false,"Shield wrist refinement exceeded its independently derived angle bound: "+context)
		return false
	require(true,"Shield wrist rotation matches bounded carry influence")
	return true

func _check_shield_refinement(adapter, skeleton: Skeleton3D, catalog: Dictionary, assets: String, quality: String, fit: String) -> bool:
	var checks_before := _checks
	var samples_before := _refinement_samples
	var shield: Dictionary = {}
	for resource: Dictionary in catalog["resources"]:
		if resource["assetId"]=="serrian.appearance.shield": shield=resource
	var variant: Dictionary = {}
	for candidate: Dictionary in shield["variants"]:
		if candidate["quality"]==quality: variant=candidate
	var model := _load_model(assets.path_join("runtime/appearance").path_join(variant["file"]))
	if model == null:
		require(false,"Registered shield GLB failed native import: "+fit)
		return false
	var source: MeshInstance3D = model.find_children("*","MeshInstance3D",true,false)[0]
	var extent := source.mesh.get_aabb().size
	# Derive the plane normal from the actual mesh's thinnest dimension. The
	# comparison never reads the adapter's correction quaternion or shader data.
	var axes := [Vector3.RIGHT,Vector3.UP,Vector3.BACK]
	var normal_axis := 0
	for axis in range(1,3):
		if extent[axis]<extent[normal_axis]: normal_axis=axis
	if normal_axis != 2 or extent.distance_to(Vector3(.47,.60,.035))>.0001:
		model.free()
		require(false,"Shield calibration geometry no longer matches reviewed immutable prop: "+fit)
		return false
	require(true,"Shield normal derived from actual registered geometry")
	var socket: Dictionary = shield["attachment"]["sockets"][0]
	var socket_values: Array = socket["rotation"]
	var socket_rotation := Quaternion(float(socket_values[0]),float(socket_values[1]),float(socket_values[2]),float(socket_values[3]))
	var hand := skeleton.find_bone(str(socket["bone"]))
	var frame := Basis(socket_rotation)*skeleton.get_bone_global_rest(hand).basis.inverse()*source.transform.basis
	var plane_normal: Vector3 = axes[normal_axis]
	var correction_from_geometry := (frame*Basis(Vector3.RIGHT,deg_to_rad(45))*frame.inverse()).get_rotation_quaternion()
	var predictions := {"idle":[46.772,48.165,4.516,6.104],"walk":[44.935,55.163,5.699,13.993],"run":[44.338,53.161,7.386,11.684]}
	for gait: String in ["idle","walk","run"]:
		var definition: Dictionary = adapter._definitions[gait]
		var old_total := 0.0
		var new_total := 0.0
		var old_maximum := 0.0
		var new_maximum := 0.0
		var count: int = definition["times"].size()-1
		for sample_index in range(count):
			var at_phase := float(definition["times"][sample_index])/float(definition["durationSeconds"])
			adapter.set_refinement_enabled(false)
			var before := _carry_sample(adapter,skeleton,gait,at_phase,"shield",1,true)
			adapter.set_refinement_enabled(true)
			var after := _carry_sample(adapter,skeleton,gait,at_phase,"shield",1,true)
			if not _refinement_invariants(before,after,skeleton,1,fit+"/"+gait):
				model.free()
				return false
			var old_hand: Transform3D = before[hand]["global"]
			var new_hand: Transform3D = after[hand]["global"]
			var old_normal := (old_hand.basis*frame*plane_normal).normalized()
			var new_normal := (new_hand.basis*frame*plane_normal).normalized()
			var old_tilt := rad_to_deg(asin(clampf(absf(old_normal.dot(Vector3.UP)),0,1)))
			var new_tilt := rad_to_deg(asin(clampf(absf(new_normal.dot(Vector3.UP)),0,1)))
			old_total += old_tilt
			new_total += new_tilt
			old_maximum = maxf(old_maximum,old_tilt)
			new_maximum = maxf(new_maximum,new_tilt)
			# An independent basis conjugation must predict the actual wrist pose.
			var expected_hand := Quaternion(before[hand]["rotation"])*Quaternion.IDENTITY.slerp(correction_from_geometry,.95)
			require(absf(expected_hand.normalized().dot(Quaternion(after[hand]["rotation"]).normalized()))>.999999,"Native wrist differs from geometry-derived rotation")
			if not new_tilt<old_tilt or not _finite_pose(skeleton):
				model.free()
				require(false,"Shield refinement failed visible plane-orientation/finite-pose check: "+fit+"/"+gait)
				return false
			require(true,"Shield plane tilt decreased in actual native pose")
		var actual := [old_total/count,old_maximum,new_total/count,new_maximum]
		var expected: Array = predictions[gait]
		for i in range(4): require(absf(float(actual[i])-float(expected[i]))<.05,"Native shield tilt differs from independent offline prediction")
		print("Shield plane tilt ",fit,"/",gait,";samples ",count,";before mean/max ",actual[0],"/",actual[1],";refined mean/max ",actual[2],"/",actual[3]," degrees from vertical")
		for at_phase: float in [0.0,.17,.35,.63,.91]:
			for blend: float in [.25,.75]:
				for equipment: String in ["shield","sword-shield","staff-shield"]:
					adapter.set_refinement_enabled(false)
					var before := _carry_sample(adapter,skeleton,gait,at_phase,equipment,blend,true)
					adapter.set_refinement_enabled(true)
					var after := _carry_sample(adapter,skeleton,gait,at_phase,equipment,blend,true)
					if not _refinement_invariants(before,after,skeleton,blend,fit+"/"+gait+"/"+equipment):
						model.free()
						return false
		for at_phase: float in [0.0,.35,.7]:
			for equipment: String in ["unarmed","sword","staff"]:
				adapter.set_refinement_enabled(false)
				var before := _carry_sample(adapter,skeleton,gait,at_phase,equipment,1,true)
				adapter.set_refinement_enabled(true)
				var after := _carry_sample(adapter,skeleton,gait,at_phase,equipment,1,true)
				var unchanged := true
				for i in range(skeleton.get_bone_count()): unchanged = unchanged and _carry_equal(before[i],after[i])
				if not unchanged:
					model.free()
					require(false,"Refinement changed an unoccupied shield side: "+fit+"/"+gait+"/"+equipment)
					return false
				require(true,"Refinement leaves unoccupied shield side exact")
	adapter.set_refinement_enabled(true)
	adapter.set_equipment("unarmed")
	adapter._carry_amount = 0
	model.free()
	print("Native shield refinement passed: ",fit,";",_checks-checks_before," new assertions;",_refinement_samples-samples_before," matched refinement samples. Wrist/grip/head clearance acceptance Pending.")
	return true

func _check_coarse_delta(adapter, skeleton: Skeleton3D, package: Dictionary, fit: String) -> bool:
	var checks_before := _coarse_checks
	var samples_before := _coarse_samples
	var transitions_before := _coarse_transitions
	# These deltas represent accumulated 60 Hz physics time: 2, 4, 6 or 8 ticks.
	# The fifth schedule alternates budgets rather than assuming a fixed render FPS.
	var schedules := [[1.0/30],[1.0/15],[1.0/10],[2.0/15],[1.0/30,1.0/15,1.0/10,2.0/15]]
	var sequence: Array[String] = ["idle","walk","run","walk","idle","run","idle"]
	for equipment: String in ["unarmed","sword","shield","sword-shield","staff","staff-shield"]:
		for schedule_index in range(schedules.size()):
			var schedule: Array = schedules[schedule_index]
			adapter.state = "idle"
			adapter._activate(.17)
			adapter._previous_speed = 0
			adapter.set_refinement_enabled(true)
			adapter.set_equipment(equipment)
			if not coarse_require(adapter._matches_rig(package,skeleton),"Coarse-delta playback changed immutable rest bindings: "+fit): return false
			var sample_clock := 0
			for gait: String in sequence:
				for frame in range(8):
					var delta := float(schedule[sample_clock%schedule.size()])
					var speed := 0.0 if gait=="idle" else (1.4 if gait=="walk" else 3.2)
					var previous: String = adapter.state
					var initial_phase: float = adapter.phase()
					if gait != previous:
						_coarse_transitions += 1
						if previous=="idle" or gait=="idle": initial_phase=0
					var definition: Dictionary = adapter._definitions[gait]
					var rate := 1.0 if gait=="idle" else clampf(speed/maxf(.1,float(definition["nominalSpeedMps"])),.05,2.2)
					var expected_phase := fposmod(initial_phase+delta*rate/float(definition["durationSeconds"]),1.0)
					# Exercise occupied-hand removal/reapplication while the gait continues.
					if frame==3: adapter.set_equipment("unarmed")
					if frame==4: adapter.set_equipment(equipment)
					adapter.set_turn_rate(sin(sample_clock*.23)*2)
					adapter.step(delta,gait,speed)
					var sole_y := minf(_sole(skeleton,"l"),_sole(skeleton,"r"))
					_coarse_minimum_sole = minf(_coarse_minimum_sole,sole_y)
					_coarse_maximum_sole = maxf(_coarse_maximum_sole,sole_y)
					var context := "%s/%s schedule %d gait %s frame %d delta %.8f" % [fit,equipment,schedule_index,gait,frame,delta]
					if not coarse_require(_finite_pose(skeleton),"Coarse accumulated delta produced a nonfinite/stretched pose: "+context): return false
					if not coarse_require(sole_y>-.0001,"Coarse accumulated delta penetrated sole plane: "+context+";sole "+str(sole_y)+";correction "+str(adapter._ground_correction)): return false
					if not coarse_require(absf(wrapf(adapter.phase()-expected_phase,-.5,.5))<.0001,"Coarse accumulated delta lost animation time: "+context+";actual "+str(adapter.phase())+";expected "+str(expected_phase)): return false
					if not coarse_require(is_finite(adapter._ground_correction) and adapter._ground_correction>=0 and adapter._ground_correction<=.0600001,"Coarse accumulated delta exceeded existing visual correction bound: "+context): return false
					if not coarse_require(adapter.state==gait and str(adapter.player.current_animation)==str(adapter.clips[gait]),"Coarse accumulated delta selected wrong authored gait: "+context): return false
					_coarse_samples += 1
					sample_clock += 1
	adapter.set_turn_rate(0)
	adapter.set_equipment("unarmed")
	print("Native accumulated-delta checks passed: ",fit,";",_coarse_checks-checks_before," separate assertions;",_coarse_samples-samples_before," posed samples;",_coarse_transitions-transitions_before," gait transitions;four fixed plus alternating physics-delta budgets;strict original sole tolerance.")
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
			if not _check_shield_refinement(adapter,skeleton,catalog,assets,quality,body+"/"+quality): return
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
			if not _check_coarse_delta(adapter,skeleton,package,body+"/"+quality): return
			model.free()
	require(_minimum_sole>-.0001,"Blended pose penetrated the prepared flat-ground sole landmarks")
	print("Native animation checks passed: ",_checks," assertions;",_samples," actual stepped pose samples;",_carry_samples," matched carry pose samples;",_refinement_samples," matched shield refinement samples;estimated sole range ",_minimum_sole," to ",_maximum_sole,"m. No GPU/artistic acceptance claim.")
	print("Additional accumulated-delta validation: ",_coarse_checks," separate assertions;",_coarse_samples," posed samples;",_coarse_transitions," gait transitions;estimated sole range ",_coarse_minimum_sole," to ",_coarse_maximum_sole,"m. This does not establish browser CPU improvement.")
	quit(0 if _failures==0 else 1)
