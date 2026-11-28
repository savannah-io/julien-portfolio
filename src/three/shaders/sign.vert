// LET'S TALK: each dot starts in a loose ball around the head and flies to its place in the sign.
attribute vec3 aScatter;
attribute float aRand;
uniform float uT;          // 0 hidden in the head → 1 the sign
uniform float uTime;
uniform float uPixelRatio;
uniform float uSize;
uniform vec3 uFrom;        // the head, in this group's space
varying float vA;
varying float vR;
void main(){
  float t = clamp((uT - aRand * 0.45) / 0.55, 0.0, 1.0);
  float e = t * t * (3.0 - 2.0 * t);
  vec3 from = uFrom + aScatter * (0.9 + aRand * 0.6);
  vec3 p = mix(from, position, e);
  p.y += sin(e * 3.14159) * (0.5 + aRand * 0.6);                       // an arc on the way over
  p += vec3(sin(uTime * 1.3 + aRand * 40.0), cos(uTime * 1.1 + aRand * 30.0), 0.0) * 0.012;  // settled dots breathe
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = (1.7 + aRand * 1.5) * uPixelRatio * uSize * (0.6 + 0.4 * e);
  vA = smoothstep(0.0, 0.25, t) * (0.8 + 0.2 * sin(uTime * 2.0 + aRand * 50.0));
  vR = aRand;
}
