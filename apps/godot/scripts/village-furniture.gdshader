shader_type spatial;
render_mode diffuse_lambert;

// One opaque material/surface for wood, fabric, books and metal-colored hoops.
// UV2.x marks wood; UV2.y selects the longest local part axis for grain direction.
varying vec3 item_position;

void vertex() {
	item_position = VERTEX;
}

void fragment() {
	float along = item_position.x;
	float across = item_position.z + item_position.y * 0.25;
	if (UV2.y > 1.5 && UV2.y < 2.5) {
		along = item_position.y;
		across = item_position.x + item_position.z * 0.3;
	} else if (UV2.y > 2.5) {
		along = item_position.z;
		across = item_position.x + item_position.y * 0.25;
	}
	float grain = 0.975 + 0.025 * sin(across * 68.0 + sin(along * 4.0) * 2.0 + sin(along * 13.0) * 0.3);
	ALBEDO = COLOR.rgb * mix(1.0, grain, clamp(UV2.x, 0.0, 1.0));
	ROUGHNESS = 0.91;
}
