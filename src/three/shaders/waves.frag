precision highp float;
uniform vec3 uCol;
varying float vA;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if(d > 0.5) discard;
  float a = smoothstep(0.5, 0.18, d) * vA;
  gl_FragColor = vec4(uCol, a);
  #include <colorspace_fragment>
}
