precision highp float;
uniform vec3 uPal[10]; // two stops per shape
uniform float uDim;
uniform float uAlpha;
uniform vec3 uAcc;
varying float vAlpha;
varying float vMix;
varying float vBurst;
varying float vRand;
varying float vFace;
varying vec3 vCol;
varying float vLitA;
varying float vInk;

void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if(d > 0.46) discard;           // hard-edged discs: they write depth, so the front of the head hides the back
  float soft = smoothstep(0.46, 0.3, d);

  int i0 = int(floor(clamp(vMix, 0.0, 4.0)));
  int i1 = min(i0+1, 4);
  float t = fract(vMix);
  vec3 a0 = uPal[i0*2]; vec3 a1 = uPal[i0*2+1];
  vec3 b0 = uPal[i1*2]; vec3 b1 = uPal[i1*2+1];
  vec3 ca = mix(a0, a1, vRand);
  vec3 cb = mix(b0, b1, vRand);
  vec3 col = mix(ca, cb, t);
  col = mix(col, vCol, vFace);   // the head carries its own lit colour
  col = mix(col, uAcc, vBurst * 0.7); // flash to the accent mid-flight

  float a = soft * vAlpha * uDim * uAlpha;
  a *= mix(0.9, vLitA, vFace);
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}
