extends SceneTree

const Sharing = preload("res://scripts/village-skin-sharing.gd")
var _checks := 0
func require(condition: bool, message: String) -> bool:
	_checks += 1
	if not condition:
		push_error(message)
		quit(1)
	return condition

func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	if not require(args.size()==1,"Supply registered assets directory"): return
	var catalog: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(args[0].path_join("manifests/appearance.json")))
	var canonical: Skin
	var files := 0
	var bindings := 0
	for resource: Dictionary in catalog["resources"]:
		for variant: Dictionary in resource["variants"]:
			var state := GLTFState.new()
			var document := GLTFDocument.new()
			if not require(document.append_from_file(args[0].path_join("runtime/appearance").path_join(variant["file"]),state,GLTFDocument.IMPORT_FLAG_USE_NAMED_SKIN_BINDS)==OK,"Registered GLB import"): return
			var model := document.generate_scene(state)
			if not require(model!=null,"Imported scene missing"): return
			var skeleton: Skeleton3D = model.find_children("*","Skeleton3D",true,false)[0]
			var anchors := Node3D.new()
			anchors.name = "AppearanceAnchors"
			skeleton.add_child(anchors)
			for standard: Dictionary in catalog["attachmentStandards"]:
				var anchor := BoneAttachment3D.new()
				anchor.name = "Anchor_"+str(standard["id"]).replace("-","_")
				anchors.add_child(anchor)
				anchor.add_child(Node3D.new())
			var actual_socket := BoneAttachment3D.new()
			actual_socket.name = "Socket_left"
			skeleton.add_child(actual_socket)
			if not require(Sharing.prune_diagnostic_anchors(skeleton)==15 and not is_instance_valid(anchors),"Empty diagnostic anchors not disposed"): return
			if not require(is_instance_valid(actual_socket) and actual_socket.get_parent()==skeleton,"Actual equipment socket disposed"): return
			var meshes: Array[MeshInstance3D] = []
			var originals: Array[Skin] = []
			for mesh: MeshInstance3D in model.find_children("*","MeshInstance3D",true,false):
				if mesh.skin==null: continue
				if canonical==null: canonical = mesh.skin
				if not require(Sharing.equivalent(canonical,mesh.skin),"Actual imported Skin differs from canonical ordered binds"): return
				mesh.skin = mesh.skin.duplicate() as Skin
				meshes.append(mesh)
				originals.append(mesh.skin)
				bindings += 1
			if not require(not meshes.is_empty(),"No registered skinned mesh"): return
			var rejected := originals[0].duplicate() as Skin
			rejected.set_bind_name(0,"unregistered-root")
			meshes[0].skin = rejected
			if not require(not Sharing.share(model,skeleton)["shared"],"Changed bind identity accepted"): return
			for i in range(1,meshes.size()):
				if not require(meshes[i].skin==originals[i],"Rejected sharing partially changed another mesh"): return
			meshes[0].skin = originals[0]
			var different_pose := originals[0].duplicate() as Skin
			var pose := different_pose.get_bind_pose(0)
			pose.origin.y += .01
			different_pose.set_bind_pose(0,pose)
			if not require(not Sharing.equivalent(canonical,different_pose),"Changed inverse bind accepted"): return
			var result := Sharing.share(model,skeleton)
			if not require(bool(result["shared"]) and int(result["after"])==1,"Equivalent native Skin sharing failed"): return
			for mesh: MeshInstance3D in meshes:
				if not require(mesh.skin==meshes[0].skin and Sharing.equivalent(canonical,mesh.skin),"Shared mapping changed"): return
			model.free()
			files += 1
	if not require(files==30,"Registered appearance file count changed"): return
	print("Native Skin sharing passed: ",_checks," assertions;",files," actual registered GLBs;",bindings," mesh bindings; exact ordered named binds/rests, one Skin per actor and atomic rejection.")
	quit(0)
