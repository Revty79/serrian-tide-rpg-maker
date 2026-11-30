extends RefCounted

# Bounded deterministic A* over registered support, no gameplay approval or AI.
const CELL := .5
const RADIUS := 40
var expanded := 0
var last_us := 0

func find_path(motion: RefCounted, destination: Vector2, can_enter: Callable) -> Array[Vector3]:
	var started := Time.get_ticks_usec()
	last_us = 0
	expanded = 0
	var result: Array[Vector3] = []
	var origin: Vector3 = motion.position
	# Search out from the destination: a closed tiny interior exhausts its own
	# component instead of scanning the entire outdoor neighborhood.
	var start := Vector2i(roundi(destination.x/CELL),roundi(destination.y/CELL))
	var goal := Vector2i(roundi(origin.x/CELL),roundi(origin.z/CELL))
	if absi(goal.x-start.x) > RADIUS or absi(goal.y-start.y) > RADIUS: return result
	var open: Array[Vector2i] = [start]
	var came: Dictionary = {}
	var cost := {start: 0.0}
	var closed: Dictionary = {}
	var positions: Dictionary = {}
	var target := Vector3(destination.x,0,destination.y)
	var support: Dictionary = motion.support(target)
	if support.is_empty(): return result
	target.y = float(support["y"])
	if not motion.traversable(target,target.y,can_enter): return result
	positions[start] = target
	while not open.is_empty() and expanded < 6561:
		var best := 0
		var score := INF
		for i in range(open.size()):
			var node := open[i]
			var candidate: float = float(cost[node])+absi(node.x-goal.x)+absi(node.y-goal.y)
			if candidate < score:
				best = i
				score = candidate
		var at: Vector2i = open[best]
		open.remove_at(best)
		if closed.has(at): continue
		closed[at] = true
		expanded += 1
		if at == goal:
			if not motion.segment_clear(positions[at],origin,can_enter): break
			var path: Array[Vector3] = []
			while at != start:
				path.append(positions[at])
				at = came[at]
			path.append(target)
			# Connect the exact actor coordinate rather than teleporting to the grid.
			if not path.is_empty() and motion.segment_clear(origin,path[0],can_enter): result = path
			break
		for offset in [Vector2i.LEFT,Vector2i.RIGHT,Vector2i.UP,Vector2i.DOWN]:
			var next: Vector2i = at+offset
			if absi(next.x-start.x)>RADIUS or absi(next.y-start.y)>RADIUS or closed.has(next): continue
			var p := Vector3(next.x*CELL,0,next.y*CELL)
			var s: Dictionary = motion.support(p)
			if s.is_empty(): continue
			p.y = float(s["y"])
			if not motion.segment_clear(positions[at],p,can_enter): continue
			var value := float(cost[at])+1
			if not cost.has(next) or value < float(cost[next]):
				came[next] = at
				cost[next] = value
				positions[next] = p
				open.append(next)
	last_us = Time.get_ticks_usec()-started
	return result if result.size() <= 256 else []
