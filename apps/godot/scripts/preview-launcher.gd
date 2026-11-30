extends Node

func _ready() -> void:
	var environment := false
	if OS.has_feature("web"):
		var bridge = JavaScriptBridge.get_interface("SerrianPreview")
		environment = bridge != null and str(bridge.get_mode()) == "environment"
	var path := "res://scenes/environment.tscn" if environment else "res://scenes/preview.tscn"
	get_tree().change_scene_to_file.call_deferred(path)
