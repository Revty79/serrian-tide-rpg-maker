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
uniform int road_count = 0;
uniform vec4 roads[24];
uniform vec2 road_meta[24];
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
 float dirt=0.0;
 float paving=0.0;
 for(int i=0;i<24;i++){
  if(i>=road_count) break;
  vec2 a=roads[i].xy,b=roads[i].zw;
  vec2 direction=b-a;
  float t=clamp(dot(p-a,direction)/max(.001,dot(direction,direction)),0.,1.);
  float distance_to_road=length(p-a-direction*t)+n*.22;
  float blend=1.-smoothstep(road_meta[i].x*.45,road_meta[i].x*.5+.65,distance_to_road);
  if(road_meta[i].y>.5) paving=max(paving,blend); else dirt=max(dirt,blend);
 }
 float stone=1.0-smoothstep(plaza_radius-2.0,plaza_radius+1.0,length(p-vec2(0.,-1.))+n);
 float sand=smoothstep(sand_edge-3.0,sand_edge+3.0,p.y+n*2.0);
 vec3 color=mix(varied(layer0,p),varied(layer1,p),dirt);
 color=mix(color,varied(layer2,p),max(stone,paving));
 color=mix(color,varied(layer3,p),sand);
 // A restrained grade brings the saturated test ground closer to painted facades.
 // Source PNGs, placements and physical definitions remain unchanged.
 float luminance=dot(color,vec3(.2126,.7152,.0722));
 color=mix(color,vec3(luminance),.12)*vec3(.96,.98,1.02);
 ALBEDO=color*(.96+.07*noise(p*.17));
 ROUGHNESS=1.0;
}
