extends "res://scripts/character-animation.gd"

# Presentation only. Authored CC0 motion, shared immutable animation resources,
# bounded carry-pose blends and lean; never movement permission or RPG timing.
# Profile-specific +45 degree shield model-X calibration, conjugated through
# the unchanged hand socket/rest frame. Existing .95 hand blend bounds the
# additive wrist rotation to 42.75 degrees. See ANIMATION-V0.0.7.md.
const SHIELD_CARRY_FRAME := Quaternion(-.1370503478,-.0520833405,-.3534842814,.9238795325)
static var _libraries: Dictionary = {}
var refinement_enabled := true
var _package: Dictionary = {}
var _skeleton: Skeleton3D
var _legacy_clips: Dictionary = {}
var _definitions: Dictionary = {}
var _carry_poses: Dictionary = {}
var _library_name := ""
var _equipment := "unarmed"
var _carry_amount := 0.0
var _reference_legacy := false
var _ready := false
var _turn_rate := 0.0
var _lean_roll := 0.0
var _lean_pitch := 0.0
var _previous_speed := 0.0
var _transition := "steady"
var _blend_remaining := 0.0
var last_step_us := 0
var _peak_step_us := 0
var _foot_landmarks: Array[Dictionary] = []
var _ground_correction := 0.0
var _peak_ground_correction := 0.0

func _quaternion(values: Array) -> Quaternion:
	return Quaternion(float(values[0]), float(values[1]), float(values[2]), float(values[3])).normalized()

func _vector(values: Array) -> Vector3:
	return Vector3(float(values[0]), float(values[1]), float(values[2]))

func _matches_rig(package: Dictionary, skeleton: Skeleton3D) -> bool:
	if skeleton == null or skeleton.get_bone_count() != 53 or package.get("rig",[]).size() != 53: return false
	for bone: Dictionary in package["rig"]:
		var index := skeleton.find_bone(str(bone["name"]))
		if index < 0: return false
		var parent := skeleton.get_bone_parent(index)
		if (parent == -1 and bone["parent"] != null) or (parent >= 0 and str(skeleton.get_bone_name(parent)) != str(bone["parent"])): return false
		var rest := skeleton.get_bone_rest(index)
		if rest.origin.distance_to(_vector(bone["translation"])) > .0001: return false
		if absf(rest.basis.get_rotation_quaternion().dot(_quaternion(bone["rotation"]))) < .99999: return false
		if rest.basis.get_scale().distance_to(_vector(bone["scale"])) > .0001: return false
	return true

func configure(package: Dictionary, skeleton: Skeleton3D) -> bool:
	if package.get("schemaVersion") != 1 or package.get("rootMotion") != "in-place" or package.get("coordinateSystem") != "gltf-local-absolute" or not _matches_rig(package,skeleton): return false
	if package.get("clips",[]).size() != 3 or package.get("carryPoses",[]).size() != 2: return false
	for clip: Dictionary in package["clips"]:
		if clip["times"].size() > 241 or clip["rotations"].size() != 53: return false
	_package = package
	_skeleton = skeleton
	_foot_landmarks.clear()
	for bone_name: String in ["foot_l","ball_l","foot_r","ball_r"]:
		var index := skeleton.find_bone(bone_name)
		_foot_landmarks.append({"index":index,"restY":skeleton.get_bone_global_rest(index).origin.y})
	_definitions.clear()
	for clip: Dictionary in package["clips"]: _definitions[str(clip["state"])] = clip
	_carry_poses.clear()
	for pose: Dictionary in package["carryPoses"]:
		var records: Dictionary = {}
		for rotation: Dictionary in pose["rotations"]: records[str(rotation["bone"])] = _quaternion(rotation["value"])
		_carry_poses[str(pose["id"])] = records
	_ready = true
	if player != null:
		var before_phase := phase()
		_install_library()
		_activate(before_phase)
	return true

func bind(target: AnimationPlayer, definitions: Array, initial_phase: float = 0.0, wanted: String = "idle") -> void:
	super.bind(target,definitions,initial_phase,wanted)
	_legacy_clips = clips.duplicate()
	if _ready:
		_install_library()
		_activate(initial_phase)

