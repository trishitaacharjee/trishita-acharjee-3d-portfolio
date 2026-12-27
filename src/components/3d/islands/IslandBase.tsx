import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Vec3 } from '../../../types/world';

interface IslandBaseProps {
  position: Vec3;
  radius: number;
  grassColor?: string;
  mossColor?: string;
  rockColor?: string;
  seed?: number;
  hasWaterfall?: boolean;
  waterfallAngle?: number;
  children?: React.ReactNode;
}

function createOrganicRock(radius: number, height: number, seed: number) {
  const geo = new THREE.ConeGeometry(radius, height, 12, 5, false);
  geo.rotateX(Math.PI);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (y < height * 0.44) {
      const n =
        Math.sin(x * 0.85 + seed) * Math.cos(z * 0.78 + seed * 1.4) * 0.25 +
        Math.sin(y * 1.2 - seed) * 0.14;
      const factor = 1 + n * 0.32;
      pos.setXYZ(i, x * factor, y + Math.sin(x * 1.2 + z) * 0.1, z * factor);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

export function GlowingFlower({
  position,
  color,
  scale = 1,
  phase = 0,
}: {
  position: Vec3;
  color: string;
  scale?: number;
  phase?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const angles = useMemo(() => [0, 1, 2, 3, 4].map((i) => (i * Math.PI * 2) / 5), []);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.rotation.z = Math.sin(t * 1.4 + phase) * 0.055;
    ref.current.rotation.x = Math.cos(t * 1.1 + phase) * 0.04;
  });

  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.02, 0.03, 0.36, 6]} />
        <meshStandardMaterial color="#75b79e" roughness={0.68} />
      </mesh>
      <group position={[0, 0.37, 0]} rotation={[0.22, phase, 0]}>
        {angles.map((a, idx) => (
          <mesh key={idx} position={[Math.cos(a) * 0.09, 0, Math.sin(a) * 0.09]}>
            <sphereGeometry args={[0.062, 7, 7]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} roughness={0.35} />
          </mesh>
        ))}
        <mesh position={[0, 0.02, 0]}>
          <sphereGeometry args={[0.052, 8, 8]} />
          <meshStandardMaterial color="#fff7cc" emissive="#ffe28a" emissiveIntensity={1.5} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

export function StylizedTree({
  position,
  scale = 1,
  foliageA = '#a9e2cf',
  foliageB = '#d4c3f8',
}: {
  position: Vec3;
  scale?: number;
  foliageA?: string;
  foliageB?: string;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.09, 0.15, 1.1, 8]} />
        <meshStandardMaterial color="#b49aa8" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.32, 0]} castShadow>
        <icosahedronGeometry args={[0.62, 1]} />
        <meshStandardMaterial color={foliageA} roughness={0.72} flatShading />
      </mesh>
      <mesh position={[0.38, 1.18, 0.2]} castShadow>
        <icosahedronGeometry args={[0.38, 1]} />
        <meshStandardMaterial color={foliageB} roughness={0.72} flatShading />
      </mesh>
      <mesh position={[-0.36, 1.2, -0.18]} castShadow>
        <icosahedronGeometry args={[0.4, 1]} />
        <meshStandardMaterial color="#f6cbe3" roughness={0.72} flatShading />
      </mesh>
    </group>
  );
}

function FloatingWaterfall({ radius, angle = 0 }: { radius: number; angle?: number }) {
  const ribbonRef = useRef<THREE.Mesh>(null);
  const mistRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ribbonRef.current) {
      const mat = ribbonRef.current.material as THREE.MeshStandardMaterial;
      mat.opacity = 0.56 + Math.sin(t * 3.5) * 0.1;
    }
    if (mistRef.current) {
      const s = 1 + Math.sin(t * 2.2) * 0.12;
      mistRef.current.scale.set(s, s * 0.65, s);
    }
  });

  const x = Math.cos(angle) * (radius - 0.1);
  const z = Math.sin(angle) * (radius - 0.1);

  return (
    <group position={[x, 0, z]} rotation={[0, -angle + Math.PI / 2, 0]}>
      {/* Small glowing spring pool lip */}
      <mesh position={[0, 0.04, -0.35]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.8, 18]} />
        <meshStandardMaterial
          color="#b2f0ff"
          emissive="#72d8ff"
          emissiveIntensity={0.65}
          transparent
          opacity={0.78}
        />
      </mesh>
      {/* Cascading translucent ribbon */}
      <mesh ref={ribbonRef} position={[0, -2.55, 0.25]} rotation={[0.08, 0, 0]}>
        <planeGeometry args={[1.05, 5.1]} />
        <meshStandardMaterial
          color="#b5f2ff"
          emissive="#7fdfff"
          emissiveIntensity={0.75}
          transparent
          opacity={0.6}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {/* Soft spray mist puff at bottom */}
      <mesh ref={mistRef} position={[0, -4.9, 0.48]}>
        <sphereGeometry args={[0.95, 12, 10]} />
        <meshBasicMaterial color="#eef9ff" transparent opacity={0.48} />
      </mesh>
    </group>
  );
}

export default function IslandBase({
  position,
  radius,
  grassColor = '#a6e3c8',
  mossColor = '#b4ebd2',
  rockColor = '#9e92c9',
  seed = 1,
  hasWaterfall = false,
  waterfallAngle = 0,
  children,
}: IslandBaseProps) {
  const rockGeo = useMemo(() => createOrganicRock(radius * 0.94, radius * 0.88, seed), [radius, seed]);

  return (
    <group position={position}>
      {/* Lush stylized grass cap */}
      <mesh position={[0, -0.28, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[radius, radius * 0.95, 0.58, 28]} />
        <meshStandardMaterial color={grassColor} roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.01, 0]} receiveShadow>
        <cylinderGeometry args={[radius * 0.92, radius * 0.98, 0.07, 28]} />
        <meshStandardMaterial color={mossColor} roughness={0.82} />
      </mesh>
      {/* Pastel dirt transition rim */}
      <mesh position={[0, -0.74, 0]}>
        <cylinderGeometry args={[radius * 0.94, radius * 0.86, 0.42, 20]} />
        <meshStandardMaterial color="#d2c2e8" roughness={0.86} flatShading />
      </mesh>
      {/* Tapered organic floating rock underside */}
      <mesh position={[0, -radius * 0.44 - 0.82, 0]} geometry={rockGeo} castShadow receiveShadow>
        <meshStandardMaterial color={rockColor} roughness={0.9} flatShading />
      </mesh>

      {hasWaterfall && <FloatingWaterfall radius={radius} angle={waterfallAngle} />}

      {children}
    </group>
  );
}
