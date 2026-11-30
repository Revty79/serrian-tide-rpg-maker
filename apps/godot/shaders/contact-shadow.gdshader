shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never;
void fragment() {
	float radius = length(UV * 2.0 - 1.0);
	ALBEDO = vec3(0.055, 0.065, 0.045);
	ALPHA = (1.0 - smoothstep(0.3, 1.0, radius)) * 0.3;
}