func _install_library() -> void:
	if player == null or not _ready: return
	var animation_root: Node = player.get_node(player.root_node)
	var path := str(animation_root.get_path_to(_skeleton))
	var key := JSON.stringify(_package).sha256_text()+"|"+path
	_library_name = "v006_r%d" % int(_package["revision"])
	var library: AnimationLibrary
	if _libraries.has(key):
		library = _libraries[key]
	else:
		library = AnimationLibrary.new()
		for definition: Dictionary in _package["clips"]:
			var animation := Animation.new()
			animation.length = float(definition["durationSeconds"])
			animation.loop_mode = Animation.LOOP_LINEAR
			animation.step = 1.0/30.0
			var times: Array = definition["times"]
			for rotation: Dictionary in definition["rotations"]:
				var track := animation.add_track(Animation.TYPE_ROTATION_3D)
				animation.track_set_path(track, NodePath(path+":"+str(rotation["bone"])))
				animation.track_set_interpolation_type(track,Animation.INTERPOLATION_LINEAR)
				animation.track_set_interpolation_loop_wrap(track,true)
				var values: Array = rotation["values"]
				for i in range(values.size()): animation.rotation_track_insert_key(track,float(times[i]),_quaternion(values[i]))
			var track := animation.add_track(Animation.TYPE_POSITION_3D)
			animation.track_set_path(track,NodePath(path+":pelvis"))
			animation.track_set_interpolation_type(track,Animation.INTERPOLATION_LINEAR)
			animation.track_set_interpolation_loop_wrap(track,true)
			for i in range(times.size()): animation.position_track_insert_key(track,float(times[i]),_vector(definition["pelvisTranslations"][i]))
			library.add_animation(str(definition["state"]).capitalize(),animation)
		if _libraries.size() >= 4: _libraries.erase(_libraries.keys()[0])
		_libraries[key] = library
	for name_id: StringName in player.get_animation_library_list():
		if str(name_id).begins_with("v006_"): player.remove_animation_library(name_id)
	player.add_animation_library(_library_name,library)

func _reset_pose() -> void:
	if _skeleton == null: return
	for i in range(_skeleton.get_bone_count()):
		var rest := _skeleton.get_bone_rest(i)
		_skeleton.set_bone_pose_position(i,rest.origin)
		_skeleton.set_bone_pose_rotation(i,rest.basis.get_rotation_quaternion())
		_skeleton.set_bone_pose_scale(i,rest.basis.get_scale())

func _activate(initial_phase: float) -> void:
	if player == null: return
	clips = _legacy_clips.duplicate()
	if _ready and not _reference_legacy:
		for name_id: String in ["idle","walk","run"]: clips[name_id] = _library_name+"/"+name_id.capitalize()
	player.stop()
	_reset_pose()
	player.play(clips[state])
	player.seek(clampf(initial_phase,0,1)*player.current_animation_length,true)
	player.advance(0)
	_carry_amount = 0
	_lean_roll = 0
	_lean_pitch = 0
	_blend_remaining = 0
	_transition = "reference"

func set_reference_legacy(value: bool) -> void:
	if value == _reference_legacy: return
	var before_phase := phase()
	_reference_legacy = value
	_activate(before_phase)

func set_equipment(mode: String) -> void:
	_equipment = mode if mode in ["unarmed","sword","shield","sword-shield","staff","staff-shield"] else "unarmed"

func preserve_carry_blend(previous_mode: String, blend: float) -> void:
	if previous_mode==_equipment and is_finite(blend): _carry_amount = clampf(blend,0,1)

func set_turn_rate(radians_per_second: float) -> void:
	_turn_rate = clampf(radians_per_second,-4,4)

func set_refinement_enabled(value: bool) -> void:
	refinement_enabled = value

func _apply_carry(delta: float) -> void:
	_carry_amount = lerpf(_carry_amount,0.0 if _equipment=="unarmed" else 1.0,1-exp(-9*delta))
	if _carry_amount < .0001: return
	var sword: Dictionary = _carry_poses.get("sword-shield",{})
	var staff: Dictionary = _carry_poses.get("staff",{})
	for name_id: String in sword:
		var is_left := name_id.ends_with("_l")
		var has_shield := _equipment in ["shield","sword-shield","staff-shield"]
		var has_sword := _equipment in ["sword","sword-shield"]
		var has_staff := _equipment in ["staff","staff-shield"]
		if (is_left and not has_shield) or (not is_left and not has_sword and not has_staff): continue
		var pose: Dictionary = sword if is_left or not has_staff else staff
		if not pose.has(name_id): continue
		var index := _skeleton.find_bone(name_id)
		var weight := 1.0
		if name_id.begins_with("clavicle_"): weight = .25
		elif name_id.begins_with("upperarm_"): weight = .8 if has_staff and not is_left else .45
		elif name_id.begins_with("lowerarm_"): weight = .8
		elif name_id.begins_with("hand_"): weight = .95
		var rotation := _skeleton.get_bone_pose_rotation(index).slerp(pose[name_id],weight*_carry_amount)
		if refinement_enabled and name_id == "hand_l":
			rotation = (rotation*Quaternion.IDENTITY.slerp(SHIELD_CARRY_FRAME,weight*_carry_amount)).normalized()
		_skeleton.set_bone_pose_rotation(index,rotation)

