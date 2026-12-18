import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import vert from './shaders/particles.vert?raw'
import frag from './shaders/particles.frag?raw'
import wvert from './shaders/waves.vert?raw'
import wfrag from './shaders/waves.frag?raw'
import { buildAll, text as textShape } from '../lib/shapes'
import svert from './shaders/sign.vert?raw'
import sfrag from './shaders/sign.frag?raw'
import { loadFace, type Face } from '../lib/face'
import { live, snap, useStore } from '../store'

// light theme: ink + Panthers blue on white
const PAL = [
  '#101820', '#0fa8dc', // 0 nebula (fallback)
  '#0fa8dc', '#0085ca', // 1 columns
  '#101820', '#0fa8dc', // 2 helix
  '#0085ca', '#101820', // 3 lattice
  '#ffffff', '#7fd8f5', // 4 text (on the deep-blue closing chapter)
].map((c) => new THREE.Color(c).convertSRGBToLinear())
// head: shadow and lit colour per material (skin, beanie, glasses)
const FACE = ['#101820', '#0085ca', '#101820'].map((c) => new THREE.Color(c).convertSRGBToLinear())
// on the deep-blue closing ground the head goes white with a bright blue beanie
const FACE_DARK = ['#ffffff', '#4cc4ea', '#ffffff'].map((c) => new THREE.Color(c).convertSRGBToLinear())
const ACC = new THREE.Color('#0fa8dc').convertSRGBToLinear()
// the wave field: Panthers blue on the light grounds, pale blue on the deep-blue closing chapter
const WAVE_LIGHT = new THREE.Color('#0085ca').convertSRGBToLinear()
const WAVE_DARK = new THREE.Color('#7fd8f5').convertSRGBToLinear()

// per-shape framing: group offset, tilt, how much it spins
const POSE = [
  { o: new THREE.Vector3(2.75, 1.1, 0), tx: 0.0, spin: 0, s: 0.7, dim: 1.0 },     // hero: the head, right, faces the camera
  { o: new THREE.Vector3(2.7, 1.2, 0), tx: 0.5, spin: 0.6, s: 0.62, dim: 0.6 },  // work: chart, top right
  { o: new THREE.Vector3(3.4, -1.9, 0), tx: 0.1, spin: 1.4, s: 0.5, dim: 0.7 },  // experience: helix, bottom right corner
  { o: new THREE.Vector3(2.9, 0.9, 0), tx: 0.55, spin: 0.8, s: 0.62, dim: 0.42 }, // stack: lattice, top right
  { o: new THREE.Vector3(2.6, 0.9, 0), tx: 0.0, spin: 0, s: 0.7, dim: 1.0 },      // contact: the head again, right (fallback when no stage box)
]
// phone framing: everything sits above the copy, the text shape shrinks to the screen width
// the shapes sit high in the top-right margin behind the chapter heading and stay faint, never behind the body copy
const MOBILE = [
  { o: new THREE.Vector3(0.25, 1.28, 0), s: 0.6, dim: 1.0 },
  { o: new THREE.Vector3(1.5, 2.9, 0), s: 0.24, dim: 0.22 },
  { o: new THREE.Vector3(1.7, 2.6, 0), s: 0.26, dim: 0.18 },
  { o: new THREE.Vector3(1.5, 2.9, 0), s: 0.25, dim: 0.16 },
  { o: new THREE.Vector3(0.25, 1.9, 0), s: 0.4, dim: 1.0 },
]

const damp = THREE.MathUtils.damp

