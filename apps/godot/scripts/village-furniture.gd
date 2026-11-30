extends RefCounted

# Original bounded presentation geometry. Collision remains separately authored.
# Every supported item returns one MeshInstance3D, one ArrayMesh surface, no child
# nodes/textures, and local geometry contained in [-size.x/2, 0, -size.z/2]..size.
const KINDS := ["table", "chair", "counter", "shelf", "bed", "crate", "barrel", "fence"]
const MATERIAL_SHADER = preload("res://scripts/village-furniture.gdshader")
const BARREL_SEGMENTS := 16

var _material: ShaderMaterial
var _surface: SurfaceTool
var _dimensions := Vector3.ONE
var _wood := Color("#775338")
var _triangles := 0


func build(definition: Dictionary) -> MeshInstance3D:
	var kind := str(definition.get("kind", ""))
	if not KINDS.has(kind):
		return null
	var position_value: Variant = definition.get("position")
	var size_value: Variant = definition.get("size")
	if not _valid_vector(position_value) or not _valid_vector(size_value):
		return null
	var size_data: Dictionary = size_value
	_dimensions = _vector(size_data)
	if _dimensions.x <= 0.0 or _dimensions.y <= 0.0 or _dimensions.z <= 0.0:
		return null
	var yaw_value: Variant = definition.get("yaw", 0)
	if not (yaw_value is int or yaw_value is float):
		return null
	# JSON.parse_string yields numeric floats. Array.has on integer constants is
	# Variant-type-sensitive, so compare exact finite numeric values instead.
	var yaw_degrees := float(yaw_value)
	if not is_finite(yaw_degrees) or (yaw_degrees != 0.0 and yaw_degrees != 90.0):
		return null
	var color_value := str(definition.get("color", "#775338"))
	if not color_value.is_valid_html_color():
		return null
	_wood = Color(color_value)
	_wood.a = 1.0
	_triangles = 0
	_surface = SurfaceTool.new()
	_surface.begin(Mesh.PRIMITIVE_TRIANGLES)
	if _material == null:
		_material = ShaderMaterial.new()
		_material.shader = MATERIAL_SHADER
		_material.resource_name = "VillageFurnitureOpaqueWood"
	_surface.set_material(_material)
	match kind:
		"table": _table()
		"chair": _chair()
		"counter": _counter()
		"shelf": _shelf()
		"bed": _bed()
		"crate": _crate()
		"barrel": _barrel()
		"fence": _fence()
	_surface.index()
	var instance := MeshInstance3D.new()
	instance.name = "VillageFurniture_" + kind
	instance.mesh = _surface.commit()
	instance.position = _vector(position_value)
	instance.rotation.y = deg_to_rad(yaw_degrees)
	instance.set_meta("definition_id", str(definition.get("id", "")))
	instance.set_meta("kind", kind)
	instance.set_meta("floor_id", str(definition.get("floorId", "")))
	instance.set_meta("triangles", _triangles)
	instance.set_meta("presentation_only", true)
	_surface = null
	return instance


func _valid_vector(value: Variant) -> bool:
	if not value is Dictionary:
		return false
	for key: String in ["x", "y", "z"]:
		var component: Variant = value.get(key)
		if not (component is int or component is float) or not is_finite(float(component)):
			return false
	return true


func _vector(value: Dictionary) -> Vector3:
	return Vector3(float(value["x"]), float(value["y"]), float(value["z"]))


func _box(center: Vector3, extent: Vector3, color: Color, wood: bool = true) -> void:
	var half := extent * 0.5
	var points: Array[Vector3] = [
		center + Vector3(-half.x, -half.y, -half.z), center + Vector3(half.x, -half.y, -half.z),
		center + Vector3(half.x, half.y, -half.z), center + Vector3(-half.x, half.y, -half.z),
		center + Vector3(-half.x, -half.y, half.z), center + Vector3(half.x, -half.y, half.z),
		center + Vector3(half.x, half.y, half.z), center + Vector3(-half.x, half.y, half.z),
	]
	_solid(points, center, color, wood, _grain_axis(extent * _dimensions))


