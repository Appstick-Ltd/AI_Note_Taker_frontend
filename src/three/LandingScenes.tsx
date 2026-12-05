import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useSceneReducedMotion, useSceneVisibility } from './sceneHooks';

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

function useGlowTexture() {
  return useMemo(() => {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      gradient.addColorStop(0, 'rgba(255,255,255,1)');
      gradient.addColorStop(0.32, 'rgba(255,255,255,0.45)');
      gradient.addColorStop(0.68, 'rgba(255,255,255,0.1)');
      gradient.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size, size);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);
}

type OrbSpec = {
  position: [number, number, number];
  scale: number;
  color: string;
  opacity: number;
  phase: number;
};

function Orbs({ orbs, reduceMotion, additive }: { orbs: OrbSpec[]; reduceMotion: boolean; additive?: boolean }) {
  const texture = useGlowTexture();
  const refs = useRef<(THREE.Sprite | null)[]>([]);

  useFrame(({ clock }) => {
    if (reduceMotion) return;
    const t = clock.elapsedTime;
    refs.current.forEach((sprite, index) => {
      if (!sprite) return;
      const spec = orbs[index];
      sprite.position.y = spec.position[1] + Math.sin(t * 0.4 + spec.phase) * 0.35;
      sprite.position.x = spec.position[0] + Math.cos(t * 0.3 + spec.phase) * 0.25;
    });
  });

  return (
    <>
      {orbs.map((orb, index) => (
        <sprite
          key={index}
          ref={(node) => {
            refs.current[index] = node;
          }}
          position={orb.position}
          scale={[orb.scale, orb.scale, 1]}
        >
          <spriteMaterial
            map={texture}
            color={orb.color}
            opacity={orb.opacity}
            transparent
            depthWrite={false}
            blending={additive ? THREE.AdditiveBlending : THREE.NormalBlending}
          />
        </sprite>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Hero ambient backdrop                                              */
/* ------------------------------------------------------------------ */

const HERO_PALETTE = ['#8f74ff', '#b79dff', '#ff9ec4', '#7d87ff', '#c9b8ff'];

function HeroParticles({ count, reduceMotion }: { count: number; reduceMotion: boolean }) {
  const points = useRef<THREE.Points>(null);
  const group = useRef<THREE.Group>(null);
  const mouse = useMouse();

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const color = new THREE.Color();
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 16;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 2] = -1 - Math.random() * 7;
      color.set(HERO_PALETTE[Math.floor(Math.random() * HERO_PALETTE.length)]);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [count]);

  useFrame((_, delta) => {
    if (reduceMotion) return;
    if (points.current) points.current.rotation.y += delta * 0.012;
    if (group.current) {
      group.current.position.x = THREE.MathUtils.damp(group.current.position.x, mouse.current.x * 0.6, 2, delta);
      group.current.position.y = THREE.MathUtils.damp(group.current.position.y, -mouse.current.y * 0.4, 2, delta);
    }
  });

  return (
    <group ref={group}>
      <points ref={points} geometry={geometry}>
        <pointsMaterial
          size={0.06}
          vertexColors
          transparent
          opacity={0.65}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  );
}

function HeroScene({ reduceMotion }: { reduceMotion: boolean }) {
  const group = useRef<THREE.Group>(null);
  const mouse = useMouse();
  const count = typeof window !== 'undefined' && window.innerWidth < 768 ? 320 : 650;

  const orbs: OrbSpec[] = [
    { position: [-3.4, 1.6, -3], scale: 6, color: '#b79dff', opacity: 0.4, phase: 0.4 },
    { position: [3.8, -1.2, -4], scale: 7, color: '#ff9ec4', opacity: 0.26, phase: 1.7 },
    { position: [0.4, 2.6, -5.5], scale: 8, color: '#8f74ff', opacity: 0.22, phase: 3.1 },
  ];

  useFrame((_, delta) => {
    if (reduceMotion) return;
    if (group.current) {
      group.current.rotation.y = THREE.MathUtils.damp(
        group.current.rotation.y,
        mouse.current.x * 0.12,
        1.6,
        delta,
      );
      group.current.rotation.x = THREE.MathUtils.damp(
        group.current.rotation.x,
        -mouse.current.y * 0.08,
        1.6,
        delta,
      );
    }
  });

  return (
    <group ref={group}>
      <Orbs orbs={orbs} reduceMotion={reduceMotion} />
      <GiantGlobe reduceMotion={reduceMotion} />
      <HeroParticles count={count} reduceMotion={reduceMotion} />
    </group>
  );
}

function GiantGlobe({ reduceMotion }: { reduceMotion: boolean }) {
  const mesh = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (reduceMotion) return;
    if (mesh.current) {
      mesh.current.rotation.y += delta * 0.06;
      mesh.current.rotation.x += delta * 0.02;
    }
    if (ring.current) ring.current.rotation.z += delta * 0.05;
  });

  return (
    <group position={[0.2, 0.6, -4.2]}>
      <mesh ref={mesh}>
        <icosahedronGeometry args={[3, 1]} />
        <meshBasicMaterial color="#9d84ff" wireframe transparent opacity={0.18} />
      </mesh>
      <mesh ref={ring}>
        <torusGeometry args={[3.6, 0.006, 8, 120]} />
        <meshBasicMaterial color="#b79dff" transparent opacity={0.35} />
      </mesh>
      <mesh rotation={[1.2, 0.4, 0]}>
        <torusGeometry args={[4.1, 0.005, 8, 120]} />
        <meshBasicMaterial color="#ff9ec4" transparent opacity={0.25} />
      </mesh>
    </group>
  );
}

export function HeroBackdrop() {
  const container = useRef<HTMLDivElement>(null);
  const visible = useSceneVisibility(container);
  const reduceMotion = useSceneReducedMotion();

  return (
    <div className="hero-3d" ref={container} aria-hidden="true">
      <Canvas
        frameloop={visible && !reduceMotion ? 'always' : 'demand'}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 10], fov: 44 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <HeroScene reduceMotion={reduceMotion} />
      </Canvas>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Orbit showcase (Everywhere story)                                  */
/* ------------------------------------------------------------------ */

const ORBIT_NODES: { radius: number; speed: number; phase: number; size: number; color: string }[] = [
  { radius: 1.9, speed: 0.5, phase: 0, size: 0.16, color: '#8f74ff' },
  { radius: 2.2, speed: -0.4, phase: 1.1, size: 0.13, color: '#ff9ec4' },
  { radius: 1.6, speed: 0.62, phase: 2.2, size: 0.12, color: '#7d87ff' },
  { radius: 2.5, speed: -0.32, phase: 3.3, size: 0.14, color: '#b79dff' },
  { radius: 1.8, speed: 0.45, phase: 4.4, size: 0.11, color: '#9be7c4' },
  { radius: 2.3, speed: -0.52, phase: 5.5, size: 0.12, color: '#ffd27a' },
];

function OrbitNode({
  spec,
  reduceMotion,
}: {
  spec: (typeof ORBIT_NODES)[number];
  reduceMotion: boolean;
}) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!ref.current || reduceMotion) return;
    const t = clock.elapsedTime * spec.speed + spec.phase;
    ref.current.position.set(
      Math.cos(t) * spec.radius,
      Math.sin(t * 1.4) * spec.radius * 0.42,
      Math.sin(t) * spec.radius,
    );
  });

  return (
    <mesh ref={ref} position={[spec.radius, 0, 0]}>
      <sphereGeometry args={[spec.size, 20, 20]} />
      <meshStandardMaterial
        color={spec.color}
        emissive={spec.color}
        emissiveIntensity={1.4}
        roughness={0.25}
        metalness={0.1}
      />
    </mesh>
  );
}

