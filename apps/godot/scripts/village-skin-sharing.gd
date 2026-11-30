extends RefCounted

# Meshes remain modular, removable and independently verified. Only equivalent
# native Skin resources are shared by the mesh instances of this one actor.
static func equivalent(a: Skin, b: Skin) -> bool:
	if a==null or b==null or a.get_bind_count()!=53 or b.get_bind_count()!=53: return false
	for i in range(53):
		if a.get_bind_name(i)!=b.get_bind_name(i) or a.get_bind_bone(i)!=b.get_bind_bone(i) or a.get_bind_pose(i)!=b.get_bind_pose(i): return false
	return true

static func prune_diagnostic_anchors(skeleton: Skeleton3D) -> int:
	var group := skeleton.get_node_or_null("AppearanceAnchors")
	if group==null or not group.find_children("*","MeshInstance3D",true,false).is_empty(): return 0
	for child: Node in group.get_children():
		if not child is BoneAttachment3D or not str(child.name).begins_with("Anchor_"): return 0
	var count := group.find_children("*","Node",true,false).size()+1
	skeleton.remove_child(group)
	group.free()
	return count

static func share(root: Node3D, skeleton: Skeleton3D) -> Dictionary:
	var candidates: Array[MeshInstance3D] = []
	var skins: Dictionary = {}
	var canonical: Skin
	for mesh: MeshInstance3D in root.find_children("*","MeshInstance3D",true,false):
		if mesh.skin==null: continue
		if mesh.get_node_or_null(mesh.skeleton)!=skeleton: return {"shared":false,"reason":"foreign-skeleton"}
		if canonical==null: canonical = mesh.skin
		for i in range(canonical.get_bind_count()):
			if str(canonical.get_bind_name(i)).is_empty() or skeleton.find_bone(canonical.get_bind_name(i))<0: return {"shared":false,"reason":"unknown-bind-name"}
		# Verify every binding before changing any instance. Incompatibility keeps
		# the complete original modular presentation, with no speculative remap.
		if not equivalent(canonical,mesh.skin): return {"shared":false,"reason":"different-bind-map"}
		candidates.append(mesh)
		skins[mesh.skin.get_instance_id()] = true
	if candidates.is_empty(): return {"shared":false,"reason":"no-skinned-meshes"}
	for mesh: MeshInstance3D in candidates: mesh.skin = canonical
	return {"shared":true,"meshes":candidates.size(),"before":skins.size(),"after":1}
