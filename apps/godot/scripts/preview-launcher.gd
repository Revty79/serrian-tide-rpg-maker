extends Node

func _ready() -> void:
	var mode := "legacy"
	if OS.has_feature("web"):
		var bridge = JavaScriptBridge.get_interface("SerrianPreview")
		if bridge != null:
			mode = str(bridge.get_mode())
	var path := "res://scenes/appearance.tscn" if mode == "appearance" else ("res://scenes/character.tscn" if mode == "character" else ("res://scenes/environment.tscn" if mode == "environment" else "res://scenes/preview.tscn"))
	if mode == "village" or mode == "consolidation":
		path = "res://scenes/village.tscn"
	elif mode == "physical": path = "res://scenes/physical.tscn"
	get_tree().change_scene_to_file.call_deferred(path)