function OrbitCore({ reduceMotion }: { reduceMotion: boolean }) {
  const core = useRef<THREE.Mesh>(null);
  const shell = useRef<THREE.Mesh>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (reduceMotion) return;
    if (core.current) core.current.rotation.y += delta * 0.55;
    if (shell.current) {
      shell.current.rotation.y -= delta * 0.24;
      shell.current.rotation.x += delta * 0.12;
    }
    if (ringA.current) ringA.current.rotation.z += delta * 0.3;
    if (ringB.current) ringB.current.rotation.x += delta * 0.22;
  });

  return (
    <group>
      <mesh ref={core}>
        <icosahedronGeometry args={[0.62, 1]} />
        <meshStandardMaterial
          color="#7b5dfd"
          emissive="#7b5dfd"
          emissiveIntensity={1.1}
          roughness={0.25}
          metalness={0.2}
        />
      </mesh>
      <mesh ref={shell}>
        <icosahedronGeometry args={[0.95, 1]} />
        <meshBasicMaterial color="#b79dff" wireframe transparent opacity={0.55} />
      </mesh>
      <mesh ref={ringA} rotation={[Math.PI / 2.2, 0.2, 0]}>
        <torusGeometry args={[1.3, 0.008, 8, 100]} />
        <meshBasicMaterial color="#a98cff" transparent opacity={0.6} />
      </mesh>
      <mesh ref={ringB} rotation={[0.6, 0.3, 0.4]}>
        <torusGeometry args={[1.55, 0.006, 8, 100]} />
        <meshBasicMaterial color="#ff9ec4" transparent opacity={0.4} />
      </mesh>
    </group>
  );
}