func _beam(first: Vector3, second: Vector3, width: float, depth: float, color: Color) -> void:
	var along := (second - first).normalized()
	var reference := Vector3.UP if absf(along.dot(Vector3.UP)) < 0.9 else Vector3.FORWARD
	var side := along.cross(reference).normalized() * width * 0.5
	var facing := along.cross(side).normalized() * depth * 0.5
	var points: Array[Vector3] = [
		first - side - facing, first + side - facing, second + side - facing, second - side - facing,
		first - side + facing, first + side + facing, second + side + facing, second - side + facing,
	]
	_solid(points, (first + second) * 0.5, color, true, _grain_axis((second - first).abs() * _dimensions))


func _solid(points: Array[Vector3], center: Vector3, color: Color, wood: bool, grain_axis: float) -> void:
	const FACES := [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [3, 2, 6, 7], [0, 3, 7, 4], [1, 5, 6, 2]]
	for face: Array in FACES:
		var outward := (points[face[0]] + points[face[1]] + points[face[2]] + points[face[3]]) * 0.25 - center
		_quad(points[face[0]], points[face[1]], points[face[2]], points[face[3]], outward, color, wood, grain_axis)


func _grain_axis(extent: Vector3) -> float:
	if extent.x >= extent.y and extent.x >= extent.z:
		return 1.0
	return 2.0 if extent.y >= extent.z else 3.0


func _quad(a: Vector3, b: Vector3, c: Vector3, d: Vector3, outward: Vector3, color: Color, wood: bool, grain_axis: float = 2.0) -> void:
	var normal := (outward / _dimensions).normalized()
	# Godot triangle front faces use clockwise winding. Normals remain outward.
	if ((b - a) * _dimensions).cross((c - a) * _dimensions).dot(normal) > 0.0:
		_triangle(a, c, b, normal, color, wood, grain_axis)
		_triangle(a, d, c, normal, color, wood, grain_axis)
	else:
		_triangle(a, b, c, normal, color, wood, grain_axis)
		_triangle(a, c, d, normal, color, wood, grain_axis)


func _triangle(a: Vector3, b: Vector3, c: Vector3, normal: Vector3, color: Color, wood: bool, grain_axis: float) -> void:
	for point: Vector3 in [a, b, c]:
		_surface.set_normal(normal)
		_surface.set_color(Color(color.r, color.g, color.b, 1.0))
		_surface.set_uv2(Vector2(1.0 if wood else 0.0, grain_axis))
		_surface.add_vertex(point * _dimensions)
	_triangles += 1


func _table() -> void:
	for x: float in [-0.39, 0.39]:
		for z: float in [-0.36, 0.36]:
			_box(Vector3(x, 0.44, z), Vector3(0.11, 0.88, 0.11), _wood.darkened(0.08))
	for z: float in [-0.35, 0.35]:
		_box(Vector3(0, 0.77, z), Vector3(0.86, 0.13, 0.08), _wood)
	for x: float in [-0.39, 0.39]:
		_box(Vector3(x, 0.77, 0), Vector3(0.08, 0.13, 0.78), _wood)
	for index: int in range(3):
		_box(Vector3(0, 0.94, (index - 1) * 0.333), Vector3(1.0, 0.12, 0.326), _wood.lightened(index * 0.025))


