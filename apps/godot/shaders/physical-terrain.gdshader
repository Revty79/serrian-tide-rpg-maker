shader_type spatial;
render_mode diffuse_lambert;
uniform sampler2D layer0 : source_color, filter_linear_mipmap, repeat_disable;
uniform sampler2D layer1 : source_color, filter_linear_mipmap, repeat_disable;
uniform sampler2D layer2 : source_color, filter_linear_mipmap, repeat_disable;
uniform sampler2D layer3 : source_color, filter_linear_mipmap, repeat_disable;
uniform float tile_metres = 4.0;
uniform float path_width = 3.0;
uniform float plaza_radius = 9.0;
uniform float sand_edge = 17.0;
varying vec2 world_xz;

float hash21(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p) {
 vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
 return mix(mix(hash21(i),hash21(i+vec2(1.,0.)),f.x),mix(hash21(i+vec2(0.,1.)),hash21(i+vec2(1.,1.)),f.x),f.y);
}
vec2 mirror_uv(vec2 p) { return clamp(1.0-abs(mod(p,2.0)-1.0),vec2(.002),vec2(.998)); }
vec3 varied(sampler2D image, vec2 p) {
 vec2 q=p/tile_metres;
 vec2 r=mat2(vec2(.8,.6),vec2(-.6,.8))*q*.79+vec2(3.17,8.61);
 return mix(texture(image,mirror_uv(q)).rgb,texture(image,mirror_uv(r)).rgb,.10+.20*noise(p*.11));
}
void vertex() { world_xz=(MODEL_MATRIX*vec4(VERTEX,1.0)).xz; }
void fragment() {
 vec2 p=world_xz;
 float n=(noise(p*.45)-.5)*1.4+(noise(p*.13)-.5)*1.5;
 float road=abs(p.y-3.0*sin(p.x*.075)-4.0)+n;
 float dirt=1.0-smoothstep(path_width*.45,path_width+1.2,road);
 float stone=1.0-smoothstep(plaza_radius-2.0,plaza_radius+1.0,length(p-vec2(0.,-1.))+n);
 float sand=smoothstep(sand_edge-3.0,sand_edge+3.0,p.y+n*2.0);
 vec3 color=mix(varied(layer0,p),varied(layer1,p),dirt);
 color=mix(color,varied(layer2,p),stone);
 color=mix(color,varied(layer3,p),sand);
 ALBEDO=color*(.96+.07*noise(p*.17));
 ROUGHNESS=1.0;
}
