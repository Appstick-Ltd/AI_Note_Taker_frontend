import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getNoteTexture, type NoteCardKind } from './noteTexture';
import { useSceneReducedMotion, useSceneVisibility } from './sceneHooks';

const VIOLET = '#7b5ffd';
const INDIGO = '#6370f7';
const LILAC = '#c9beff';
const ROSE = '#f4b3bf';
const CYAN = '#00e5ff';

type CardSpec = {
  kind: NoteCardKind;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  phase: number;
};

const cards: CardSpec[] = [
  { kind: 'summary', position: [0, 0.1, 0.85], rotation: [0.02, -0.06, 0.015], scale: 0.98, phase: 0.4 },
  { kind: 'transcript', position: [-1.78, 0.96, -1.15], rotation: [0.08, 0.4, -0.1], scale: 0.7, phase: 1.9 },
  { kind: 'scan', position: [1.74, -0.82, -0.85], rotation: [-0.05, -0.36, 0.09], scale: 0.72, phase: 3.1 },
];

const NEURAL_NODES = 60;
const NEURAL_CONNECTIONS = 120;

function NeuralNetwork({ reduceMotion }: { reduceMotion: boolean }) {
  const nodesRef = useRef<THREE.Points>(null);
  const linesRef = useRef<THREE.LineSegments>(null);

  useFrame((state, delta) => {
    if (!nodesRef.current || !linesRef.current || reduceMotion) return;
    const t = state.clock.elapsedTime;

    const positions = nodesRef.current.geometry.attributes.position.array as Float32Array;
    const colors = nodesRef.current.geometry.attributes.color?.array as Float32Array;
    const sizes = nodesRef.current.geometry.attributes.size?.array as Float32Array;

    if (positions && colors) {
      for (let i = 0; i < NEURAL_NODES; i++) {
        const wave = Math.sin(t * 2 + i * 0.5) * 0.15;
        positions[i * 3 + 1] += wave * delta * 5;
        positions[i * 3] += Math.cos(t * 1.5 + i * 0.3) * 0.05 * delta;

        const pulse = Math.sin(t * 3 + i * 0.8);
        const pulseIntensity = (pulse + 1) * 0.5;
        colors[i * 3] = 0.3 + pulseIntensity * 0.7;
        colors[i * 3 + 1] = 0.2 + pulseIntensity * 0.5;
        colors[i * 3 + 2] = 1.0;
        if (sizes) sizes[i] = 0.5 + pulseIntensity * 1.5;
      }
      nodesRef.current.geometry.attributes.position.needsUpdate = true;
      nodesRef.current.geometry.attributes.color.needsUpdate = true;
      if (sizes) nodesRef.current.geometry.attributes.size.needsUpdate = true;
    }

    const linePositions = linesRef.current.geometry.attributes.position.array as Float32Array;
    if (linePositions) {
      for (let i = 0; i < linePositions.length; i += 3) {
        const wave = Math.sin(t * 4 + i * 0.01) * 0.02;
        linePositions[i + 1] += wave;
      }
      linesRef.current.geometry.attributes.position.needsUpdate = true;
    }

    if (linesRef.current.material instanceof THREE.LineBasicMaterial) {
      linesRef.current.material.opacity = 0.15 + Math.sin(t * 2) * 0.1;
    }
  });

  const nodeGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(NEURAL_NODES * 3);
    const colors = new Float32Array(NEURAL_NODES * 3);
    const sizes = new Float32Array(NEURAL_NODES);

    for (let i = 0; i < NEURAL_NODES; i++) {
      const radius = 0.8 + Math.random() * 1.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi) * 0.6;
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta) - 0.5;

      colors[i * 3] = 0.5;
      colors[i * 3 + 1] = 0.3;
      colors[i * 3 + 2] = 1.0;
      sizes[i] = 0.8 + Math.random() * 1.2;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    return geo;
  }, []);

  const lineGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(NEURAL_CONNECTIONS * 2 * 3);
    const nodePositions = nodeGeometry.attributes.position.array as Float32Array;

    for (let i = 0; i < NEURAL_CONNECTIONS; i++) {
      const a = Math.floor(Math.random() * NEURAL_NODES);
      const b = Math.floor(Math.random() * NEURAL_NODES);
      if (a === b) continue;
      const dist = Math.sqrt(
        Math.pow(nodePositions[a * 3] - nodePositions[b * 3], 2) +
        Math.pow(nodePositions[a * 3 + 1] - nodePositions[b * 3 + 1], 2) +
        Math.pow(nodePositions[a * 3 + 2] - nodePositions[b * 3 + 2], 2)
      );
      if (dist > 1.5) continue;
      positions[i * 6] = nodePositions[a * 3];
      positions[i * 6 + 1] = nodePositions[a * 3 + 1];
      positions[i * 6 + 2] = nodePositions[a * 3 + 2];
      positions[i * 6 + 3] = nodePositions[b * 3];
      positions[i * 6 + 4] = nodePositions[b * 3 + 1];
      positions[i * 6 + 5] = nodePositions[b * 3 + 2];
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [nodeGeometry]);

  return (
    <group>
      <lineSegments ref={linesRef} geometry={lineGeometry} renderOrder={1}>
        <lineBasicMaterial
          color={VIOLET}
          transparent
          opacity={0.15}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </lineSegments>
      <points ref={nodesRef} geometry={nodeGeometry} renderOrder={2}>
        <pointsMaterial
          size={0.04}
          sizeAttenuation
          vertexColors
          transparent
          opacity={0.9}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

function HolographicFloor({ reduceMotion }: { reduceMotion: boolean }) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!ref.current || reduceMotion) return;
    const t = state.clock.elapsedTime;
    ref.current.rotation.y = t * 0.015;
    if (ref.current.material instanceof THREE.MeshBasicMaterial) {
      ref.current.material.opacity = 0.08 + Math.sin(t * 0.5) * 0.03;
    }
  });

  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]} renderOrder={0}>
      <planeGeometry args={[10, 10, 40, 40]} />
      <meshBasicMaterial
        color={VIOLET}
        wireframe
        transparent
        opacity={0.08}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function ScanLines({ reduceMotion }: { reduceMotion: boolean }) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!ref.current || reduceMotion) return;
    const t = state.clock.elapsedTime;
    if (ref.current.material instanceof THREE.MeshBasicMaterial) {
      ref.current.material.opacity = 0.03 + Math.sin(t * 3) * 0.02;
    }
  });

  return (
    <mesh ref={ref} position={[0, -1.49, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={0}>
      <planeGeometry args={[10, 10, 1, 80]} />
      <meshBasicMaterial
        color={CYAN}
        transparent
        opacity={0.03}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function AIThinkingPulse({ reduceMotion }: { reduceMotion: boolean }) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!ref.current || reduceMotion) return;
    const t = state.clock.elapsedTime;
    const pulse = Math.sin(t * 1.5) * 0.5 + 0.5;
    const scale = 0.5 + pulse * 1.2;
    ref.current.scale.setScalar(scale);
    if (ref.current.material instanceof THREE.MeshBasicMaterial) {
      ref.current.material.opacity = 0.05 + pulse * 0.15;
    }
  });

  return (
    <mesh ref={ref} position={[0, 0, -0.5]} renderOrder={3}>
      <sphereGeometry args={[0.8, 32, 32]} />
      <meshBasicMaterial
        color={VIOLET}
        transparent
        opacity={0.1}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        side={THREE.BackSide}
      />
    </mesh>
  );
}

