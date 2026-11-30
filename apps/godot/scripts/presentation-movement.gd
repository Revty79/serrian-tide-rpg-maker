extends RefCounted

# Local visual experiment only. These are NOT Serrian Tide movement rules.
const WALK_MPS := 1.8
const RUN_MPS := 3.6
var position := Vector3(1.5, 0, 4)
var velocity := Vector2.ZERO
var desired := Vector2.ZERO
var yaw := 0.0
var gait := "idle"
var blocked := false

func step(delta: float, direction: Vector2, running: bool, bounds: Dictionary, can_enter: Callable) -> void:
	desired = direction.limit_length(1.0)
	velocity = velocity.move_toward(desired * (RUN_MPS if running else WALK_MPS), delta * (8.0 if desired.length_squared() > 0 else 10.0))
	var proposed := position + Vector3(velocity.x, 0, velocity.y) * delta
	proposed.x = clampf(proposed.x, float(bounds["minX"]) + 1, float(bounds["maxX"]) - 1)
	proposed.z = clampf(proposed.z, float(bounds["minZ"]) + 1, float(bounds["maxZ"]) - 1)
	blocked = velocity.length_squared() > .001 and not can_enter.call(proposed)
	if blocked:
		velocity = Vector2.ZERO
	else:
		position = proposed
	if velocity.length_squared() > .002:
		yaw = lerp_angle(yaw, atan2(velocity.x, velocity.y), 1.0 - exp(-10.0 * delta))
	gait = "idle" if velocity.length() < .08 else ("run" if running else "walk")

func release() -> void:
	desired = Vector2.ZERO
	velocity = Vector2.ZERO
	gait = "idle"
