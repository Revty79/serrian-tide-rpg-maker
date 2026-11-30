extends "res://scripts/presentation-movement.gd"

# Kinematic presentation geometry only; no RPG movement, size, reach or permission.
const RADIUS := .26
const HEIGHT := 1.7
const STEP := .27
var chunks: Dictionary = {}
var surfaces: Array = []
var barriers: Array = []
var exclusions: Array = []
var doors: Array = []
var floors: Array = []
var door_open := false
var valid := false
var tests := 0
var contacts := 0
var last_us := 0
var peak_us := 0
var support_y := 0.0
var floor_id := "clearing"
var bounds: Dictionary = {}

func configure(data: Dictionary, limits: Dictionary) -> void:
	chunks = data
	bounds = limits
	surfaces.clear()
	barriers.clear()
	exclusions.clear()
	doors.clear()
	floors.clear()
	for chunk: Dictionary in chunks.values():
		surfaces.append_array(chunk["surfaces"])
		barriers.append_array(chunk["barriers"])
		exclusions.append_array(chunk["nonwalkable"])
		doors.append_array(chunk["doors"])
		floors.append_array(chunk["floors"])
	valid = true

func contains_point(r: Dictionary, p: Vector3) -> bool:
	return p.x >= float(r["minX"]) and p.x <= float(r["maxX"]) and p.z >= float(r["minZ"]) and p.z <= float(r["maxZ"])

func circle_hits(r: Dictionary, p: Vector3) -> bool:
	var nearest := Vector2(clampf(p.x, float(r["minX"]), float(r["maxX"])), clampf(p.z, float(r["minZ"]), float(r["maxZ"])))
	return nearest.distance_squared_to(Vector2(p.x, p.z)) < RADIUS * RADIUS

func support(p: Vector3) -> Dictionary:
	var result: Dictionary = {}
	var highest := -INF
	for s: Dictionary in surfaces:
		if not contains_point(s["bounds"], p): continue
		var y := float(s["startY"])
		if s["kind"] == "ramp":
			var r: Dictionary = s["bounds"]
			var t := inverse_lerp(float(r["minX"]), float(r["maxX"]), p.x) if s["axis"] == "x" else inverse_lerp(float(r["minZ"]), float(r["maxZ"]), p.z)
			y = lerpf(y, float(s["endY"]), t)
		if y > highest:
			highest = y
			result = {"y": y, "floorId": s["floorId"]}
	return result

func available(p: Vector3, can_enter: Callable) -> bool:
	# Require every owner touched by the circle, including asymmetric corner
	# overlaps. Cardinal samples alone miss a diagonally unavailable chunk.
	# The callback checks chunk resources, never point permissions or geometry.
	for x in range(floori((p.x-RADIUS)/16.0),floori((p.x+RADIUS)/16.0)+1):
		for z in range(floori((p.z-RADIUS)/16.0),floori((p.z+RADIUS)/16.0)+1):
			var nearest := Vector2(clampf(p.x,x*16.0,(x+1)*16.0),clampf(p.z,z*16.0,(z+1)*16.0))
			if nearest.distance_squared_to(Vector2(p.x,p.z)) < RADIUS*RADIUS and not can_enter.call(Vector3((x+.5)*16,p.y,(z+.5)*16)): return false
	return true

func traversable(p: Vector3, from_y: float, can_enter: Callable) -> bool:
	tests += 1
	if not valid or not available(p, can_enter): return false
	if p.x < float(bounds["minX"]) + RADIUS or p.x > float(bounds["maxX"]) - RADIUS or p.z < float(bounds["minZ"]) + RADIUS or p.z > float(bounds["maxZ"]) - RADIUS: return false
	var s := support(p)
	if s.is_empty() or absf(float(s["y"]) - from_y) > STEP: return false
	var y := float(s["y"])
	for b: Dictionary in barriers:
		if y < float(b["maxY"]) - .01 and y + HEIGHT > float(b["minY"]) and circle_hits(b["bounds"], p): return false
	for d: Dictionary in doors:
		var b: Dictionary = d["openBarrier"] if door_open else d["barrier"]
		if y < float(b["maxY"]) and y + HEIGHT > float(b["minY"]) and circle_hits(b["bounds"],p): return false
	for e: Dictionary in exclusions:
		if circle_hits(e["bounds"],p): return false
	return true

func step(delta: float, direction: Vector2, running: bool, _limits: Dictionary, can_enter: Callable) -> void:
	var started := Time.get_ticks_usec()
	desired = direction.limit_length(1)
	velocity = velocity.move_toward(desired * (RUN_MPS if running else WALK_MPS), delta * (8 if desired.length_squared() > 0 else 10))
	blocked = not valid
	if not valid:
		release()
		return
	var displacement := velocity * minf(delta,.05)
	var count := maxi(1,ceili(displacement.length() / .08))
	var before := position
	for _n in range(count):
		for axis in range(2):
			var p := position
			if axis == 0: p.x += displacement.x / count
			else: p.z += displacement.y / count
			if traversable(p,position.y,can_enter):
				var s := support(p)
				p.y = float(s["y"])
				position = p
				floor_id = str(s["floorId"])
			else:
				blocked = blocked or (displacement.length_squared()>.0000001 and not available(p,can_enter))
				if p.distance_squared_to(position) > .0000001:
					contacts += 1
					if axis == 0: velocity.x = 0
					else: velocity.y = 0
	support_y = position.y
	var actual := Vector2(position.x-before.x,position.z-before.z) / maxf(.0001,delta)
	if actual.length_squared() > .002: yaw = lerp_angle(yaw,atan2(actual.x,actual.y),1-exp(-10*delta))
	gait = "idle" if actual.length() < .08 else ("run" if running else "walk")
	last_us = Time.get_ticks_usec() - started
	peak_us = maxi(peak_us,last_us)

func segment_clear(a: Vector3, b: Vector3, can_enter: Callable) -> bool:
	var steps := maxi(1,ceili(Vector2(b.x-a.x,b.z-a.z).length()/.12))
	var y := a.y
	for n in range(1,steps+1):
		var p := a.lerp(b,float(n)/steps)
		if not traversable(p,y,can_enter): return false
		y = float(support(p)["y"])
	return true