function DataStream({
  target,
  phase,
  color,
  reduceMotion,
}: {
  target: [number, number, number];
  phase: number;
  color: string;
  reduceMotion: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const from = useMemo(() => new THREE.Vector3(0, 0, -0.5), []);
  const to = useMemo(() => new THREE.Vector3(target[0], target[1], target[2]), [target]);

  useFrame((state) => {
    if (!group.current) return;
    const t = reduceMotion ? 0.25 : state.clock.elapsedTime;
    group.current.children.forEach((child, index) => {
      const dot = child as THREE.Mesh;
      const pulseIndex = (t * 0.5 + phase + index / group.current!.children.length) % 1;
      dot.position.lerpVectors(from, to, pulseIndex);

      const scale = 0.15 + Math.sin(pulseIndex * Math.PI) * 1.5;
      dot.scale.setScalar(scale);
      if (dot.material instanceof THREE.MeshBasicMaterial) {
        dot.material.opacity = Math.sin(pulseIndex * Math.PI) * 0.95;
      }
    });
  });

  return (
    <group ref={group}>
      {[0, 1, 2, 3, 4, 5, 6].map((index) => (
        <mesh key={index}>
          <icosahedronGeometry args={[0.035, 0]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.9}
            toneMapped={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
    </group>
  );
}

function EnhancedConnectingLines({ reduceMotion }: { reduceMotion: boolean }) {
  const ref = useRef<THREE.LineSegments>(null);
  const points = useMemo(() => {
    const pts = [];
    for (let i = 0; i < cards.length; i++) {
      const current = cards[i].position;
      const next = cards[(i + 1) % cards.length].position;
      pts.push(new THREE.Vector3(...current), new THREE.Vector3(...next));
    }
    const center = new THREE.Vector3(0, 0, -0.5);
    pts.push(center, new THREE.Vector3(...cards[0].position));
    pts.push(center, new THREE.Vector3(...cards[1].position));
    pts.push(center, new THREE.Vector3(...cards[2].position));
    return pts;
  }, []);

  const geometry = useMemo(() => new THREE.BufferGeometry().setFromPoints(points), [points]);

  useFrame((state) => {
    if (!ref.current || reduceMotion) return;
    if (ref.current.material instanceof THREE.LineBasicMaterial) {
      ref.current.material.opacity = 0.08 + Math.sin(state.clock.elapsedTime * 0.8) * 0.04;
    }
  });

  return (
    <lineSegments ref={ref} geometry={geometry} renderOrder={1}>
      <lineBasicMaterial color={LILAC} transparent opacity={0.08} blending={THREE.AdditiveBlending} depthWrite={false} />
    </lineSegments>
  );
}

function OrbitRing({
  radius,
  rotation,
  color,
  opacity,
  speed,
  reduceMotion,
}: {
  radius: number;
  rotation: [number, number, number];
  color: string;
  opacity: number;
  speed: number;
  reduceMotion: boolean;
}) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (!ref.current || reduceMotion) return;
    ref.current.rotation.z += delta * speed;
    ref.current.rotation.x += delta * speed * 0.3;
  });

  return (
    <mesh ref={ref} rotation={rotation} renderOrder={1}>
      <torusGeometry args={[radius, 0.003, 8, 120]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>
  );
}

function ParticleField({ count, reduceMotion }: { count: number; reduceMotion: boolean }) {
  const ref = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const array = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      const radius = 2.1 + Math.random() * 2.9;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      array[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      array[i * 3 + 1] = radius * Math.cos(phi) * 0.72;
      array[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta) - 1.2;

      const colorChoice = Math.random();
      if (colorChoice < 0.4) {
        colors[i * 3] = 0.48; colors[i * 3 + 1] = 0.37; colors[i * 3 + 2] = 1.0;
      } else if (colorChoice < 0.7) {
        colors[i * 3] = 0.39; colors[i * 3 + 1] = 0.44; colors[i * 3 + 2] = 0.97;
      } else {
        colors[i * 3] = 0.96; colors[i * 3 + 1] = 0.70; colors[i * 3 + 2] = 0.75;
      }
      sizes[i] = 0.015 + Math.random() * 0.035;
    }
    return { positions: array, colors, sizes };
  }, [count]);

  useFrame((state) => {
    if (!ref.current || reduceMotion) return;
    const t = state.clock.elapsedTime;
    ref.current.rotation.y = t * 0.018 + state.pointer.x * 0.04;
    ref.current.rotation.x = Math.sin(t * 0.08) * 0.04 - state.pointer.y * 0.04;

    const posArray = ref.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      posArray[i * 3 + 1] += Math.sin(t * 0.5 + i * 0.01) * 0.0008;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref} renderOrder={2}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions.positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[positions.colors, 3]} />
        <bufferAttribute attach="attributes-size" args={[positions.sizes, 1]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.03}
        vertexColors
        transparent
        opacity={0.7}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function NoteCard({
  spec,
  texture,
  reduceMotion,
}: {
  spec: CardSpec;
  texture: THREE.Texture;
  reduceMotion: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);
  const rippleRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!group.current || reduceMotion) return;
    const t = state.clock.elapsedTime;

    group.current.position.y = spec.position[1] + Math.sin(t * 0.7 + spec.phase) * 0.075;
    group.current.rotation.z = spec.rotation[2] + Math.sin(t * 0.45 + spec.phase) * 0.008;

    const mouseX = state.pointer.x * 4;
    const mouseY = state.pointer.y * 3;
    const dist = group.current.position.distanceTo(new THREE.Vector3(mouseX, mouseY, group.current.position.z));

    const hoverEffect = Math.max(0, 1 - dist / 2.5);
    const scaleFactor = 1 + hoverEffect * 0.18;
    group.current.scale.lerp(new THREE.Vector3(spec.scale * scaleFactor, spec.scale * scaleFactor, spec.scale * scaleFactor), 0.12);

    if (materialRef.current) {
      materialRef.current.emissiveIntensity = 0.15 + hoverEffect * 1.0;
    }

    if (rippleRef.current) {
      const ripplePhase = (t * 0.5 + spec.phase) % 1;
      rippleRef.current.scale.setScalar(1 + ripplePhase * 0.3);
      if (rippleRef.current.material instanceof THREE.MeshBasicMaterial) {
        rippleRef.current.material.opacity = (1 - ripplePhase) * 0.15 * (1 + hoverEffect);
      }
    }
  });

  return (
    <group ref={group} position={spec.position} rotation={spec.rotation} scale={spec.scale}>
      <mesh ref={rippleRef} position={[0, -0.02, -0.08]} renderOrder={4}>
        <planeGeometry args={[3.6, 2.4]} />
        <meshBasicMaterial
          color={VIOLET}
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh ref={meshRef} position={[0, -0.02, -0.045]} renderOrder={5}>
        <boxGeometry args={[3.06, 1.94, 0.07]} />
        <meshStandardMaterial
          ref={materialRef}
          color="#d9d2ef"
          roughness={0.5}
          metalness={0.1}
          emissive={new THREE.Color(VIOLET)}
          emissiveIntensity={0.15}
        />
      </mesh>
      <mesh position={[0, -0.02, -0.06]} renderOrder={6}>
        <planeGeometry args={[3.4, 2.2]} />
        <meshBasicMaterial
          color={VIOLET}
          transparent
          opacity={0.12}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 0, 0.005]} renderOrder={7}>
        <planeGeometry args={[3, 1.875]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
}

