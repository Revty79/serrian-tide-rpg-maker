extends SceneTree

const Motion = preload("res://scripts/physical-motion.gd")
const Navigation = preload("res://scripts/physical-navigation.gd")
var _motion = Motion.new()
var _checks := 0

func require(value: bool, message: String) -> void:
	if not value:
		push_error(message)
		quit(1)
	_checks += 1

func can_enter(p: Vector3) -> bool:
	return _motion.chunks.has("%d:%d"%[floori(p.x/16),floori(p.z/16)])

func travel(start: Vector3, direction: Vector2, seconds: float) -> Vector3:
	_motion.position = start
	_motion.release()
	for i in range(roundi(seconds*60)): _motion.step(1.0/60,direction,true,{},can_enter)
	return _motion.position

func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	if args.size()!=1:
		push_error("Supply physical asset directory")
		quit(1)
		return
	var world: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(args[0].path_join("world.json")))
	var chunks: Dictionary = {}
	for ref: Dictionary in world["chunks"]:
		chunks["%d:%d"%[ref["x"],ref["z"]]] = JSON.parse_string(FileAccess.get_file_as_string(args[0].path_join(ref["file"])))
	_motion.configure(chunks,world["demonstrationBounds"])
	var p := travel(Vector3(0,0,4),Vector2(0,-1),2)
	require(p.z>=1.95,"Marker collision failed")
	p = travel(Vector3(0,0,4),Vector2(1,-1),2)
	require(p.x>3 and p.z<1.5,"Boundary sliding failed")
	p = travel(Vector3(6,0,-2),Vector2(0,-1),2)
	require(p.z> -3.6,"Closed doorway was crossed")
	_motion.door_open = true
	p = travel(Vector3(6,0,-2),Vector2(0,-1),1.5)
	require(p.z< -5 and _motion.floor_id=="workshop-floor","Open doorway/interior support failed")
	p = travel(Vector3(-10.2,0,9),Vector2(1,0),1.9)
	require(absf(p.y-.96)<.001 and p.x> -5,"Ramp ascent failed")
	p = travel(p,Vector2(-1,0),2)
	require(absf(p.y)<.001,"Ramp descent failed")
	p = travel(Vector3(-4,0,14.2),Vector2(0,-1),1.4)
	require(absf(p.y-.96)<.001,"Stair ascent failed")
	p = travel(p,Vector2(0,1),1.6)
	require(absf(p.y)<.001,"Stair descent failed")
	p = travel(Vector3(-1.5,0,9),Vector2(-1,0),1)
	require(p.x> -2.1 and p.y==0,"Abrupt platform side was climbed")
	p = travel(Vector3(14,0,5),Vector2(1,0),2)
	require(p.x>19,"Adjacent signed chunk travel failed")
	var missing := chunks.duplicate()
	missing.erase("1:0")
	_motion.configure(missing,world["demonstrationBounds"])
	p = travel(Vector3(14,0,5),Vector2(1,0),2)
	require(p.x<15.75 and _motion.blocked,"Unavailable footprint support was entered")
	var missing_corner := chunks.duplicate()
	missing_corner.erase("1:1")
	_motion.configure(missing_corner,world["demonstrationBounds"])
	require(not _motion.available(Vector3(15.85,0,15.85),can_enter),"Diagonal missing owner beneath the circle was ignored")
	require(not _motion.available(Vector3(15.99,0,15.75),can_enter),"Asymmetric circle/corner overlap was ignored")
	require(_motion.available(Vector3(15.8,0,15.8),can_enter),"A nonoverlapping diagonal owner caused an artificial barrier")
	_motion.configure(chunks,world["demonstrationBounds"])
	p = travel(Vector3(30,0,5),Vector2(1,0),2)
	require(p.x<31.75,"Explicit world limit was crossed")
	var nav = Navigation.new()
	_motion.position = Vector3(1.5,0,4)
	var path: Array[Vector3] = nav.find_path(_motion,Vector2(0,-2),can_enter)
	require(not path.is_empty(),"Obstacle route unavailable")
	var at: Vector3 = _motion.position
	for point in path:
		require(_motion.segment_clear(at,point,can_enter),"Path segment crosses collision")
		at = point
	_motion.door_open = false
	_motion.position = Vector3(6,0,-2)
	require(nav.find_path(_motion,Vector2(6,-7),can_enter).is_empty(),"Navigation crossed closed workshop")
	_motion.door_open = true
	require(not nav.find_path(_motion,Vector2(6,-7),can_enter).is_empty(),"Open door path unavailable")
	_motion.position = Vector3(-10.5,0,9)
	path = nav.find_path(_motion,Vector2(-4,9),can_enter)
	require(not path.is_empty() and absf(path[-1].y-.96)<.001,"Navigation lost ramp elevation")
	var preview = load("res://scripts/physical-preview.gd").new()
	var authored_ramp: Dictionary = {}
	for chunk: Dictionary in chunks.values():
		for surface: Dictionary in chunk["surfaces"]:
			if surface["kind"]=="ramp": authored_ramp = surface.duplicate(true)
	var mesh: ArrayMesh = preview._ramp_mesh(authored_ramp)
	require(mesh.get_aabb().position.distance_to(Vector3(-10,0,8))<.001 and mesh.get_aabb().size.distance_to(Vector3(4,.96,2))<.001,"Rendered ramp diverges from its authored support")
	authored_ramp["bounds"] = {"minX":-9,"maxX":-5,"minZ":6,"maxZ":8}
	authored_ramp["axis"] = "z"
	authored_ramp["startY"] = 1.2
	authored_ramp["endY"] = 2.0
	mesh = preview._ramp_mesh(authored_ramp)
	require(mesh.get_aabb().position.distance_to(Vector3(-9,1.2,6))<.001 and mesh.get_aabb().size.distance_to(Vector3(4,.8,2))<.001,"Changed ramp bounds/axis/elevation were not rendered from data")
	preview.free()
	print("Native physical checks passed: %d assertions; collision/slide, door, ramp/stairs, chunks/missing support/limits and deterministic obstacle/elevation paths"%_checks)
	quit(0)