function OrbitSceneContent({ reduceMotion }: { reduceMotion: boolean }) {
  const group = useRef<THREE.Group>(null);
  const mouse = useMouse();
  const texture = useGlowTexture();

  useFrame((_, delta) => {
    if (reduceMotion) return;
    if (group.current) {
      group.current.rotation.y = THREE.MathUtils.damp(
        group.current.rotation.y,
        mouse.current.x * 0.3,
        2,
        delta,
      );
      group.current.rotation.x = THREE.MathUtils.damp(
        group.current.rotation.x,
        -mouse.current.y * 0.18,
        2,
        delta,
      );
    }
  });

  return (
    <>
      <ambientLight intensity={1.1} />
      <pointLight position={[3, 4, 5]} intensity={30} color="#d9ccff" distance={20} />
      <pointLight position={[-4, -2, 2]} intensity={22} color="#8f74ff" distance={20} />
      <pointLight position={[0, -3, 3]} intensity={16} color="#ff9ec4" distance={20} />

      <sprite position={[0, 0, 0]} scale={[3.4, 3.4, 1]}>
        <spriteMaterial map={texture} color="#a98cff" opacity={0.28} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>

      <group ref={group}>
        <OrbitCore reduceMotion={reduceMotion} />
        {ORBIT_NODES.map((spec, index) => (
          <OrbitNode key={index} spec={spec} reduceMotion={reduceMotion} />
        ))}
      </group>
    </>
  );
}

export function OrbitScene() {
  const container = useRef<HTMLDivElement>(null);
  const visible = useSceneVisibility(container);
  const reduceMotion = useSceneReducedMotion();

  return (
    <div className="orbit-canvas" ref={container} aria-hidden="true">
      <Canvas
        frameloop={visible && !reduceMotion ? 'always' : 'demand'}
        dpr={[1, 1.6]}
        camera={{ position: [0, 0, 6.4], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <OrbitSceneContent reduceMotion={reduceMotion} />
      </Canvas>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  CTA warp starfield                                                 */
/* ------------------------------------------------------------------ */

const SPACE_PALETTE = ['#ffffff', '#d9ccff', '#b79dff', '#ff9ec4', '#9be7c4'];

function WarpStars({ count, reduceMotion }: { count: number; reduceMotion: boolean }) {
  const points = useRef<THREE.Points>(null);
  const group = useRef<THREE.Group>(null);
  const mouse = useMouse();

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const color = new THREE.Color();
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 11;
      positions[i * 3 + 2] = -Math.random() * 22;
      color.set(SPACE_PALETTE[Math.floor(Math.random() * SPACE_PALETTE.length)]);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [count]);

  useFrame((_, delta) => {
    if (reduceMotion || !points.current) return;
    points.current.rotation.z += delta * 0.02;
    if (group.current) {
      group.current.position.x = THREE.MathUtils.damp(group.current.position.x, mouse.current.x * 0.9, 2, delta);
      group.current.position.y = THREE.MathUtils.damp(group.current.position.y, -mouse.current.y * 0.5, 2, delta);
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, mouse.current.x * 0.08, 2, delta);
    }
  });

  return (
    <group ref={group}>
      <points ref={points} geometry={geometry}>
        <pointsMaterial
          size={0.07}
          vertexColors
          transparent
          opacity={0.9}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

function CtaScene({ reduceMotion }: { reduceMotion: boolean }) {
  const count = typeof window !== 'undefined' && window.innerWidth < 768 ? 500 : 1100;
  const orbs: OrbSpec[] = [
    { position: [-4.2, 1.2, -4], scale: 6.5, color: '#8f74ff', opacity: 0.4, phase: 0.5 },
    { position: [4.4, -1.4, -5], scale: 7, color: '#ff9ec4', opacity: 0.28, phase: 2.2 },
  ];

  return (
    <>
      <WarpStars count={count} reduceMotion={reduceMotion} />
      <Orbs orbs={orbs} reduceMotion={reduceMotion} additive />
    </>
  );
}

export function CtaStarfield() {
  const container = useRef<HTMLDivElement>(null);
  const visible = useSceneVisibility(container);
  const reduceMotion = useSceneReducedMotion();

  return (
    <div className="cta-3d" ref={container} aria-hidden="true">
      <Canvas
        frameloop={visible && !reduceMotion ? 'always' : 'demand'}
        dpr={[1, 1.6]}
        camera={{ position: [0, 0, 7], fov: 50 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <CtaScene reduceMotion={reduceMotion} />
      </Canvas>
    </div>
  );
}
