extends SceneTree

# Browser resources are validated in Web tests. This native scaffold check owns
# its scene explicitly and releases it before shutting down the engine.
var _checks := 0
func require(condition: bool, message: String) -> bool:
	_checks += 1
	if not condition:
		push_error(message)
		quit(1)
	return condition

func _initialize() -> void:
	call_deferred("exercise")

func exercise() -> void:
	var before := root.get_child_count()
	var packed: PackedScene = load("res://scenes/village.tscn")
	if not require(packed!=null,"Village PackedScene unavailable"): return
	var scene := packed.instantiate()
	if not require(scene!=null,"Village could not instantiate"): return
	root.add_child(scene)
	for _i in range(3): await process_frame
	if not require(scene.is_inside_tree() and root.get_child_count()==before+1,"Village root ownership changed during initialization"): return
	if not require(scene.find_children("*","Camera3D",true,false).size()==1,"Village scaffold has no unique camera"): return
	scene.queue_free()
	for _i in range(3): await process_frame
	if not require(not is_instance_valid(scene),"Village scene survived explicit disposal"): return
	if not require(root.get_child_count()==before,"Village left a root child after disposal"): return
	packed = null
	print("Native village lifecycle passed: %d assertions; initialized, processed and explicitly freed before engine exit. Web assets require browser validation."%_checks)
	quit(0)
