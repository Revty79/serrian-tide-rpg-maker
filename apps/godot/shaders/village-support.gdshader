shader_type spatial;
render_mode diffuse_lambert;

// Reuse the registered illustrated stone on terrace tops and vertical faces.
uniform sampler2D stone_texture : source_color, repeat_enable, filter_linear_mipmap;
varying vec3 world_position;
varying vec3 world_normal;
void vertex() {
    world_position = (MODEL_MATRIX * vec4(VERTEX,1.)).xyz;
    world_normal = normalize(mat3(MODEL_MATRIX) * NORMAL);
}
void fragment() {
    vec3 weights = pow(abs(normalize(world_normal)),vec3(4.));
    weights /= max(weights.x+weights.y+weights.z,.0001);
    vec3 color = texture(stone_texture,world_position.zy*.35).rgb*weights.x;
    color += texture(stone_texture,world_position.xz*.25).rgb*weights.y;
    color += texture(stone_texture,world_position.xy*.35).rgb*weights.z;
    ALBEDO = color*vec3(.72,.72,.68);
    ROUGHNESS = 1.;
}
