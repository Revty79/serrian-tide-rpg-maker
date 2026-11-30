extends SceneTree

const Motion = preload("res://scripts/village-motion.gd")
const Navigation = preload("res://scripts/village-navigation.gd")
const Furniture = preload("res://scripts/village-furniture.gd")
const Carry = preload("res://scripts/village-carry.gd")
var _motion = Motion.new()
var _world: Dictionary = {}
var _checks := 0

func require(condition: bool, message: String) -> void:
	if not condition:
		push_error(message)
		quit(1)
	_checks += 1

func available(p: Vector3) -> bool:
	return _motion.chunks.has("%s:%d:%d"%[_world["worldId"],floori(p.x/16),floori(p.z/16)])

func travel(start: Vector3, direction: Vector2, seconds: float) -> Vector3:
	_motion.position = start
	_motion.release()
	for _i in range(roundi(seconds*60)): _motion.step(1.0/60,direction,false,{},available)
	return _motion.position

func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	if args.size()!=1:
		push_error("Supply village scene directory")
		quit(1)
		return
	_world = JSON.parse_string(FileAccess.get_file_as_string(args[0].path_join("physical-world.json")))
	# Exercise the preview's shared carry adapter with real serialized registered slots.
	var catalog: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(args[0].get_base_dir().get_base_dir().path_join("manifests/appearance.json")))
	for carry_case in [[null,null,"unarmed"],["serrian.appearance.sword",null,"sword"],[null,"serrian.appearance.shield","shield"],["serrian.appearance.sword","serrian.appearance.shield","sword-shield"],["serrian.appearance.staff",null,"staff"],["serrian.appearance.staff","serrian.appearance.shield","staff-shield"]]:
		var selection: Dictionary = catalog["defaults"].duplicate(true)
		selection["slots"]["right"] = carry_case[0]
		selection["slots"]["left"] = carry_case[1]
		selection["carry"] = "hand"
		var decoded: Dictionary = JSON.parse_string(JSON.stringify(selection))
		require(Carry.mode(decoded)==carry_case[2],"Actual appearance slots did not select carry mode "+str(carry_case[2]))
	var back_selection: Dictionary = catalog["defaults"].duplicate(true)
	back_selection["slots"]["right"] = "serrian.appearance.staff"
	back_selection["slots"]["left"] = "serrian.appearance.shield"
	back_selection["carry"] = "back"
	require(Carry.mode(back_selection)=="shield","Back-carried staff incorrectly occupies right hand")
	var chunks: Dictionary = {}
	for ref: Dictionary in _world["chunks"]:
		chunks["%s:%d:%d"%[_world["worldId"],ref["x"],ref["z"]]] = JSON.parse_string(FileAccess.get_file_as_string(args[0].path_join(ref["file"])))
	_motion.configure(chunks,_world["demonstrationBounds"])
	var helper = Furniture.new()
	for c: Dictionary in chunks.values():
		for definition: Dictionary in c["furniture"]:
			var item: MeshInstance3D = helper.build(definition)
			require(item!=null,"Actual JSON furniture failed: "+str(definition["id"]))
			if item!=null:
				require(item.mesh.get_surface_count()==1 and item.mesh.get_faces().size()>0,"Furniture must be one real bounded mesh")
				item.free()
	require(_motion.support(Vector3(0,0,6)).get("floorId")=="village-ground","World-scoped support buckets are unavailable")
	var p := travel(Vector3(0,0,5),Vector2(0,-1),4)
	require(p.z>1.35,"Central well was crossed")
	for structure: Dictionary in _world["structures"]:
		var step: Dictionary = structure["doorstep"]
		var start := Vector3(float(step["x"]),0,float(step["z"]))
		var front := float(structure["bounds"]["maxZ"])
		p = travel(start,Vector2(0,-1),3)
		require(p.z>front+.35,"Closed "+str(structure["id"])+" doorway was crossed")
		_motion.door_states[structure["doorId"]] = true
		p = travel(start,Vector2(0,-1),4)
		require(p.z<front-1 and _motion.floor_id==str(structure["floorId"]),"Open "+str(structure["id"])+" floor transition failed")
		_motion.door_states[structure["doorId"]] = false
	# Independent state: opening one doorway cannot grant passage through another.
	_motion.door_states["tavern-door"] = true
	p = travel(Vector3(9,0,-2.7),Vector2(0,-1),3)
	require(p.z> -4.65,"Tavern state leaked to workshop doorway")
	var nav = Navigation.new()
	_motion.position = Vector3(-28.5618419647217,0,4.99251222610474)
	var contact_path: Array[Vector3] = nav.find_path(_motion,Vector2(-12,-2.7),available)
	require(not contact_path.is_empty(),"Collision contact rounded the safe actor inside the cottage and stranded routing")
	var contact_at: Vector3 = _motion.position
	for point in contact_path:
		require(_motion.segment_clear(contact_at,point,available),"Contact recovery path crossed a solid barrier")
		contact_at = point
	_motion.position = Vector3(-12,0,-2.7)
	var path: Array[Vector3] = nav.find_path(_motion,Vector2(9,-2.7),available)
	require(not path.is_empty(),"Cross-square21m local route unavailable")
	require(path==nav.find_path(_motion,Vector2(9,-2.7),available),"Village route is not deterministic")
	var at: Vector3 = _motion.position
	for point in path:
		require(_motion.segment_clear(at,point,available),"Village route intersects an authored barrier")
		at = point
	_motion.position = Vector3(-11,.04,-8)
	require(nav.find_path(_motion,Vector2(-14,-10),available).is_empty(),"Route entered tavern table footprint")
	require(not nav.find_path(_motion,Vector2(-15.5,-7.3),available).is_empty(),"Interior furniture cannot be walked around")
	p = travel(Vector3(-12.5,0,16),Vector2(1,0),4.5)
	require(absf(p.y-.96)<.002,"Village ramp ascent failed")
	p = travel(Vector3(-4.5,.96,17.5),Vector2(0,1),3)
	require(p.z>21.2 and absf(p.y)<.002,"Village stair descent failed")
	var missing := chunks.duplicate()
	missing.erase("%s:1:1"%_world["worldId"])
	_motion.configure(missing,_world["demonstrationBounds"])
	require(not _motion.available(Vector3(15.85,0,15.85),available),"Missing corner owner under circle was ignored")
	_motion.configure(chunks,_world["demonstrationBounds"])
	p = travel(Vector3(46,0,5),Vector2(1,0),3)
	require(p.x<47.25,"Village data-defined edge was crossed")
	print("Native village checks passed: %d assertions; scoped support, three independent door/floor transitions, furniture routes, bounded deterministic21m path, ramp/stairs, missing corner and world edge"%_checks)
	quit(0)