function SceneContent({ reduceMotion }: { reduceMotion: boolean }) {
  const group = useRef<THREE.Group>(null);
  const pointer = useThree((state) => state.pointer);
  const textures = useMemo(
    () => ({
      summary: getNoteTexture('summary'),
      transcript: getNoteTexture('transcript'),
      scan: getNoteTexture('scan'),
    }),
    [],
  );

  useFrame((_, delta) => {
    if (!group.current) return;
    const targetY = reduceMotion ? 0 : pointer.x * 0.2 - 0.05;
    const targetX = reduceMotion ? 0 : -pointer.y * 0.12;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, targetY, 2.5, delta);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, targetX, 2.5, delta);
  });

  return (
    <>
      <ambientLight intensity={1.5} />
      <directionalLight position={[3, 5, 6]} intensity={2.5} color="#ffffff" />
      <pointLight position={[-4, -2, 2]} intensity={30} color={VIOLET} distance={20} decay={2} />
      <pointLight position={[4, 3, -3]} intensity={22} color={INDIGO} distance={20} decay={2} />
      <pointLight position={[0, 4, 0]} intensity={15} color={CYAN} distance={15} decay={2} />

      <group ref={group}>
        <NeuralNetwork reduceMotion={reduceMotion} />
        <HolographicFloor reduceMotion={reduceMotion} />
        <ScanLines reduceMotion={reduceMotion} />
        <AIThinkingPulse reduceMotion={reduceMotion} />

        <OrbitRing radius={2.2} rotation={[Math.PI / 2.2, 0.15, 0]} color={ROSE} opacity={0.28} speed={0.12} reduceMotion={reduceMotion} />
        <OrbitRing radius={2.65} rotation={[Math.PI / 1.8, -0.25, 0.4]} color={INDIGO} opacity={0.2} speed={-0.08} reduceMotion={reduceMotion} />
        <OrbitRing radius={3.1} rotation={[Math.PI / 2.5, 0.3, -0.2]} color={CYAN} opacity={0.12} speed={0.06} reduceMotion={reduceMotion} />

        <EnhancedConnectingLines reduceMotion={reduceMotion} />

        {cards.map((spec) => (
          <DataStream
            key={`stream-${spec.kind}`}
            target={spec.position}
            phase={spec.phase * 0.15}
            color={spec.kind === 'scan' ? ROSE : spec.kind === 'transcript' ? CYAN : LILAC}
            reduceMotion={reduceMotion}
          />
        ))}

        {cards.map((spec) => (
          <NoteCard key={spec.kind} spec={spec} texture={textures[spec.kind]} reduceMotion={reduceMotion} />
        ))}
      </group>

      <ParticleField count={window.innerWidth < 768 ? 500 : 1000} reduceMotion={reduceMotion} />
    </>
  );
}

export function HeroScene() {
  const container = useRef<HTMLDivElement>(null);
  const visible = useSceneVisibility(container);
  const reduceMotion = useSceneReducedMotion();

  return (
    <div className="hero-canvas" ref={container} aria-hidden="true">
      <Canvas
        frameloop={visible && !reduceMotion ? 'always' : 'demand'}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 7.2], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false }}
        shadows={false}
      >
        <SceneContent reduceMotion={reduceMotion} />
      </Canvas>
    </div>
  );
}