func _chair() -> void:
	for x: float in [-0.34, 0.34]:
		for z: float in [-0.32, 0.32]:
			_box(Vector3(x, 0.22, z), Vector3(0.11, 0.44, 0.11), _wood.darkened(0.06))
	for index: int in range(3):
		_box(Vector3((index - 1) * 0.285, 0.49, 0), Vector3(0.28, 0.10, 0.84), _wood.lightened(index * 0.025))
	for x: float in [-0.34, 0.34]:
		_box(Vector3(x, 0.72, -0.34), Vector3(0.10, 0.56, 0.10), _wood)
	_box(Vector3(0, 0.94, -0.34), Vector3(0.78, 0.12, 0.10), _wood.lightened(0.05))
	for x: float in [-0.18, 0.0, 0.18]:
		_box(Vector3(x, 0.73, -0.34), Vector3(0.10, 0.34, 0.07), _wood.darkened(0.03))


func _counter() -> void:
	_box(Vector3(0, 0.07, 0), Vector3(0.96, 0.14, 0.94), _wood.darkened(0.17))
	_box(Vector3(0, 0.49, -0.43), Vector3(0.92, 0.74, 0.10), _wood)
	for x: float in [-0.43, 0.43]:
		_box(Vector3(x, 0.49, 0), Vector3(0.10, 0.74, 0.90), _wood)
	for index: int in range(4):
		_box(Vector3((index - 1.5) * 0.225, 0.49, 0.43), Vector3(0.216, 0.74, 0.08), _wood.lightened(index * 0.015))
	_box(Vector3(0, 0.18, 0.465), Vector3(0.90, 0.10, 0.06), _wood.darkened(0.10))
	_box(Vector3(0, 0.79, 0.465), Vector3(0.90, 0.10, 0.06), _wood.darkened(0.10))
	for z: float in [-0.25, 0.25]:
		_box(Vector3(0, 0.95, z), Vector3(1.0, 0.10, 0.493), _wood.lightened(0.08))


func _shelf() -> void:
	_box(Vector3(0, 0.5, -0.455), Vector3(0.96, 1.0, 0.08), _wood.darkened(0.25))
	for x: float in [-0.45, 0.45]:
		_box(Vector3(x, 0.5, 0), Vector3(0.10, 1.0, 0.92), _wood)
	for y: float in [0.035, 0.345, 0.655, 0.965]:
		_box(Vector3(0, y, 0), Vector3(0.92, 0.07, 0.94), _wood.lightened(0.03))
	var colors: Array[Color] = [Color("#73816a"), Color("#a98155"), Color("#657f8d"), Color("#9b6759")]
	for row: int in range(3):
		for index: int in range(4):
			var height := 0.15 + (index % 3) * 0.025
			var y := 0.07 + row * 0.31 + height * 0.5
			_box(Vector3(-0.30 + index * 0.19, y, -0.10), Vector3(0.13, height, 0.49), colors[(row + index) % colors.size()], false)


func _bed() -> void:
	for x: float in [-0.42, 0.42]:
		for z: float in [-0.41, 0.41]:
			_box(Vector3(x, 0.15, z), Vector3(0.12, 0.30, 0.12), _wood.darkened(0.10))
	_box(Vector3(0, 0.27, 0), Vector3(0.96, 0.16, 0.94), _wood)
	for x: float in [-0.42, 0.42]:
		_box(Vector3(x, 0.60, -0.43), Vector3(0.12, 0.80, 0.12), _wood)
	_box(Vector3(0, 0.74, -0.43), Vector3(0.78, 0.40, 0.10), _wood.lightened(0.03))
	_box(Vector3(0, 0.42, 0.43), Vector3(0.95, 0.42, 0.10), _wood.lightened(0.03))
	_box(Vector3(0, 0.43, 0), Vector3(0.84, 0.16, 0.80), Color("#e2d5b8"), false)
	_box(Vector3(0, 0.535, -0.23), Vector3(0.59, 0.09, 0.23), Color("#f0e5cf"), false)
	_box(Vector3(0, 0.53, 0.15), Vector3(0.86, 0.05, 0.50), Color("#637f81"), false)


