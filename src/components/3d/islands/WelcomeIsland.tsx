import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import IslandBase, { GlowingFlower, StylizedTree } from './IslandBase';
import { ISLANDS } from '../../../data/portfolioData';

function createStarShape(outerR = 0.18, innerR = 0.085) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    if (i === 0) s.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
    else s.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
  }
  s.closePath();
  return s;
}

const PORTAL_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PORTAL_FRAG = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vec2 c = vUv - 0.5;
    float d = length(c);
    float a = atan(c.y, c.x);
    float swirl = sin(a * 4.0 + d * 16.0 - uTime * 2.3) * 0.5 + 0.5;
    float ripple = sin(d * 18.0 - uTime * 2.8) * 0.5 + 0.5;
    vec3 col = mix(vec3(0.75, 0.96, 1.0), vec3(0.68, 0.62, 1.0), smoothstep(0.05, 0.36, d));
    col = mix(col, vec3(0.95, 0.68, 0.96), swirl * 0.55 + ripple * 0.45);
    float alpha = smoothstep(0.5, 0.36, d) * (0.8 + ripple * 0.14);
    gl_FragColor = vec4(col * 1.12, alpha);
  }
`;

function CentralPortal({ onActivate }: { onActivate?: () => void }) {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const starGeo = useMemo(
    () =>
      new THREE.ExtrudeGeometry(createStarShape(0.18, 0.085), {
        depth: 0.06,
        bevelEnabled: true,
        bevelSize: 0.02,
        bevelThickness: 0.02,
        bevelSegments: 2,
      }),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (shaderRef.current) shaderRef.current.uniforms.uTime.value = t;
    if (ring1Ref.current) ring1Ref.current.rotation.z = t * 0.35;
    if (ring2Ref.current) ring2Ref.current.rotation.z = -t * 0.25;
  });

  return (
    <group
      position={[0, 0.04, -1.7]}
      onClick={(e) => {
        e.stopPropagation();
        onActivate?.();
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Stepped dais */}
      <mesh position={[0, 0.12, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[2.05, 2.28, 0.24, 24]} />
        <meshStandardMaterial color="#f2edfa" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.3, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.64, 1.84, 0.16, 24]} />
        <meshStandardMaterial color="#e5dcf7" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.39, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.42, 1.5, 36]} />
        <meshStandardMaterial color="#b9f3ff" emissive="#8ae8ff" emissiveIntensity={1.35} toneMapped={false} />
      </mesh>

      {/* Arch & pillars */}
      <mesh position={[0, 1.95, 0]} castShadow receiveShadow>
        <torusGeometry args={[1.38, 0.2, 14, 42, Math.PI]} />
        <meshStandardMaterial color="#f5f1fc" roughness={0.38} metalness={0.08} />
      </mesh>
      <mesh position={[-1.38, 1.16, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.25, 1.62, 12]} />
        <meshStandardMaterial color="#f1ebfa" roughness={0.4} />
      </mesh>
      <mesh position={[1.38, 1.16, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.25, 1.62, 12]} />
        <meshStandardMaterial color="#f1ebfa" roughness={0.4} />
      </mesh>
      <mesh position={[0, 3.35, 0.12]} geometry={starGeo}>
        <meshStandardMaterial
          color="#fff1a8"
          emissive="#ffd670"
          emissiveIntensity={1.25}
          metalness={0.35}
          roughness={0.2}
          toneMapped={false}
        />
      </mesh>

      {/* Portal core */}
      <mesh position={[0, 1.9, 0]}>
        <circleGeometry args={[1.24, 40]} />
        <shaderMaterial
          ref={shaderRef}
          vertexShader={PORTAL_VERT}
          fragmentShader={PORTAL_FRAG}
          uniforms={uniforms}
          transparent
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 1.12, 0]}>
        <planeGeometry args={[2.32, 1.54]} />
        <meshStandardMaterial
          color="#b9b5ff"
          emissive="#98a8ff"
          emissiveIntensity={0.55}
          transparent
          opacity={0.4}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Framing halo rings clear of pillars */}
      <mesh ref={ring1Ref} position={[0, 1.98, 0.25]}>
        <torusGeometry args={[1.56, 0.024, 10, 52]} />
        <meshStandardMaterial color="#9ef0ff" emissive="#7ae7ff" emissiveIntensity={1.45} toneMapped={false} />
      </mesh>
      <mesh ref={ring2Ref} position={[0, 1.98, -0.24]} rotation={[0.08, 0.06, 0]}>
        <torusGeometry args={[1.66, 0.018, 10, 52]} />
        <meshStandardMaterial color="#f7b6ff" emissive="#e494ff" emissiveIntensity={1.25} toneMapped={false} />
      </mesh>
    </group>
  );
}

export default function WelcomeIsland({ onPortalClick }: { onPortalClick?: () => void }) {
  const island = ISLANDS.welcome;
  const flowers = useMemo(
    () => [
      { pos: [-2.8, 0.02, 2.7] as [number, number, number], color: '#ff9ed4', scale: 1.0, phase: 0.2 },
      { pos: [-3.3, 0.02, 1.9] as [number, number, number], color: '#a5e8ff', scale: 0.85, phase: 1.1 },
      { pos: [2.7, 0.02, 2.7] as [number, number, number], color: '#ffb5dc', scale: 0.96, phase: 0.8 },
      { pos: [3.3, 0.02, 1.9] as [number, number, number], color: '#9cf6df', scale: 0.88, phase: 1.7 },
      { pos: [-3.9, 0.02, -0.8] as [number, number, number], color: '#c4a9ff', scale: 1.0, phase: 0.5 },
      { pos: [3.8, 0.02, -0.7] as [number, number, number], color: '#fface0', scale: 1.0, phase: 1.3 },
      { pos: [-1.1, 0.02, 3.85] as [number, number, number], color: '#ffd1f2', scale: 0.78, phase: 1.5 },
      { pos: [1.2, 0.02, 3.75] as [number, number, number], color: '#b4e8ff', scale: 0.8, phase: 0.3 },
    ],
    []
  );

  return (
    <IslandBase
      position={island.center}
      radius={island.radius}
      seed={3.2}
      hasWaterfall
      waterfallAngle={Math.PI * 0.22}
    >
      {/* Stepping stones */}
      {[
        [0, 0.03, 3.5],
        [-0.22, 0.03, 2.6],
        [0.18, 0.03, 1.75],
        [-0.04, 0.03, 0.9],
      ].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]} scale={[0.56, 0.08, 0.44]} receiveShadow>
          <cylinderGeometry args={[1, 1.05, 1, 8]} />
          <meshStandardMaterial color="#efe8fa" roughness={0.6} />
        </mesh>
      ))}

      {flowers.map((f, i) => (
        <GlowingFlower key={i} position={f.pos} color={f.color} scale={f.scale} phase={f.phase} />
      ))}

      <StylizedTree position={[-3.8, 0, -1.9]} scale={1.1} />
      <StylizedTree position={[3.85, 0, -1.8]} scale={0.95} foliageA="#b5e7d5" />

      <mesh position={[3.2, 0.35, 0.9]} rotation={[0.1, 0.4, -0.25]}>
        <octahedronGeometry args={[0.3, 0]} />
        <meshStandardMaterial color="#a8e8ff" emissive="#72d8ff" emissiveIntensity={0.75} roughness={0.2} />
      </mesh>

      <CentralPortal onActivate={onPortalClick} />
    </IslandBase>
  );
}
