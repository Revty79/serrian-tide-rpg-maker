shader_type spatial;
render_mode diffuse_lambert;
uniform vec4 base_color : source_color = vec4(.45,.48,.4,1.);
uniform bool wood = false;
varying vec3 world;
void vertex() { world = (MODEL_MATRIX * vec4(VERTEX,1.)).xyz; }
float hash(vec3 p) { return fract(sin(dot(p,vec3(12.7,31.1,74.7)))*43758.54); }
void fragment() {
  vec3 p = world;
  float row = floor(p.y*4.);
  vec2 grid = fract(vec2(p.x+p.z+mod(row,2.)*.35,p.y)*vec2(1.4,4.));
  float mortar = step(.04,grid.x)*step(.08,grid.y);
  float grain = .88+.12*sin((p.x+p.z)*29.+sin(p.y*2.)*2.);
  ALBEDO = base_color.rgb * (wood ? grain : mix(.62,.94+.12*hash(floor(p*12.)),mortar));
  ROUGHNESS = 1.;
}
