import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function createOrganicRockGeometry(radius, height, radialSegs = 12, heightSegs = 6, seed = 1) {
  const geo = new THREE.ConeGeometry(radius, height, radialSegs, heightSegs, false);
  geo.rotateX(Math.PI); // point downwards
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // Keep top edge clean so it meets the grass cap seamlessly
    if (y < height * 0.45) {
      const n =
        Math.sin(x * 0.9 + seed) * Math.cos(z * 0.8 + seed * 1.7) * 0.28 +
        Math.sin(y * 1.4 - seed) * 0.16;
      const factor = 1 + n * 0.35;
      pos.setXYZ(i, x * factor, y + Math.sin(x * 1.3 + z * 1.1) * 0.12, z * factor);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

function createStarShape(outerR = 0.11, innerR = 0.05) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

const PORTAL_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PORTAL_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vec2 centered = vUv - 0.5;
    float dist = length(centered);
    float angle = atan(centered.y, centered.x);

    float swirl = sin(angle * 4.0 + dist * 16.0 - uTime * 2.4) * 0.5 + 0.5;
    float ripple = sin(dist * 20.0 - uTime * 3.0) * 0.5 + 0.5;
    float mixVal = clamp(swirl * 0.55 + ripple * 0.45, 0.0, 1.0);

    vec3 innerCol = vec3(0.75, 0.96, 1.0);
    vec3 midCol = vec3(0.68, 0.62, 1.0);
    vec3 outerCol = vec3(0.95, 0.68, 0.96);

    vec3 color = mix(innerCol, midCol, smoothstep(0.05, 0.36, dist));
    color = mix(color, outerCol, mixVal * 0.55 + smoothstep(0.28, 0.5, dist) * 0.45);

    float alpha = smoothstep(0.5, 0.38, dist) * (0.82 + ripple * 0.14);
    gl_FragColor = vec4(color * 1.15, alpha);
  }
`;

function GlowingFlower({ position, color, scale = 1, phase = 0 }) {
  const groupRef = useRef();
  const petalAngles = useMemo(() => [0, 1, 2, 3, 4].map((i) => (i * Math.PI * 2) / 5), []);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.rotation.z = Math.sin(t * 1.4 + phase) * 0.06;
    groupRef.current.rotation.x = Math.cos(t * 1.1 + phase) * 0.04;
  });

  return (
    <group ref={groupRef} position={position} scale={scale}>
      {/* Stem */}
      <mesh position={[0, 0.19, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.032, 0.38, 6]} />
        <meshStandardMaterial color="#75b79e" roughness={0.65} />
      </mesh>
      {/* Small leaf */}
      <mesh position={[0.06, 0.14, 0]} rotation={[0.2, 0.3, -0.7]}>
        <sphereGeometry args={[0.065, 8, 6]} />
        <meshStandardMaterial color="#8fd1b5" roughness={0.6} />
      </mesh>
      {/* Flower blossom */}
      <group position={[0, 0.39, 0]} rotation={[0.25, phase, 0]}>
        {petalAngles.map((a, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(a) * 0.095, 0, Math.sin(a) * 0.095]}
            rotation={[Math.PI * 0.44, -a, 0]}
          >
            <sphereGeometry args={[0.068, 8, 8]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={0.65}
              roughness={0.35}
            />
          </mesh>
        ))}
        {/* Glowing center */}
        <mesh position={[0, 0.02, 0]}>
          <sphereGeometry args={[0.058, 10, 10]} />
          <meshStandardMaterial
            color="#fff7cc"
            emissive="#ffe28a"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}

function StylizedTree({ position, scale = 1, color = '#b8e0d2' }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.09, 0.15, 1.1, 8]} />
        <meshStandardMaterial color="#b49aa8" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.32, 0]} castShadow>
        <icosahedronGeometry args={[0.62, 1]} />
        <meshStandardMaterial color={color} roughness={0.72} flatShading />
      </mesh>
      <mesh position={[0.38, 1.18, 0.2]} castShadow>
        <icosahedronGeometry args={[0.38, 1]} />
        <meshStandardMaterial color="#d2c4f8" roughness={0.72} flatShading />
      </mesh>
      <mesh position={[-0.36, 1.2, -0.18]} castShadow>
        <icosahedronGeometry args={[0.4, 1]} />
        <meshStandardMaterial color="#f6cbe3" roughness={0.72} flatShading />
      </mesh>
    </group>
  );
}

function CentralPortal() {
  const ring1Ref = useRef();
  const ring2Ref = useRef();
  const shaderRef = useRef();
  const starGeo = useMemo(() => new THREE.ExtrudeGeometry(createStarShape(0.18, 0.085), {
    depth: 0.06,
    bevelEnabled: true,
    bevelSize: 0.02,
    bevelThickness: 0.02,
    bevelSegments: 2,
  }), []);

  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (shaderRef.current) shaderRef.current.uniforms.uTime.value = t;
    if (ring1Ref.current) ring1Ref.current.rotation.z = t * 0.35;
    if (ring2Ref.current) ring2Ref.current.rotation.z = -t * 0.25;
  });

  return (
    <group position={[0, 0.04, -1.75]}>
      {/* Stepped pearlescent stone dais */}
      <mesh position={[0, 0.12, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[2.15, 2.38, 0.24, 24]} />
        <meshStandardMaterial color="#f2edfa" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.3, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.7, 1.9, 0.16, 24]} />
        <meshStandardMaterial color="#e5dcf7" roughness={0.45} />
      </mesh>
      {/* Glowing inset ring on dais */}
      <mesh position={[0, 0.39, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.48, 1.56, 36]} />
        <meshStandardMaterial
          color="#b9f3ff"
          emissive="#8ae8ff"
          emissiveIntensity={1.35}
          toneMapped={false}
        />
      </mesh>

      {/* Main arch */}
      <mesh position={[0, 1.95, 0]} castShadow receiveShadow>
        <torusGeometry args={[1.38, 0.2, 16, 48, Math.PI]} />
        <meshStandardMaterial color="#f5f1fc" roughness={0.38} metalness={0.08} />
      </mesh>
      {/* Left & right pillars */}
      <mesh position={[-1.38, 1.16, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.25, 1.62, 12]} />
        <meshStandardMaterial color="#f1ebfa" roughness={0.4} />
      </mesh>
      <mesh position={[1.38, 1.16, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.25, 1.62, 12]} />
        <meshStandardMaterial color="#f1ebfa" roughness={0.4} />
      </mesh>
      {/* Keystone star emblem */}
      <mesh position={[0, 3.35, 0.12]} geometry={starGeo} castShadow>
        <meshStandardMaterial
          color="#fff1a8"
          emissive="#ffd670"
          emissiveIntensity={1.25}
          metalness={0.35}
          roughness={0.2}
          toneMapped={false}
        />
      </mesh>

      {/* Swirling portal core */}
      <mesh position={[0, 1.9, 0]}>
        <circleGeometry args={[1.24, 48]} />
        <shaderMaterial
          ref={shaderRef}
          vertexShader={PORTAL_VERTEX}
          fragmentShader={PORTAL_FRAGMENT}
          uniforms={uniforms}
          transparent
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {/* Lower rectangular fill so the arch connects cleanly to dais */}
      <mesh position={[0, 1.12, 0]}>
        <planeGeometry args={[2.32, 1.54]} />
        <meshStandardMaterial
          color="#b9b5ff"
          emissive="#98a8ff"
          emissiveIntensity={0.6}
          transparent
          opacity={0.42}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Orbiting glowing halo rings framing the portal arch cleanly */}
      <mesh ref={ring1Ref} position={[0, 1.98, 0.25]}>
        <torusGeometry args={[1.56, 0.024, 10, 56]} />
        <meshStandardMaterial
          color="#9ef0ff"
          emissive="#7ae7ff"
          emissiveIntensity={1.5}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={ring2Ref} position={[0, 1.98, -0.24]} rotation={[0.08, 0.06, 0]}>
        <torusGeometry args={[1.66, 0.018, 10, 56]} />
        <meshStandardMaterial
          color="#f7b6ff"
          emissive="#e494ff"
          emissiveIntensity={1.3}
          toneMapped={false}
        />
      </mesh>

      {/* Soft portal point light */}
      <pointLight position={[0, 2.0, 0.9]} color="#a7dcff" intensity={2.4} distance={9} />
    </group>
  );
}

function FloatingPebble({ position, scale = 0.5, speed = 0.8, phase = 0 }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.position.y = position[1] + Math.sin(clock.getElapsedTime() * speed + phase) * 0.22;
    ref.current.rotation.y += 0.002;
  });
  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh position={[0, 0.12, 0]} receiveShadow>
        <cylinderGeometry args={[0.9, 0.84, 0.24, 9]} />
        <meshStandardMaterial color="#a8e2c9" roughness={0.78} flatShading />
      </mesh>
      <mesh position={[0, -0.45, 0]}>
        <coneGeometry args={[0.84, 0.95, 9]} />
        <meshStandardMaterial color="#9e92ca" roughness={0.85} flatShading />
      </mesh>
    </group>
  );
}

export default function WelcomeIsland() {
  const rockGeo = useMemo(() => createOrganicRockGeometry(5.65, 4.9, 14, 6, 3.2), []);

  const flowers = useMemo(
    () => [
      { pos: [-2.8, 0.02, 2.9], color: '#ff9ed4', scale: 1.05, phase: 0.2 },
      { pos: [-3.4, 0.02, 2.2], color: '#a5e8ff', scale: 0.85, phase: 1.1 },
      { pos: [-2.2, 0.02, 3.55], color: '#d4b3ff', scale: 0.92, phase: 2.0 },
      { pos: [2.7, 0.02, 2.85], color: '#ffb5dc', scale: 1.0, phase: 0.8 },
      { pos: [3.35, 0.02, 2.05], color: '#9cf6df', scale: 0.9, phase: 1.7 },
      { pos: [2.15, 0.02, 3.7], color: '#a9dcff', scale: 0.82, phase: 2.5 },
      { pos: [-4.2, 0.02, -0.4], color: '#c4a9ff', scale: 1.08, phase: 0.5 },
      { pos: [-3.7, 0.02, -1.5], color: '#9de9ff', scale: 0.88, phase: 1.9 },
      { pos: [4.1, 0.02, -0.2], color: '#fface0', scale: 1.05, phase: 1.3 },
      { pos: [3.6, 0.02, -1.45], color: '#c6a8ff', scale: 0.92, phase: 2.8 },
      { pos: [-2.9, 0.02, -3.2], color: '#a7f0e6', scale: 0.98, phase: 0.9 },
      { pos: [2.85, 0.02, -3.15], color: '#ffb8e2', scale: 0.96, phase: 2.1 },
      { pos: [-1.15, 0.02, 4.1], color: '#ffd1f2', scale: 0.78, phase: 1.5 },
      { pos: [1.3, 0.02, 4.0], color: '#b4e8ff', scale: 0.8, phase: 0.3 },
    ],
    []
  );

  const steppingStones = useMemo(
    () => [
      { pos: [0, 0.03, 3.7], scale: [0.62, 0.09, 0.48], rot: 0.1 },
      { pos: [-0.26, 0.03, 2.75], scale: [0.54, 0.09, 0.42], rot: -0.2 },
      { pos: [0.16, 0.03, 1.85], scale: [0.58, 0.09, 0.44], rot: 0.15 },
      { pos: [-0.05, 0.03, 0.95], scale: [0.52, 0.09, 0.4], rot: -0.08 },
    ],
    []
  );

  return (
    <group>
      {/* Lush stylized grass top */}
      <mesh position={[0, -0.28, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[5.95, 5.65, 0.62, 32]} />
        <meshStandardMaterial color="#a6e3c8" roughness={0.78} />
      </mesh>
      {/* Soft inner moss cushion ring for gentle contour */}
      <mesh position={[0, 0.01, 0]} receiveShadow>
        <cylinderGeometry args={[5.55, 5.85, 0.08, 32]} />
        <meshStandardMaterial color="#b4ebd2" roughness={0.82} />
      </mesh>
      {/* Pastel dirt transition rim */}
      <mesh position={[0, -0.78, 0]} receiveShadow>
        <cylinderGeometry args={[5.62, 5.2, 0.45, 24]} />
        <meshStandardMaterial color="#d2c2e8" roughness={0.86} flatShading />
      </mesh>
      {/* Tapered organic floating rock underside */}
      <mesh position={[0, -3.25, 0]} geometry={rockGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#9e92c9" roughness={0.9} flatShading />
      </mesh>

      {/* Stepping stones path */}
      {steppingStones.map((stone, idx) => (
        <mesh
          key={idx}
          position={stone.pos}
          scale={stone.scale}
          rotation={[0, stone.rot, 0]}
          receiveShadow
          castShadow
        >
          <cylinderGeometry args={[1, 1.06, 1, 8]} />
          <meshStandardMaterial color="#efe8fa" roughness={0.6} />
        </mesh>
      ))}

      {/* Glowing flowers */}
      {flowers.map((f, idx) => (
        <GlowingFlower
          key={idx}
          position={f.pos}
          color={f.color}
          scale={f.scale}
          phase={f.phase}
        />
      ))}

      {/* Stylized pastel framing trees */}
      <StylizedTree position={[-4.05, 0, -1.95]} scale={1.15} color="#a9e2cf" />
      <StylizedTree position={[4.1, 0, -1.75]} scale={1.0} color="#b5e7d5" />
      <StylizedTree position={[-3.3, 0, 1.3]} scale={0.78} color="#c3ebdd" />

      {/* Decorative pastel crystals */}
      <mesh position={[3.3, 0.35, 1.1]} rotation={[0.1, 0.4, -0.25]} castShadow>
        <octahedronGeometry args={[0.32, 0]} />
        <meshStandardMaterial
          color="#a8e8ff"
          emissive="#72d8ff"
          emissiveIntensity={0.75}
          roughness={0.18}
          metalness={0.1}
        />
      </mesh>
      <mesh position={[3.62, 0.2, 1.32]} rotation={[0.2, 0.8, 0.3]} castShadow>
        <octahedronGeometry args={[0.19, 0]} />
        <meshStandardMaterial
          color="#d9b3ff"
          emissive="#b986ff"
          emissiveIntensity={0.75}
          roughness={0.2}
        />
      </mesh>

      {/* Central Portal */}
      <CentralPortal />

      {/* Orbiting tiny floating mini-islands */}
      <FloatingPebble position={[-6.8, -1.3, -2.4]} scale={0.85} speed={0.7} phase={0.4} />
      <FloatingPebble position={[6.5, -0.9, -1.8]} scale={0.7} speed={0.9} phase={1.7} />
      <FloatingPebble position={[-5.2, -2.8, 2.8]} scale={0.45} speed={1.1} phase={2.5} />
      <FloatingPebble position={[5.6, -2.5, 2.5]} scale={0.5} speed={0.85} phase={3.1} />
    </group>
  );
}
