extends "res://scripts/physical-motion.gd"

var door_states: Dictionary = {}
var _buckets: Dictionary = {}

func step(delta: float, direction: Vector2, running: bool, limits: Dictionary, can_enter: Callable) -> void:
	# Village-only presentation cadence. Earlier previews retain1.8/3.6m/s.
	super.step(delta,direction*(3.2/3.6 if running else 1.4/1.8),running,limits,can_enter)

func configure(data: Dictionary, limits: Dictionary) -> void:
	super.configure(data,limits)
	_buckets.clear()
	for c: Dictionary in data.values(): _buckets["%d:%d"%[c["x"],c["z"]]] = c
	for d: Dictionary in doors:
		if not door_states.has(d["id"]): door_states[d["id"]] = false

func nearby(p: Vector3) -> Array:
	var records: Array = []
	for x in range(floori((p.x-RADIUS)/16),floori((p.x+RADIUS)/16)+1):
		for z in range(floori((p.z-RADIUS)/16),floori((p.z+RADIUS)/16)+1):
			var key := "%d:%d"%[x,z]
			if _buckets.has(key): records.append(_buckets[key])
	return records

func support(p: Vector3) -> Dictionary:
	var best: Dictionary = {}
	var highest := -INF
	for c: Dictionary in nearby(p):
		for s: Dictionary in c["surfaces"]:
			if not contains_point(s["bounds"],p): continue
			var y := float(s["startY"])
			if s["kind"]=="ramp":
				var r: Dictionary = s["bounds"]
				var t := inverse_lerp(float(r["minX"]),float(r["maxX"]),p.x) if s["axis"]=="x" else inverse_lerp(float(r["minZ"]),float(r["maxZ"]),p.z)
				y = lerpf(y,float(s["endY"]),t)
			if y>highest:
				highest = y
				best = {"y":y,"floorId":s["floorId"]}
	return best

func traversable(p: Vector3, from_y: float, can_enter: Callable) -> bool:
	tests += 1
	if not valid or not available(p,can_enter): return false
	if p.x<float(bounds["minX"])+RADIUS or p.x>float(bounds["maxX"])-RADIUS or p.z<float(bounds["minZ"])+RADIUS or p.z>float(bounds["maxZ"])-RADIUS: return false
	var s := support(p)
	if s.is_empty() or absf(float(s["y"])-from_y)>STEP: return false
	var y := float(s["y"])
	for c: Dictionary in nearby(p):
		for b: Dictionary in c["barriers"]:
			if y<float(b["maxY"])-.01 and y+HEIGHT>float(b["minY"]) and circle_hits(b["bounds"],p): return false
		for e: Dictionary in c["nonwalkable"]:
			if circle_hits(e["bounds"],p): return false
	# Door records are few, owner-registered, and can extend beyond their anchor.
	for d: Dictionary in doors:
		var b: Dictionary = d["openBarrier"] if bool(door_states.get(d["id"],false)) else d["barrier"]
		if y<float(b["maxY"]) and y+HEIGHT>float(b["minY"]) and circle_hits(b["bounds"],p): return false
	return true