func _roll_bone(name_id: String, axis: Vector3, angle: float) -> void:
	# Avoid forcing global-pose dependency work for imperceptible zero lean.
	if absf(angle)<.000001: return
	var index := _skeleton.find_bone(name_id)
	var parent := _skeleton.get_bone_parent(index)
	var local_axis := (_skeleton.get_bone_global_pose(parent).basis.inverse()*axis).normalized()
	_skeleton.set_bone_pose_rotation(index,Quaternion(local_axis,angle)*_skeleton.get_bone_pose_rotation(index))

func _clear_blend_penetration() -> void:
	# Quaternion blends can extend both legs slightly below their prepared plane.
	# Lift only the visual pelvis for that negative clearance; preserve airborne
	# motion and the independent authoritative/presentation actor coordinates.
	var lowest := INF
	for landmark: Dictionary in _foot_landmarks:
		lowest = minf(lowest,_skeleton.get_bone_global_pose(int(landmark["index"])).origin.y-float(landmark["restY"]))
	_ground_correction = clampf(-lowest,0,.06)
	_peak_ground_correction = maxf(_peak_ground_correction,_ground_correction)
	if _ground_correction > .000001:
		var pelvis := _skeleton.find_bone("pelvis")
		var parent := _skeleton.get_bone_parent(pelvis)
		var local := _skeleton.get_bone_global_pose(parent).basis.inverse()*Vector3(0,_ground_correction,0)
		_skeleton.set_bone_pose_position(pelvis,_skeleton.get_bone_pose_position(pelvis)+local)

func step(delta: float, wanted: String, speed: float) -> void:
	last_step_us = 0
	if player == null: return
	var began := Time.get_ticks_usec()
	if _reference_legacy or not _ready:
		super.step(delta,wanted,speed)
		last_step_us = Time.get_ticks_usec()-began
		_peak_step_us = maxi(_peak_step_us,last_step_us)
		return
	if not enabled: return
	if wanted != state:
		var old_state := state
		var old_phase := phase() if old_state != "idle" and wanted != "idle" else 0.0
		state = wanted
		_transition = "start" if old_state=="idle" else ("stop" if wanted=="idle" else "gait")
		_blend_remaining = .22
		player.play(clips[state],.22)
		player.seek(old_phase*player.current_animation_length,false)
	var definition: Dictionary = _definitions[state]
	player.speed_scale = 1.0 if state=="idle" else clampf(speed/maxf(.1,float(definition["nominalSpeedMps"])),.05,2.2)
	player.advance(delta)
	_apply_carry(delta)
	var acceleration := (speed-_previous_speed)/maxf(delta,.0001)
	_previous_speed = speed
	_lean_roll = lerpf(_lean_roll,clampf(-_turn_rate*.025,-.08,.08),1-exp(-8*delta))
	_lean_pitch = lerpf(_lean_pitch,clampf(acceleration*.009,-.045,.06),1-exp(-10*delta))
	_roll_bone("spine_02",Vector3(0,0,1),_lean_roll)
	_roll_bone("spine_02",Vector3(1,0,0),_lean_pitch)
	_roll_bone("neck_01",Vector3(0,0,1),-_lean_roll*.5)
	_clear_blend_penetration()
	_blend_remaining = maxf(0,_blend_remaining-delta)
	if _blend_remaining == 0: _transition = "turn" if absf(_turn_rate)>.1 else "steady"
	last_step_us = Time.get_ticks_usec()-began
	_peak_step_us = maxi(_peak_step_us,last_step_us)

func summary() -> Dictionary:
	var definition: Dictionary = _definitions.get(state,{})
	var contacts: Array[String] = []
	if not _reference_legacy and definition.has("contacts"):
		for side: String in ["left","right"]:
			for interval: Array in definition["contacts"][side]:
				if phase()>=float(interval[0]) and phase()<=float(interval[1]): contacts.append(side);break
	return {"ready":_ready,"carryFrameRefinement":refinement_enabled,"shieldWristCorrectionDegrees":42.75*_carry_amount if refinement_enabled and not _reference_legacy and _equipment in ["shield","sword-shield","staff-shield"] else 0.0,"source":"legacy-procedural" if _reference_legacy else "quaternius-cc0-retargeted","state":state,"sourceClip":str(definition.get("sourceClip","")) if not _reference_legacy else str(_legacy_clips.get(state,"")),"phase":phase(),"carry":_equipment,"carryBlend":_carry_amount,"transition":_transition,"blendRemainingSeconds":_blend_remaining,"turnRateRps":_turn_rate,"rollDegrees":rad_to_deg(_lean_roll),"pitchDegrees":rad_to_deg(_lean_pitch),"nominalSpeedMps":float(definition.get("nominalSpeedMps",0)),"strideMetres":float(definition.get("strideMetres",0)),"estimatedContactFeet":contacts,"stepUs":last_step_us,"peakStepUs":_peak_step_us,"sharedLibraryCacheEntries":_libraries.size(),"blendGroundCorrectionM":_ground_correction,"peakBlendGroundCorrectionM":_peak_ground_correction}

func metrics() -> Dictionary:
	return summary()
