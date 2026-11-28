precision highp float;
varying float vA;
varying float vR;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if(d > 0.5) discard;
  vec3 col = mix(vec3(1.0), vec3(0.498, 0.847, 0.961), step(0.72, vR));   // white, a few pale blue
  gl_FragColor = vec4(col, smoothstep(0.5, 0.2, d) * vA);
  #include <colorspace_fragment>
}
