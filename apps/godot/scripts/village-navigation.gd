extends RefCounted

const CELL := .5
const RADIUS := 40
var expanded := 0
var last_us := 0
var _order := 0
var _heap: Array[Dictionary] = []

func _less(a: Dictionary, b: Dictionary) -> bool:
	return float(a["score"])<float(b["score"]) or (float(a["score"])==float(b["score"]) and int(a["order"])<int(b["order"]))

func _push(at: Vector2i, score: float) -> void:
	_order += 1
	_heap.append({"at":at,"score":score,"order":_order})
	var i := _heap.size()-1
	while i>0:
		var parent := (i-1)/2
		if not _less(_heap[i],_heap[parent]): break
		var swap := _heap[parent]
		_heap[parent] = _heap[i]
		_heap[i] = swap
		i = parent

func _pop() -> Vector2i:
	var at: Vector2i = _heap[0]["at"]
	var tail: Dictionary = _heap.pop_back()
	if not _heap.is_empty():
		_heap[0] = tail
		var i := 0
		while i*2+1<_heap.size():
			var child := i*2+1
			if child+1<_heap.size() and _less(_heap[child+1],_heap[child]): child += 1
			if not _less(_heap[child],_heap[i]): break
			var swap := _heap[i]
			_heap[i] = _heap[child]
			_heap[child] = swap
			i = child
	return at

func find_path(motion: RefCounted, destination: Vector2, can_enter: Callable) -> Array[Vector3]:
	var began := Time.get_ticks_usec()
	expanded = 0
	last_us = 0
	_heap.clear()
	_order = 0
	var empty: Array[Vector3] = []
	var origin: Vector3 = motion.position
	var start := Vector2i(roundi(destination.x/CELL),roundi(destination.y/CELL))
	var goal := Vector2i(roundi(origin.x/CELL),roundi(origin.z/CELL))
	if absi(start.x-goal.x)>80 or absi(start.y-goal.y)>80: return empty
	var center := Vector2i(roundi((start.x+goal.x)/2.0),roundi((start.y+goal.y)/2.0))
	var target := Vector3(destination.x,0,destination.y)
	var support: Dictionary = motion.support(target)
	if support.is_empty(): return empty
	target.y = float(support["y"])
	if not motion.traversable(target,target.y,can_enter): return empty
	# The same swept support/collision query validates direct travel first. No
	# straight-line shortcut through walls, missing owners or closed doors.
	if motion.segment_clear(origin,target,can_enter):
		last_us = Time.get_ticks_usec()-began
		return [target] as Array[Vector3]
	var cost := {start:0.0}
	var came: Dictionary = {}
	var closed: Dictionary = {}
	var positions := {start:target}
	_push(start,0)
	var result: Array[Vector3] = []
	while not _heap.is_empty() and expanded<6561:
		var at := _pop()
		if closed.has(at): continue
		closed[at] = true
		expanded += 1
		if at==goal:
			if not motion.segment_clear(positions[at],origin,can_enter): break
			while at!=start:
				result.append(positions[at])
				at = came[at]
			result.append(target)
			if result.size()>256 or not motion.segment_clear(origin,result[0],can_enter): result.clear()
			break
		for offset in [Vector2i.LEFT,Vector2i.RIGHT,Vector2i.UP,Vector2i.DOWN]:
			var next: Vector2i = at+offset
			if closed.has(next) or absi(next.x-center.x)>RADIUS or absi(next.y-center.y)>RADIUS: continue
			# A collision-stopped actor can be safe while its rounded grid point is
			# inside a wall. Connect the last cell to the actual validated origin.
			var p := origin if next==goal else Vector3(next.x*CELL,0,next.y*CELL)
			var s: Dictionary = motion.support(p)
			if s.is_empty(): continue
			p.y = float(s["y"])
			if not motion.segment_clear(positions[at],p,can_enter): continue
			var value := float(cost[at])+1
			if not cost.has(next) or value<float(cost[next]):
				cost[next] = value
				came[next] = at
				positions[next] = p
				_push(next,value+absi(next.x-goal.x)+absi(next.y-goal.y))
	# Remove collinear grid stops; retain each actual obstacle turn and validate
	# the merged segment. This avoids artificial half-metre braking/cadence pulses.
	var smooth: Array[Vector3] = []
	var from := origin
	var i := 0
	while i<result.size():
		var end := i
		while end+1<result.size():
			var a := Vector2(result[end].x-from.x,result[end].z-from.z).normalized()
			var b := Vector2(result[end+1].x-result[end].x,result[end+1].z-result[end].z).normalized()
			if a.dot(b)<.9999: break
			end += 1
		if not motion.segment_clear(from,result[end],can_enter): end = i
		smooth.append(result[end])
		from = result[end]
		i = end+1
	last_us = Time.get_ticks_usec()-began
	return smooth