function Particles({ count, mobile }: { count: number; mobile: boolean }) {
  const [ready, setReady] = useState<{ face: Face | null } | null>(null)
  useEffect(() => {
    // the text shape is sampled from a canvas, so the display font must be in before we build; the head is fetched alongside
    // phones get the 32k-point bake (a third of the bytes); index.html starts the fetch before this code runs
    let on = true
    const fonts = Promise.race([document.fonts.load("800 150px 'Bricolage Grotesque'").then(() => document.fonts.ready), new Promise((r) => setTimeout(r, 4000))]).catch(() => null)
    const face = Promise.race([loadFace(mobile ? '/face-m.bin' : '/face.bin'), new Promise<null>((r) => setTimeout(() => r(null), 12000))])
    Promise.all([fonts, face]).then(([, f]) => on && setReady({ face: f }))
    return () => { on = false }
  }, [])
  if (!ready) return null
  // the baked file may hold fewer points than asked for; never fall back to the sphere over a count mismatch
  return <Cloud count={ready.face ? Math.min(count, ready.face.n) : count} face={ready.face} />
}

function Cloud({ count, face }: { count: number; face: Face | null }) {
  const mat = useRef<THREE.ShaderMaterial>(null!)
  const grp = useRef<THREE.Group>(null!)
  const { camera, size } = useThree()
  const data = useMemo(() => buildAll(count, face), [count, face])
  const setReady = useStore((s) => s.setReady)

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(data.targets[0], 3))
    data.targets.forEach((t, i) => g.setAttribute(`aP${i}`, new THREE.BufferAttribute(t, 3)))
    g.setAttribute('aScatter', new THREE.BufferAttribute(data.scatter, 3))
    g.setAttribute('aRand', new THREE.BufferAttribute(data.rand, 1))
    g.setAttribute('aSize', new THREE.BufferAttribute(data.size, 1))
    g.setAttribute('aNrm', new THREE.BufferAttribute(data.nrm, 3))
    g.setAttribute('aMat', new THREE.BufferAttribute(data.cls, 1))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 20)
    return g
  }, [data])

  const uniforms = useMemo(
    () => ({
      uMorph: { value: 0 },
      uAssemble: { value: snap ? 1 : 0 },
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector3(99, 99, 0) },
      uPointerOn: { value: 0 },
      uPixelRatio: { value: 1 },
      uScale: { value: 13 },
      uPal: { value: PAL },
      uDim: { value: 1 },
      uAlpha: { value: 1 },
      uFaceOn: { value: data.face ? 1 : 0 },
      uFaceCol: { value: FACE.map((c) => c.clone()) },
      uDark: { value: 0 },
      uAcc: { value: ACC },
      uHeadScale: { value: 1 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  useEffect(() => {
    live.count = count
    live.assemble = 1 // the head has arrived: play the intro
    setReady(true)
  }, [setReady, count])

  const tmp = useMemo(() => ({ v: new THREE.Vector3(), o: new THREE.Vector3(), spin: 0, ray: new THREE.Ray(), plane: new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), stage: { o: new THREE.Vector3(2.7, 0.9, 0), s: 0.7, dim: 1 }, born: false }), [])
  const stageRef = useRef<HTMLElement[] | null>(null)
  const bgCol = useMemo(() => new THREE.Color(), [])

  useFrame((state, dt) => {
    const d = snap ? 10 : Math.min(dt, 1 / 30)
    const u = uniforms
    u.uTime.value += snap ? 0.016 : d
    u.uPixelRatio.value = state.gl.getPixelRatio()
    u.uScale.value = size.width < 760 ? 10 : 13
    u.uMorph.value = damp(u.uMorph.value, live.morph, 9, d)
    // the intro runs on a clock, not a damp: a fast blast needs the early part at full speed
    if (snap) u.uAssemble.value = 1
    else if (live.assemble > 0.5) u.uAssemble.value = Math.min(1, u.uAssemble.value + d / 1.7)
    live.intro = u.uAssemble.value
    // the head comes first; once it has formed, everything else fades in
    if (!tmp.born && (snap || live.intro >= 0.82)) {
      tmp.born = true
      document.body.classList.add('is-born')
      document.querySelectorAll('.hero .rv, .hero .fade').forEach((el) => el.classList.add('in'))
    }

    const m = u.uMorph.value
    const i0 = Math.min(Math.floor(m), 4), i1 = Math.min(i0 + 1, 4), t = m - i0
    const e = t * t * (3 - 2 * t)
    const A = POSE[i0], B = POSE[i1]
    const small = size.width < 760
    // the hero pose comes from the layout: the head fills the stage box the hero leaves for it, so it never sits on the type
    // the head lives in whichever stage box is most on screen (hero, then the story turntable)
    let stage: HTMLElement | null = null
    if (data.face && (i0 === 0 || i0 >= 3)) {
      if (!stageRef.current) stageRef.current = Array.from(document.querySelectorAll<HTMLElement>('[data-head-stage]'))
      let best = -1
      const stages = stageRef.current
      for (let idx = 0; idx < stages.length; idx++) {
        const r = stages[idx].getBoundingClientRect()
        const vis = Math.max(0, Math.min(r.bottom, size.height) - Math.max(r.top, 0)) * Math.max(0, Math.min(r.right, size.width) - Math.max(r.left, 0))
        if (vis > best) { best = vis; stage = stages[idx]; live.stage = idx }
      }
    }
    if (stage) {
      const r = stage.getBoundingClientRect()
      const visH = 2 * camera.position.z * Math.tan(((camera as THREE.PerspectiveCamera).fov * Math.PI) / 360)
      const pxPerUnit = size.height / visH
      const cx = ((r.left + r.width / 2) / size.width) * 2 - 1
      const cy = 1 - ((r.top + r.height / 2) / size.height) * 2
      tmp.stage.o.set((cx * visH * (size.width / size.height)) / 2, (cy * visH) / 2, 0)
      tmp.stage.s = Math.max(0.2, Math.min((r.height * 0.94) / pxPerUnit / 3.4, (r.width * 0.95) / pxPerUnit / 3.2))
    }
    const MA = (i0 === 0 || i0 === 4) && stage ? tmp.stage : small ? MOBILE[i0] : A
    const MB = i1 === 4 && stage ? tmp.stage : small ? MOBILE[i1] : B
    tmp.o.lerpVectors(MA.o, MB.o, e)
    tmp.o.x += live.hide * 3.5
    grp.current.position.lerp(tmp.o, 1 - Math.exp(-9 * d))
    const sc = THREE.MathUtils.lerp(MA.s, MB.s, e)
    grp.current.scale.setScalar(damp(grp.current.scale.x, sc, 9, d))
    // additive overlap grows as the cloud shrinks; keep the summed brightness in the range the tone mapper likes
    // the process chapter is text only: the cloud fades out and drifts off until the contact chapter calls it back
    u.uDim.value = THREE.MathUtils.lerp(MA.dim, MB.dim, e) * (1 - live.hide)

    const spin = THREE.MathUtils.lerp(A.spin, B.spin, e)
    if (m < 3.02 && !snap) tmp.spin += d * 0.22 * spin
    let ang = ((tmp.spin + Math.PI) % (Math.PI * 2)) - Math.PI
    // the head and the text both face the camera: unwind whatever the cloud spun in between
    const f4 = THREE.MathUtils.smoothstep(m, 3, 4)
    const f0 = data.face ? THREE.MathUtils.smoothstep(m, 0, 1) : 1
    ang *= (1 - f4) * f0
    const tiltX = THREE.MathUtils.lerp(A.tx, B.tx, e)
    const px = live.px, py = live.py
    // the head turns to follow the pointer and sways a little on its own
    const head = data.face ? Math.max(1 - f0, f4) : 0
    u.uAlpha.value = 1 // opaque points on a light ground; density no longer stacks brightness
    const t0 = u.uTime.value
    // the head sits off-axis, so turn it to look at the camera (leaving a touch of three-quarter view)
    const look = -Math.atan2(grp.current.position.x, camera.position.z) * 0.75 * head
    const yaw = look + px * (0.25 + 0.3 * head) + Math.sin(t0 * 0.5) * 0.06 * head + live.turn * Math.PI * 2 * head
    const pitch = -py * (0.18 + 0.14 * head) + Math.sin(t0 * 0.37) * 0.03 * head
    grp.current.rotation.y = damp(grp.current.rotation.y, ang + yaw, 11, d)
    grp.current.rotation.x = damp(grp.current.rotation.x, tiltX + pitch, 11, d)

    // pointer → world on z=0 plane → group local
    tmp.v.set(px, py, 0.5).unproject(camera)
    tmp.ray.origin.copy(camera.position)
    tmp.ray.direction.copy(tmp.v).sub(camera.position).normalize()
    const hit = tmp.ray.intersectPlane(tmp.plane, tmp.v)
    if (hit) {
      grp.current.worldToLocal(hit)
      u.uPointer.value.lerp(hit, 1 - Math.exp(-10 * d))
    }
    u.uPointerOn.value = damp(u.uPointerOn.value, live.pointerOn, 5, d)

    // the head flips to white on the deep-blue ground
    const lum = live.bg[0] * 0.3 + live.bg[1] * 0.59 + live.bg[2] * 0.11
    const dark = THREE.MathUtils.smoothstep(1 - lum, 0.5, 0.8)
    u.uDark.value = damp(u.uDark.value, dark, 5, d)
    for (let k = 0; k < 3; k++) u.uFaceCol.value[k].lerpColors(FACE[k], FACE_DARK[k], u.uDark.value)

    // where the head is on screen, for the beams canvas, the tag and the sign
    live.head = head
    live.headWX = grp.current.position.x; live.headWY = grp.current.position.y; live.headWS = grp.current.scale.x
    tmp.v.copy(grp.current.position).project(camera)
    live.headX = ((tmp.v.x + 1) / 2) * size.width
    live.headY = ((1 - tmp.v.y) / 2) * size.height
    tmp.v.set(1.6 * grp.current.scale.x, 0, 0).add(grp.current.position).project(camera)
    live.headR = Math.abs(((tmp.v.x + 1) / 2) * size.width - live.headX)
    u.uHeadScale.value = THREE.MathUtils.clamp(live.headR / 200, 0.55, 1.6) * (small ? 0.85 : 1)

    // chapter ground colour
    const bgNow = state.scene.background as THREE.Color
    bgCol.setRGB(live.bg[0], live.bg[1], live.bg[2], THREE.SRGBColorSpace) // chapter grounds are sRGB hex; the clear colour is not tone-mapped
    bgNow.lerp(bgCol, 1 - Math.exp(-5 * d))

    // camera breathes with scroll
    camera.position.z = damp(camera.position.z, 7.4 + Math.sin(m * 1.3) * 0.5, 3, d)
    camera.lookAt(0, 0, 0)
  })

  return (
    <group ref={grp}>
      <points geometry={geo} frustumCulled={false}>
        <shaderMaterial
          ref={mat}
          vertexShader={vert}
          fragmentShader={frag}
          uniforms={uniforms}
          transparent
          depthWrite
          depthTest
          blending={THREE.NormalBlending}
        />
      </points>
    </group>
  )
}

// The closing sign: LET'S TALK in dots that shoot out of the head and settle in the box beside it
function Sign({ count }: { count: number }) {
  const { camera, size } = useThree()
  const grp = useRef<THREE.Group>(null!)
  const geo = useMemo(() => {
    const pos = textShape(count, ["LET'S", 'TALK'])
    const sc = new Float32Array(count * 3), r = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      const u = Math.random(), v = Math.random(), th = u * Math.PI * 2, ph = Math.acos(2 * v - 1), rr = 0.9 + Math.random() * 0.5
      sc[i * 3] = rr * Math.sin(ph) * Math.cos(th); sc[i * 3 + 1] = rr * Math.sin(ph) * Math.sin(th); sc[i * 3 + 2] = rr * Math.cos(ph)
      r[i] = Math.random()
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aScatter', new THREE.BufferAttribute(sc, 3))
    g.setAttribute('aRand', new THREE.BufferAttribute(r, 1))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 40)
    return g
  }, [count])
  const uniforms = useMemo(() => ({
    uT: { value: 0 }, uTime: { value: 0 }, uPixelRatio: { value: 1 }, uSize: { value: 1 }, uFrom: { value: new THREE.Vector3(4, 0, 0) },
  }), [])
  const st = useMemo(() => ({ box: null as HTMLElement | null, v: new THREE.Vector3() }), [])
  useFrame((state, dt) => {
    const d = snap ? 10 : Math.min(dt, 1 / 30)
    const u = uniforms
    u.uTime.value += snap ? 0.016 : d
    u.uPixelRatio.value = state.gl.getPixelRatio()
    const m = live.morph
    u.uT.value = damp(u.uT.value, THREE.MathUtils.smoothstep(m, 3.15, 3.95), 4, d)
    if (!st.box) st.box = document.querySelector<HTMLElement>('[data-sign-stage]')
    const g = grp.current
    if (st.box) {
      const r = st.box.getBoundingClientRect()
      const visH = 2 * camera.position.z * Math.tan(((camera as THREE.PerspectiveCamera).fov * Math.PI) / 360)
      const pxPerUnit = size.height / visH
      const cx = ((r.left + r.width / 2) / size.width) * 2 - 1
      const cy = 1 - ((r.top + r.height / 2) / size.height) * 2
      g.position.set((cx * visH * (size.width / size.height)) / 2, (cy * visH) / 2, 0)
      const sc = Math.max(0.15, Math.min((r.width * 0.94) / pxPerUnit / 6.2, (r.height * 0.9) / pxPerUnit / 1.9))
      g.scale.setScalar(sc)
      u.uSize.value = THREE.MathUtils.clamp(sc / 0.8, 0.5, 1.6)
    }
    // where the head is, in the sign's own space: that is where the dots start
    st.v.set(live.headWX, live.headWY, 0)
    g.worldToLocal(st.v)
    u.uFrom.value.copy(st.v)
  })
  return (
    <group ref={grp}>
      <points geometry={geo} frustumCulled={false} renderOrder={1}>
        <shaderMaterial vertexShader={svert} fragmentShader={sfrag} uniforms={uniforms} transparent depthWrite={false} depthTest={false} blending={THREE.NormalBlending} />
      </points>
    </group>
  )
}

