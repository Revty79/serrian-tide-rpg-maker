extends SceneTree

const Motion = preload("res://scripts/village-motion.gd")
const Navigation = preload("res://scripts/village-navigation.gd")
var _motion = Motion.new()
var _checks := 0

func require(condition: bool, message: String) -> bool:
	_checks += 1
	if not condition:
		push_error(message)
		quit(1)
	return condition

func available(p: Vector3) -> bool:
	return _motion.chunks.has("serrian.village.demo:%d:%d"%[floori(p.x/16),floori(p.z/16)])

func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	if not require(args.size()==1,"Supply expanded scene directory"): return
	var world: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(args[0].path_join("physical-world.json")))
	if not require(world["chunks"].size()==256 and world["backgrounds"].size()==23,"Expanded fixture/actor registrations"): return
	var chunks: Dictionary = {}
	for ref: Dictionary in world["chunks"]:
		if absi(int(ref["x"]))<=2 and absi(int(ref["z"]))<=2:
			chunks["serrian.village.demo:%d:%d"%[ref["x"],ref["z"]]] = JSON.parse_string(FileAccess.get_file_as_string(args[0].path_join(ref["file"])))
	_motion.configure(chunks,world["demonstrationBounds"])
	_motion.valid = true
	if not require(_motion.chunks.size()==25,"Load only25 of256 registered supports"): return
	for actor: Dictionary in world["backgrounds"]:
		for p: Dictionary in actor["points"]:
			if not require(_motion.traversable(Vector3(p["x"],0,p["z"]),0,available),"Stress path is physically available"): return
	_motion.position = Vector3(0,0,6)
	var nav = Navigation.new()
	var path: Array = nav.find_path(_motion,Vector2(-18,6),available)
	if not require(path.size()==1 and nav.expanded==0,"Validated direct route avoids grid allocation"): return
	path = nav.find_path(_motion,Vector2(0,-3),available)
	if not require(not path.is_empty() and nav.expanded>0,"Well obstruction still requires collision-safe graph route"): return
	if not require(nav.find_path(_motion,Vector2(100,6),available).is_empty(),"No route through unloaded support"): return
	print("Native consolidation passed: ",_checks," assertions; bounded25/256 owner support,23 actor paths, validated direct-route fast path and obstructed fallback.")
	quit(0)
