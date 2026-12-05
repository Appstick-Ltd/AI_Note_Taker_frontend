import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { hasWebGL2, useSceneReducedMotion, useSceneVisibility } from './sceneHooks';

/*
 * "Cosmic" hero scene — a particle planet rising behind the product mock,
 * with voice-pulse waves sweeping across it, comet signal rings and a
 * twinkling starfield. Everything is GPU-driven (custom shaders, no
 * per-frame allocations) and pauses when off-screen or when the user
 * prefers reduced motion.
 */

/* ------------------------------------------------------------------ */
/*  Shared helpers                                                     */
/* ------------------------------------------------------------------ */

function useMouse() {
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      mouse.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return mouse;
}

function useScrollY() {
  const scroll = useRef(typeof window !== 'undefined' ? window.scrollY : 0);

  useEffect(() => {
    const onScroll = () => {
      scroll.current = window.scrollY;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return scroll;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Deterministic PRNG so the layout is identical between renders. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ */
/*  Shaders                                                            */
/* ------------------------------------------------------------------ */

/* Ashima Arts 3D simplex noise (MIT). */
const SIMPLEX_NOISE = /* glsl */ `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`;

const SOFT_POINT_FRAGMENT = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float a = pow(1.0 - smoothstep(0.0, 0.5, d), 1.6);
  gl_FragColor = vec4(vColor, a * vAlpha);
}
`;

const PLANET_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uSize;
uniform float uPixelRatio;
attribute float aRandom;
varying vec3 vColor;
varying float vAlpha;

${SIMPLEX_NOISE}

void main() {
  vec3 p = position;
  float n = snoise(p * 1.8 + vec3(0.0, uTime * 0.08, 0.0));

  // Three "voice pulse" bands sweeping from the pole across the planet.
  float wave = 0.0;
  for (int i = 0; i < 3; i++) {
    float phase = fract(uTime * 0.18 + float(i) / 3.0);
    float ringY = 1.0 - phase * 2.0;
    wave += (1.0 - smoothstep(0.0, 0.12, abs(p.y - ringY))) * sin(phase * 3.14159265);
  }
  wave = clamp(wave, 0.0, 1.0);

  float displacement = (n * 0.5 + 0.5) * 0.06 + wave * 0.07;
  vec4 mv = modelViewMatrix * vec4(p * (1.0 + displacement), 1.0);
  gl_Position = projectionMatrix * mv;

  float rim = 1.0 - abs(dot(normalize(normalMatrix * p), normalize(-mv.xyz)));

  vec3 violet = vec3(0.588, 0.0, 1.0);
  vec3 cyan = vec3(0.0, 0.745, 1.0);
  vec3 pink = vec3(1.0, 0.659, 0.733);
  vec3 lemon = vec3(1.0, 0.961, 0.549);
  vec3 color = mix(violet, cyan, smoothstep(-0.6, 0.6, n + p.x * 0.6));
  color = mix(color, pink, smoothstep(0.3, 1.0, p.y * 0.5 + n * 0.5) * 0.6);
  color = mix(color, lemon, wave * 0.85);

  vColor = color;
  vAlpha = (0.35 + rim * 0.65 + wave * 0.6) * (0.6 + aRandom * 0.4);
  gl_PointSize = uSize * (0.55 + aRandom * 0.6 + wave * 0.8) * uPixelRatio / -mv.z;
}
`;

const CORE_VERTEX = /* glsl */ `
varying vec3 vNormal;
varying vec3 vView;

void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vView = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}
`;

const CORE_FRAGMENT = /* glsl */ `
varying vec3 vNormal;
varying vec3 vView;

void main() {
  float f = pow(1.0 - max(dot(normalize(vNormal), normalize(vView)), 0.0), 2.2);
  vec3 color = mix(vec3(0.024, 0.016, 0.10), vec3(0.20, 0.10, 0.48), f);
  gl_FragColor = vec4(color, 1.0);
}
`;

const HALO_FRAGMENT = /* glsl */ `
varying vec3 vNormal;
varying vec3 vView;

void main() {
  // Back faces: dot(n, v) runs from ~-0.553 at the planet's silhouette
  // (core radius 1.0 / halo radius 1.2) to 0 at the halo edge.
  float d = -dot(normalize(vNormal), normalize(vView));
  float i = pow(clamp(d / 0.553, 0.0, 1.0), 2.5);
  vec3 color = mix(vec3(0.0, 0.62, 1.0), vec3(0.55, 0.3, 1.0), i);
  gl_FragColor = vec4(color, i * 0.9);
}
`;

const RING_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uSize;
uniform float uPixelRatio;
uniform float uSpeed;
uniform float uDir;
uniform float uCount;
attribute float aAngle;
varying vec3 vColor;
varying float vAlpha;

void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;

  float h = pow(fract(uDir * uCount * aAngle / 6.2831853 - uTime * uSpeed), 6.0);
  vColor = mix(vec3(0.42, 0.36, 1.0), vec3(1.0, 0.961, 0.549), h);
  vAlpha = 0.14 + h * 0.95;
  gl_PointSize = uSize * (0.6 + h * 1.5) * uPixelRatio / -mv.z;
}
`;

const STAR_VERTEX = /* glsl */ `
uniform float uTime;
uniform float uSize;
uniform float uPixelRatio;
attribute float aRandom;
varying vec3 vColor;
varying float vAlpha;

void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;

  float twinkle = 0.5 + 0.5 * sin(uTime * (0.6 + aRandom * 1.8) + aRandom * 40.0);
  vAlpha = 0.18 + 0.82 * twinkle;
  vColor = mix(vec3(0.72, 0.7, 1.0), vec3(1.0), aRandom);
  gl_PointSize = uSize * (0.35 + pow(aRandom, 3.0) * 1.4) * uPixelRatio / -mv.z;
}
`;

/* ------------------------------------------------------------------ */
/*  Geometry builders                                                  */
/* ------------------------------------------------------------------ */

function buildPlanet(count: number) {
  const random = mulberry32(7);
  const positions = new Float32Array(count * 3);
  const randoms = new Float32Array(count);
  const golden = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / (count - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const theta = golden * i;
    positions[i * 3] = Math.cos(theta) * radius;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = Math.sin(theta) * radius;
    randoms[i] = random();
  }

  return { positions, randoms };
}

function buildRing(points: number, radius: number) {
  const positions = new Float32Array(points * 3);
  const angles = new Float32Array(points);

  for (let i = 0; i < points; i += 1) {
    const angle = (i / points) * Math.PI * 2;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = Math.sin(angle) * radius;
    positions[i * 3 + 2] = 0;
    angles[i] = angle;
  }

  return { positions, angles };
}

function buildStars(count: number) {
  const random = mulberry32(42);
  const positions = new Float32Array(count * 3);
  const randoms = new Float32Array(count);
  const tanHalf = Math.tan(THREE.MathUtils.degToRad(22.5));

  for (let i = 0; i < count; i += 1) {
    const z = -5 - random() * 35;
    const distance = 10 - z;
    const halfH = distance * tanHalf * 1.15;
    const halfW = halfH * 2.2;
    positions[i * 3] = (random() * 2 - 1) * halfW;
    positions[i * 3 + 1] = (random() * 2 - 1) * halfH;
    positions[i * 3 + 2] = z;
    randoms[i] = random();
  }

  return { positions, randoms };
}

/* ------------------------------------------------------------------ */
/*  Scene parts                                                        */
/* ------------------------------------------------------------------ */

type TimeUniforms = {
  uTime: { value: number };
  uSize: { value: number };
  uPixelRatio: { value: number };
};

function makeUniforms(size: number): TimeUniforms {
  return { uTime: { value: 0 }, uSize: { value: size }, uPixelRatio: { value: 1 } };
}

const RINGS = [
  { radius: 1.15, tilt: 0.12, speed: 0.05, dir: 1, count: 2, points: 420 },
  { radius: 1.3, tilt: -0.1, speed: 0.035, dir: -1, count: 1, points: 480 },
  { radius: 1.48, tilt: 0.06, speed: 0.028, dir: 1, count: 3, points: 560 },
] as const;

function SignalRing({
  radius,
  tilt,
  speed,
  dir,
  count,
  points,
  uniformsRef,
}: (typeof RINGS)[number] & { uniformsRef: MutableRefObject<TimeUniforms[]> }) {
  const geometry = useMemo(() => buildRing(points, radius), [points, radius]);
  const uniforms = useMemo(
    () => ({
      ...makeUniforms(22),
      uSpeed: { value: speed },
      uDir: { value: dir },
      uCount: { value: count },
    }),
    [speed, dir, count],
  );

  useEffect(() => {
    const list = uniformsRef.current;
    list.push(uniforms);
    return () => {
      const index = list.indexOf(uniforms);
      if (index >= 0) list.splice(index, 1);
    };
  }, [uniforms, uniformsRef]);

  return (
    <points rotation={[0, 0, tilt]} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[geometry.positions, 3]} />
        <bufferAttribute attach="attributes-aAngle" args={[geometry.angles, 1]} />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={RING_VERTEX}
        fragmentShader={SOFT_POINT_FRAGMENT}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function Planet({
  count,
  reduceMotion,
  horizonRef,
}: {
  count: number;
  reduceMotion: boolean;
  horizonRef: MutableRefObject<number | null>;
}) {
  const outer = useRef<THREE.Group>(null);
  const scaler = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const settled = useRef(false);
  const mouse = useMouse();
  const scroll = useScrollY();
  const ringUniforms = useRef<TimeUniforms[]>([]);

  const planet = useMemo(() => buildPlanet(count), [count]);
  const planetUniforms = useMemo(() => makeUniforms(30), []);

  useFrame((state, delta) => {
    const group = outer.current;
    const scale = scaler.current;
    if (!group || !scale) return;

    const { viewport, size, gl, clock } = state;
    const vh = viewport.height;
    const R = clamp(viewport.width * 0.42, 2.2, 5.2);
    const horizonPx = horizonRef.current;
    const frac = horizonPx !== null && size.height > 0 ? clamp(horizonPx / size.height, 0.18, 0.92) : 0.56;
    const horizonY = vh / 2 - frac * vh;
    const pxPerUnit = size.height / vh;
    const sink = reduceMotion ? 0 : (Math.min(scroll.current, size.height) * 0.35) / pxPerUnit;
    const targetY = horizonY - R - sink;

    const k = reduceMotion || !settled.current ? 1 : 1 - Math.exp(-Math.min(delta, 0.1) * 6);
    settled.current = true;

    scale.scale.setScalar(R);
    group.position.y += (targetY - group.position.y) * k;

    const targetRotY = reduceMotion ? 0 : mouse.current.x * 0.12;
    const targetRotX = reduceMotion ? 0 : mouse.current.y * 0.06;
    group.rotation.y += (targetRotY - group.rotation.y) * k;
    group.rotation.x += (targetRotX - group.rotation.x) * k;

    if (spin.current && !reduceMotion) spin.current.rotation.y += Math.min(delta, 0.1) * 0.05;

    const time = reduceMotion ? 12 : clock.elapsedTime;
    const pr = gl.getPixelRatio();
    planetUniforms.uTime.value = time;
    planetUniforms.uPixelRatio.value = pr;
    for (const uniforms of ringUniforms.current) {
      uniforms.uTime.value = time;
      uniforms.uPixelRatio.value = pr;
    }
  });

  return (
    <group ref={outer}>
      <group ref={scaler}>
        <group ref={spin} rotation={[0.5, 0, 0]}>
          <points frustumCulled={false}>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[planet.positions, 3]} />
              <bufferAttribute attach="attributes-aRandom" args={[planet.randoms, 1]} />
            </bufferGeometry>
            <shaderMaterial
              vertexShader={PLANET_VERTEX}
              fragmentShader={SOFT_POINT_FRAGMENT}
              uniforms={planetUniforms}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </points>
        </group>

        <mesh renderOrder={-1}>
          <sphereGeometry args={[0.97, 96, 64]} />
          <shaderMaterial vertexShader={CORE_VERTEX} fragmentShader={CORE_FRAGMENT} />
        </mesh>

        <mesh>
          <sphereGeometry args={[1.2, 96, 64]} />
          <shaderMaterial
            vertexShader={CORE_VERTEX}
            fragmentShader={HALO_FRAGMENT}
            side={THREE.BackSide}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        <group rotation={[-0.35, 0, 0]}>
          {RINGS.map((ring) => (
            <SignalRing key={ring.radius} {...ring} uniformsRef={ringUniforms} />
          ))}
        </group>
      </group>
    </group>
  );
}

function Starfield({ count, reduceMotion }: { count: number; reduceMotion: boolean }) {
  const group = useRef<THREE.Group>(null);
  const mouse = useMouse();
  const stars = useMemo(() => buildStars(count), [count]);
  const uniforms = useMemo(() => makeUniforms(45), []);

  useFrame((state, delta) => {
    uniforms.uTime.value = reduceMotion ? 12 : state.clock.elapsedTime;
    uniforms.uPixelRatio.value = state.gl.getPixelRatio();

    const g = group.current;
    if (!g || reduceMotion) return;
    const k = 1 - Math.exp(-Math.min(delta, 0.1) * 3);
    g.rotation.y += (mouse.current.x * 0.03 - g.rotation.y) * k;
    g.rotation.x += (mouse.current.y * 0.02 - g.rotation.x) * k;
  });

  return (
    <group ref={group}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[stars.positions, 3]} />
          <bufferAttribute attach="attributes-aRandom" args={[stars.randoms, 1]} />
        </bufferGeometry>
        <shaderMaterial
          vertexShader={STAR_VERTEX}
          fragmentShader={SOFT_POINT_FRAGMENT}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Public component                                                   */
/* ------------------------------------------------------------------ */

function pickDensity() {
  if (typeof window === 'undefined') return { planet: 7000, stars: 700 };
  const narrow = window.innerWidth < 768;
  const lowPower = (navigator.hardwareConcurrency ?? 8) <= 4;
  return narrow || lowPower ? { planet: 7000, stars: 700 } : { planet: 15000, stars: 1400 };
}

/**
 * @param horizon distance in CSS px from the top of the sky element to
 *                where the planet's crest should sit (null = default).
 */
export function CosmicHero({ horizon }: { horizon: number | null }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const visible = useSceneVisibility(containerRef);
  const reduceMotion = useSceneReducedMotion();
  const [supported] = useState(hasWebGL2);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [density] = useState(pickDensity);
  const horizonRef = useRef<number | null>(horizon);
  const invalidateRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    horizonRef.current = horizon;
    invalidateRef.current?.();
  }, [horizon]);

  if (!supported || failed) {
    return (
      <div className="cosmic-3d is-ready" aria-hidden="true">
        <div className="cosmic-fallback" />
      </div>
    );
  }

  return (
    <div ref={containerRef} className={`cosmic-3d ${ready ? 'is-ready' : ''}`} aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 10], fov: 45, near: 0.1, far: 100 }}
        dpr={[1, 1.5]}
        frameloop={visible && !reduceMotion ? 'always' : 'demand'}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={(state) => {
          invalidateRef.current = state.invalidate;
          state.gl.domElement.addEventListener(
            'webglcontextlost',
            (event) => {
              event.preventDefault();
              setFailed(true);
            },
            { once: true },
          );
          requestAnimationFrame(() => setReady(true));
        }}
      >
        <Starfield count={density.stars} reduceMotion={reduceMotion} />
        <Planet count={density.planet} reduceMotion={reduceMotion} horizonRef={horizonRef} />
      </Canvas>
    </div>
  );
}