// A particle sea above and below the content that streams toward the camera as the page scrolls
function Waves({ count: want }: { count: number }) {
  const { camera, size } = useThree()
  const mobile = useStore((s) => s.mobile)
  const geo = useMemo(() => {
    let count = want
    // a grid per surface: rows at fixed depths and columns across, so the swells read as curved dotted lines in perspective
    const C = mobile ? 100 : 240, R = Math.max(8, Math.floor(count / 2 / C))
    const n = 2 * R * C
    const x = new Float32Array(n), z = new Float32Array(n), r = new Float32Array(n), side = new Float32Array(n)
    let i = 0
    for (let sd = -1; sd <= 1; sd += 2) for (let row = 0; row < R; row++) for (let col = 0; col < C; col++) {
      x[i] = ((col + 0.5) / C) * 2 - 1 + (Math.random() - 0.5) * 0.3 / C
      z[i] = (row + (sd > 0 ? 0.5 : 0)) / R
      r[i] = Math.random()
      side[i] = sd
      i++
    }
    count = n
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
    g.setAttribute('aX', new THREE.BufferAttribute(x, 1))
    g.setAttribute('aZ', new THREE.BufferAttribute(z, 1))
    g.setAttribute('aR', new THREE.BufferAttribute(r, 1))
    g.setAttribute('aSide', new THREE.BufferAttribute(side, 1))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 100)
    return g
  }, [want, mobile])
  const uniforms = useMemo(() => ({
    uTime: { value: 0 }, uFlow: { value: 0 }, uPixelRatio: { value: 1 }, uAspect: { value: 1 }, uCamZ: { value: 7.4 },
    uAct: { value: snap ? 0.7 : 0 }, uP1: { value: new THREE.Vector2(-0.3, -0.1) },
    uHead: { value: new THREE.Vector2(9, 9) }, uHeadR: { value: 0.01 }, uHeadOn: { value: 0 }, uOn: { value: snap ? 1 : 0 },
    uDark: { value: 0 }, uCol: { value: WAVE_LIGHT.clone() },
  }), [])
  const st = useMemo(() => ({ lastY: 0, lastPx: 0, lastPy: 0, act: 0, vel: 0, tgt: new THREE.Vector2(-0.3, -0.1) }), [])

  useEffect(() => {
    const down = () => { st.act = 1 }
    window.addEventListener('pointerdown', down, { passive: true })
    return () => window.removeEventListener('pointerdown', down)
  }, [st])

  useFrame((state, dt) => {
    const d = snap ? 0.016 : Math.min(dt, 1 / 30)
    const u = uniforms
    const t = (u.uTime.value += d)
    if (!snap) {
      // the sea drifts past on its own and rushes while the page scrolls: the scroll is the journey
      const y = window.scrollY
      const sv = Math.abs(y - st.lastY) / Math.max(d, 1e-3)
      st.lastY = y
      st.vel = damp(st.vel, Math.min(sv, 5000), 4, d)
      u.uFlow.value += d * (0.35 + st.vel * 0.004)
      const pv = Math.hypot(live.px - st.lastPx, live.py - st.lastPy) / Math.max(d, 1e-3)
      st.lastPx = live.px; st.lastPy = live.py
      st.act = Math.max(st.act, Math.min(1, pv * 0.9), Math.min(1, sv * 0.0012))
      st.act = damp(st.act, 0.3, 0.45, d)
      u.uAct.value = damp(u.uAct.value, st.act, 4, d)
      if (!mobile && live.pointerOn > 0.5) st.tgt.set(live.px, live.py)
      else st.tgt.set(Math.sin(t * 0.13) * 0.45, Math.cos(t * 0.09) * 0.3 - 0.1)
      u.uP1.value.lerp(st.tgt, 1 - Math.exp(-1.6 * d))
    } else {
      u.uFlow.value += 0.016 * 0.35
    }
    u.uPixelRatio.value = state.gl.getPixelRatio()
    u.uAspect.value = size.width / size.height
    u.uCamZ.value = camera.position.z
    u.uHead.value.set((live.headX / size.width) * 2 - 1, 1 - (live.headY / size.height) * 2)
    u.uHeadR.value = live.headR / (size.height / 2)
    u.uHeadOn.value = live.head * (1 - live.hide)
    u.uOn.value = damp(u.uOn.value, snap ? 1 : THREE.MathUtils.smoothstep(live.intro, 0.8, 1.0), 2, d)
    const lum = live.bg[0] * 0.3 + live.bg[1] * 0.59 + live.bg[2] * 0.11
    const dark = THREE.MathUtils.smoothstep(1 - lum, 0.5, 0.8)
    u.uDark.value = dark
    u.uCol.value.lerpColors(WAVE_LIGHT, WAVE_DARK, dark)
  })
  return (
    <points geometry={geo} frustumCulled={false} renderOrder={-1}>
      <shaderMaterial vertexShader={wvert} fragmentShader={wfrag} uniforms={uniforms} transparent depthWrite={false} depthTest={false} blending={THREE.NormalBlending} />
    </points>
  )
}

export default function Scene() {
  const mobile = useStore((s) => s.mobile)
  const setWebgl = useStore((s) => s.setWebgl)
  const on = useStore((s) => s.gl)
  const count = mobile ? 32000 : 105000
  return (
    <div id="gl" aria-hidden="true">
      <Canvas
        frameloop={on ? 'always' : 'never'}
        dpr={[1, mobile ? 1.5 : 1.75]}
        gl={{ antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: true }}
        camera={{ position: [0, 0, 7.4], fov: 42, near: 0.1, far: 60 }}
        onCreated={({ gl, scene }) => {
          scene.background = new THREE.Color('#0b1da8')
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.1
        }}
        fallback={null}
        onError={() => setWebgl(false)}
      >
        <Waves count={mobile ? 9000 : 30000} />
        <Particles count={count} mobile={mobile} />
        <Sign count={mobile ? 9000 : 22000} />
      </Canvas>
    </div>
  )
}
