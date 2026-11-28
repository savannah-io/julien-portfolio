attribute vec3 aP0;
attribute vec3 aP1;
attribute vec3 aP2;
attribute vec3 aP3;
attribute vec3 aP4;
attribute vec3 aScatter;
attribute float aRand;
attribute float aSize;
attribute vec3 aNrm;       // head normal (zero when the hero is the nebula)
attribute float aMat;      // 0 skin · 1 beanie · 2 dark

uniform float uMorph;      // 0..4 continuous
uniform float uAssemble;   // 0 scattered → 1 formed (intro)
uniform float uTime;
uniform vec3 uPointer;     // world space on z=0 plane
uniform float uPointerOn;
uniform float uPixelRatio;
uniform float uScale;
uniform float uFaceOn;     // 1 when aP0 is the head
uniform vec3 uFaceCol[3];  // skin, beanie, glasses (linear)
uniform vec3 uAcc;
uniform float uHeadScale; // head size on screen relative to the design size
uniform float uDark;      // 1 on the deep-blue ground: the stipple flips, dots heavy where light lands

varying float vAlpha;
varying float vMix;        // which palette stop
varying float vBurst;
varying float vRand;
varying float vFace;       // how much this particle is still "the head"
varying vec3 vCol;         // lit head colour
varying float vLitA;       // head alpha from lighting
varying float vInk;

// --- simplex / curl noise (Ashima) ---
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
vec3 curl(vec3 p){
  const float e=0.1;
  float n1=snoise(p+vec3(0.0,e,0.0)); float n2=snoise(p-vec3(0.0,e,0.0));
  float n3=snoise(p+vec3(0.0,0.0,e)); float n4=snoise(p-vec3(0.0,0.0,e));
  float n5=snoise(p+vec3(e,0.0,0.0)); float n6=snoise(p-vec3(e,0.0,0.0));
  float x=(n1-n2)-(n3-n4); float y=(n3-n4)-(n5-n6); float z=(n5-n6)-(n1-n2);
  return normalize(vec3(x,y,z)+1e-5);
}

vec3 pick(int i){
  if(i<=0) return aP0; if(i==1) return aP1; if(i==2) return aP2; if(i==3) return aP3; return aP4;
}

void main(){
  float m = clamp(uMorph, 0.0, 4.0);
  int i0 = int(floor(m)); int i1 = min(i0+1, 4);
  float t = fract(m); if(i0==4) t = 0.0;
  // each particle leaves a little early or late → the swarm streams rather than snaps
  float t2 = clamp((t - aRand*0.35) / 0.65, 0.0, 1.0);
  float e = t2*t2*(3.0-2.0*t2);
  vec3 a = pick(i0); vec3 b = pick(i1);
  vec3 p = mix(a, b, e);
  float burst = sin(e*3.14159);
  p += curl(p*0.55 + uTime*0.08 + aRand) * burst * (0.9 + aRand*0.9);

  // head weight: particles still sitting on the scan
  int mi = int(aMat + 0.5);
  float faceW = (i0 == 0) ? (1.0 - e) * uFaceOn : (i0 == 3 ? e * uFaceOn : (i0 == 4 ? uFaceOn : 0.0));

  // idle breathing (the head holds still)
  p += curl(p*0.9 + uTime*0.05) * 0.05 * (0.5 + aRand) * (1.0 - faceW*0.94);

  // intro assembly
  // intro: everything blasts out of the head's spot to the edges of the screen, then gathers back into the shape
  // the blast is near-instant; the dots come back in seven discrete waves so the head fills up step by step
  float ex = clamp(uAssemble / 0.1, 0.0, 1.0); ex = 1.0 - pow(1.0 - ex, 4.0);
  float wave = floor(aRand * 7.0) / 7.0;
  float ga = clamp((uAssemble - 0.1 - wave * 0.62) / 0.28, 0.0, 1.0); ga = ga*ga*(3.0 - 2.0*ga);
  vec3 blastP = mix(aScatter * 0.04, aScatter, ex);
  p = mix(blastP, p, ga);
  float as = ga;

  // pointer repulsion; on the head the points also lift off along the surface normal
  vec3 d = p - uPointer;
  float r = length(d);
  float push = smoothstep(1.9, 0.0, r) * uPointerOn;
  p += normalize(d + 1e-4) * push * 0.85 * (1.0 - faceW*0.8);
  p += aNrm * push * 0.22 * faceW;

  // the head is a stipple: flat ink, dots heavier where light does not reach, back-facing dots dropped
  vec3 nv = normalize(normalMatrix * aNrm + 1e-5);
  vec3 L = normalize(vec3(-0.45, 0.55, 0.72));
  float diff = max(dot(nv, L), 0.0);
  float ink = pow(1.0 - diff, 1.35);
  ink = mix(ink, pow(diff, 1.1), uDark);
  float facing = step(0.03, nv.z);
  vCol = uFaceCol[mi];
  vLitA = (mi == 1 ? 0.34 + 0.66*ink : 0.16 + 0.84*ink) * facing; // the beanie keeps a floor so its lit side still reads
  vInk = ink * facing;
  vFace = faceW * ga;              // mid-blast the head dots are ordinary particles: bigger, blue, fully visible

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float ps = min(aSize * uScale * uPixelRatio / max(-mv.z, 0.1), 9.0 * uPixelRatio); // blast dots near the camera stay dots, not blobs
  // head dots: small, near-uniform, a little heavier in the shadow, sized to the head on screen
  float headPs = (1.25 + aSize*0.2) * uPixelRatio * uHeadScale * (0.72 + 0.55*vInk) * (0.5 + 0.5*facing);
  gl_PointSize = mix(ps * (1.0 + burst*0.6 + push*0.8), headPs * (1.0 + push*0.3), vFace);

  vAlpha = (0.6 + 0.4*as) * (1.0 - smoothstep(10.0, 18.0, -mv.z));
  vMix = m;
  vBurst = max(burst, (1.0 - ga) * ex * 0.9);
  vRand = aRand;
}
