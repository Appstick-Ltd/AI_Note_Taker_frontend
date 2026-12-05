import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getNoteTexture, type NoteCardKind } from './noteTexture';
import { useSceneReducedMotion, useSceneVisibility } from './sceneHooks';

const VIOLET = '#7b5ffd';
const ROSE = '#f4b3bf';

type StackCard = {
  kind: NoteCardKind;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  phase: number;
};

const stack: StackCard[] = [
  { kind: 'transcript', position: [-0.72, 0.3, -0.8], rotation: [0.09, -0.28, -0.08], scale: 0.72, phase: 1.1 },
  { kind: 'scan', position: [0.78, -0.3, -0.28], rotation: [0.05, 0.25, 0.07], scale: 0.74, phase: 2.5 },
  { kind: 'summary', position: [0, 0.16, 0.55], rotation: [0.015, -0.05, 0.012], scale: 0.86, phase: 0.3 },
];

function Card({ spec, texture, reduceMotion }: { spec: StackCard; texture: THREE.Texture; reduceMotion: boolean }) {
  const ref = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!ref.current || reduceMotion) return;
    const t = clock.elapsedTime;
    ref.current.position.y = spec.position[1] + Math.sin(t * 0.75 + spec.phase) * 0.065;
  });

  return (
    <group ref={ref} position={spec.position} rotation={spec.rotation} scale={spec.scale}>
      <mesh position={[0, -0.015, -0.04]}>
        <boxGeometry args={[3.05, 1.93, 0.06]} />
        <meshStandardMaterial color="#dcd6f2" roughness={0.5} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0, 0.005]}>
        <planeGeometry args={[3, 1.875]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Sparkles({ count, reduceMotion }: { count: number; reduceMotion: boolean }) {
  const ref = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const array = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      array[i * 3] = (Math.random() - 0.5) * 6;
      array[i * 3 + 1] = (Math.random() - 0.5) * 3.8;
      array[i * 3 + 2] = (Math.random() - 0.5) * 3 - 0.8;
    }
    return array;
  }, [count]);

  useFrame(({ clock }) => {
    if (!ref.current || reduceMotion) return;
    ref.current.rotation.y = clock.elapsedTime * 0.045;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.042} color="#b7a8ff" transparent opacity={0.85} sizeAttenuation depthWrite={false} />
    </points>
  );
}

function StackGroup({ reduceMotion }: { reduceMotion: boolean }) {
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
    if (!group.current || reduceMotion) return;
    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y,
      0.16 + pointer.x * 0.24,
      2.2,
      delta,
    );
    group.current.rotation.x = THREE.MathUtils.damp(
      group.current.rotation.x,
      0.04 - pointer.y * 0.14,
      2.2,
      delta,
    );
  });

  return (
    <>
      <ambientLight intensity={1.3} />
      <directionalLight position={[3, 5, 4]} intensity={2.1} color="#ffffff" />
      <pointLight position={[-4, -2, 2]} intensity={22} color={VIOLET} distance={16} />

      <group ref={group} position={[0, -0.08, 0]}>
        {stack.map((spec) => (
          <Card key={spec.kind} spec={spec} texture={textures[spec.kind]} reduceMotion={reduceMotion} />
        ))}
        <mesh position={[1.62, 1.02, 0.18]}>
          <sphereGeometry args={[0.1, 18, 18]} />
          <meshStandardMaterial color={ROSE} emissive={ROSE} emissiveIntensity={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[-1.7, -0.98, 0.42]}>
          <sphereGeometry args={[0.075, 18, 18]} />
          <meshStandardMaterial color={VIOLET} emissive={VIOLET} emissiveIntensity={0.8} roughness={0.25} />
        </mesh>
      </group>
      <Sparkles count={window.innerWidth < 768 ? 45 : 90} reduceMotion={reduceMotion} />
    </>
  );
}

export function NoteStack() {
  const container = useRef<HTMLDivElement>(null);
  const visible = useSceneVisibility(container);
  const reduceMotion = useSceneReducedMotion();

  return (
    <div className="notestack-canvas" ref={container} aria-hidden="true">
      <Canvas
        frameloop={visible && !reduceMotion ? 'always' : 'demand'}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 6.2], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <StackGroup reduceMotion={reduceMotion} />
      </Canvas>
    </div>
  );
}
