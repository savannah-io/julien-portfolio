// A particle sea above and below the content: two rolling surfaces in perspective that stream toward the camera
// as the page scrolls, so the whole site reads as a journey through them. The middle of the screen stays clear.
attribute float aX;      // -1..1 across
attribute float aZ;      // 0..1 along the run (wraps as it flows)
attribute float aR;      // 0..1 random
attribute float aSide;   // -1 floor, +1 ceiling
uniform float uTime;
uniform float uFlow;     // distance travelled: slow on its own, fast while scrolling
uniform float uPixelRatio;
uniform float uAspect;
uniform float uCamZ;
uniform float uAct;      // 0..1 activity (pointer, scroll, clicks)
uniform vec2 uP1;        // lagged pointer (NDC)
uniform vec2 uHead;      // head centre in NDC
uniform float uHeadR;    // head radius in NDC (y units)
uniform float uHeadOn;   // 1 while the cloud is the head
uniform float uOn;       // fade-in after the preloader
uniform float uDark;     // 1 on the deep-blue chapter
varying float vA;

void main(){
  // depth runs 1.2 (just in front of the camera) to 48 (the horizon); it wraps as the sea streams past
  float zr = fract(aZ - uFlow * 0.03);
  float depth = mix(1.2, 48.0, pow(zr, 1.5));
  float tanH = 0.3838;                                 // tan(42deg / 2)
  float halfW = depth * tanH * uAspect;
  // columns converge toward the horizon: world x grows with depth but slower than the view does
  float x = aX * mix(halfW * 2.2, halfW * 1.25, zr) + uP1.x * depth * 0.05;

  // the surface: long swells rolling toward the camera, a cross-swell, and a short chop
  float h = sin(depth * 0.22 - uTime * 0.8 + aSide) * 0.62
          + sin(x * 0.38 + depth * 0.10 + uTime * 0.5) * 0.36
          + sin(x * 1.3 - depth * 0.5 + uTime * 1.3 + aR * 2.0) * 0.09;
  float base = 1.25;                                    // how far below / above the eye line the sea sits
  float y = aSide * (base + (aR - 0.5) * 0.10) - aSide * h * (0.6 + 0.4 * uAct) + (h * 0.25);

  vec4 mv = modelViewMatrix * vec4(x, y, uCamZ - depth, 1.0);
  vec4 clip = projectionMatrix * mv;
  vec2 ndc = clip.xy / clip.w;

  // the pointer raises a swell where it rests
  vec2 ap = (ndc - uP1) * vec2(uAspect, 1.0);
  float g = exp(-dot(ap, ap) * 4.0);
  y -= aSide * g * 0.35 * uAct;
  mv = modelViewMatrix * vec4(x, y, uCamZ - depth, 1.0);
  clip = projectionMatrix * mv;
  ndc = clip.xy / clip.w;
  gl_Position = clip;

  float ps = (1.8 + aR * 1.2) * uPixelRatio * (14.0 / depth);
  gl_PointSize = clamp(ps, 1.1 * uPixelRatio, 2.6 * uPixelRatio);

  // alpha: fog toward the horizon, a fade as points pass the camera, brighter on crests and near the pointer
  float fog = 1.0 - smoothstep(7.0, 24.0, depth);
  float nearIn = smoothstep(1.2, 3.2, depth);
  float crest = 0.35 + 0.65 * smoothstep(-0.4, 0.7, h);
  float a = 0.55 * fog * nearIn * crest * (0.6 + 0.4 * uAct) + g * 0.15 * uAct;
  a *= 0.8 + 0.2 * sin(uTime * 1.3 + aR * 40.0);
  float dh = length((ndc - uHead) * vec2(uAspect, 1.0)) / max(uHeadR * 1.3, 1e-3);
  a *= mix(1.0, smoothstep(0.7, 1.0, dh), uHeadOn);
  vA = a * uOn;
}