func _crate() -> void:
	_box(Vector3(0, 0.5, 0), Vector3(0.85, 0.85, 0.85), _wood.darkened(0.14))
	for x: float in [-0.44, 0.44]:
		for z: float in [-0.44, 0.44]:
			_box(Vector3(x, 0.5, z), Vector3(0.12, 1.0, 0.12), _wood)
	for y: float in [0.06, 0.94]:
		for z: float in [-0.44, 0.44]:
			_box(Vector3(0, y, z), Vector3(0.88, 0.12, 0.12), _wood.lightened(0.035))
		for x: float in [-0.44, 0.44]:
			_box(Vector3(x, y, 0), Vector3(0.12, 0.12, 0.88), _wood.lightened(0.035))
	for z: float in [-0.455, 0.455]:
		_beam(Vector3(-0.36, 0.16, z), Vector3(0.36, 0.84, z), 0.075, 0.035, _wood.lightened(0.09))


func _barrel() -> void:
	var heights: Array[float] = [0.0, 0.08, 0.5, 0.92, 1.0]
	var radii: Array[float] = [0.40, 0.45, 0.48, 0.45, 0.40]
	for band: int in range(heights.size() - 1):
		_ring(heights[band], heights[band + 1], radii[band], radii[band + 1], _wood, true)
	_ring(0.16, 0.205, 0.475, 0.478, Color("#56575a"), false)
	_ring(0.795, 0.84, 0.478, 0.475, Color("#56575a"), false)
	_cap(0.0, 0.40, false, _wood.darkened(0.12))
	_cap(1.0, 0.40, true, _wood.lightened(0.10))


func _ring(bottom: float, top: float, lower_radius: float, upper_radius: float, color: Color, wood: bool) -> void:
	for segment: int in range(BARREL_SEGMENTS):
		var first := TAU * segment / BARREL_SEGMENTS
		var second := TAU * (segment + 1) / BARREL_SEGMENTS
		var middle := (first + second) * 0.5
		var outward := Vector3(cos(middle), -(upper_radius - lower_radius) / (top - bottom), sin(middle))
		var shade := color.lightened(0.035) if segment % 2 == 0 and wood else color
		_quad(Vector3(cos(first) * lower_radius, bottom, sin(first) * lower_radius),
			Vector3(cos(second) * lower_radius, bottom, sin(second) * lower_radius),
			Vector3(cos(second) * upper_radius, top, sin(second) * upper_radius),
			Vector3(cos(first) * upper_radius, top, sin(first) * upper_radius), outward, shade, wood)


func _cap(height: float, radius: float, top: bool, color: Color) -> void:
	var normal := Vector3.UP if top else Vector3.DOWN
	for segment: int in range(BARREL_SEGMENTS):
		var first := TAU * segment / BARREL_SEGMENTS
		var second := TAU * (segment + 1) / BARREL_SEGMENTS
		var a := Vector3(0, height, 0)
		var b := Vector3(cos(first) * radius, height, sin(first) * radius)
		var c := Vector3(cos(second) * radius, height, sin(second) * radius)
		if ((b - a) * _dimensions).cross((c - a) * _dimensions).dot(normal) > 0.0:
			_triangle(a, c, b, normal, color, true, 1.0)
		else:
			_triangle(a, b, c, normal, color, true, 1.0)


func _fence() -> void:
	for x: float in [-0.46, 0.46]:
		_box(Vector3(x, 0.48, 0), Vector3(0.065, 0.96, 0.85), _wood.darkened(0.07))
		_box(Vector3(x, 0.97, 0), Vector3(0.08, 0.06, 1.0), _wood.lightened(0.04))
	for y: float in [0.31, 0.73]:
		_box(Vector3(0, y, 0), Vector3(0.87, 0.12, 0.40), _wood)
	for x: float in [-0.23, 0.0, 0.23]:
		_box(Vector3(x, 0.49, 0), Vector3(0.055, 0.85, 0.45), _wood.lightened(0.025))
	_beam(Vector3(-0.39, 0.17, 0), Vector3(0.39, 0.87, 0), 0.045, 0.30, _wood.darkened(0.02))
