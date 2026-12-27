import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import WelcomeIsland from './WelcomeIsland';
import Tani from './Tani';
import PlayerRig from './PlayerRig';
import SparklesField from './SparklesField';

const SKY_VERTEX = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAGMENT = /* glsl */ `
  varying vec3 vWorldPos;

  void main() {
    float h = normalize(vWorldPos).y;
    vec3 bottomCol = vec3(0.95, 0.87, 0.97); // soft blush mist
    vec3 midCol = vec3(0.82, 0.76, 0.97);    // dreamy lavender
    vec3 topCol = vec3(0.67, 0.81, 0.99);    // pastel sky blue

    vec3 col = mix(bottomCol, midCol, smoothstep(-0.22, 0.22, h));
    col = mix(col, topCol, smoothstep(0.18, 0.78, h));

    // Gentle sunlit glow behind the central portal
    vec3 sunDir = normalize(vec3(0.25, 0.38, -0.88));
    float sunDot = max(dot(normalize(vWorldPos), sunDir), 0.0);
    col += vec3(1.0, 0.95, 0.98) * pow(sunDot, 10.0) * 0.28;

    gl_FragColor = vec4(col, 1.0);
  }
`;

function SkyDome() {
  return (
    <mesh>
      <sphereGeometry args={[48, 32, 24]} />
      <shaderMaterial
        vertexShader={SKY_VERTEX}
        fragmentShader={SKY_FRAGMENT}
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  );
}

function SoftCloud({ position, scale = 1, speed = 0.08, phase = 0 }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.position.x = position[0] + Math.sin(clock.getElapsedTime() * speed + phase) * 1.1;
  });

  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[1.1, 16, 12]} />
        <meshStandardMaterial color="#fff8ff" roughness={0.95} transparent opacity={0.86} />
      </mesh>
      <mesh position={[1.0, -0.15, 0.1]}>
        <sphereGeometry args={[0.85, 14, 12]} />
        <meshStandardMaterial color="#f6eefe" roughness={0.95} transparent opacity={0.84} />
      </mesh>
      <mesh position={[-1.05, -0.2, -0.1]}>
        <sphereGeometry args={[0.78, 14, 12]} />
        <meshStandardMaterial color="#eef4ff" roughness={0.95} transparent opacity={0.82} />
      </mesh>
    </group>
  );
}

export default function World({ onTaniInteract }) {
  const clouds = useMemo(
    () => [
      { pos: [-11, -3.5, -10], scale: 1.5, speed: 0.08, phase: 0.2 },
      { pos: [12, -2.2, -13], scale: 1.8, speed: 0.06, phase: 1.4 },
      { pos: [-14, 4.2, -16], scale: 1.35, speed: 0.07, phase: 2.2 },
      { pos: [13, 5.1, -18], scale: 1.25, speed: 0.09, phase: 3.1 },
      { pos: [0, -5.8, -8], scale: 1.65, speed: 0.05, phase: 0.8 },
    ],
    []
  );

  return (
    <div className="absolute inset-0 w-full h-full">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 4.35, 11.4], fov: 45, near: 0.1, far: 100 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.04 }}
      >
        <color attach="background" args={['#dfd3f8']} />
        <fog attach="fog" args={['#dfd3f8', 18, 46]} />

        <SkyDome />

        {/* Soft dreamy lighting + directional shadows */}
        <ambientLight intensity={0.78} color="#f3ebff" />
        <hemisphereLight args={['#e5eeff', '#d2b7f2', 0.85]} />
        <directionalLight
          position={[8.5, 13.5, 9]}
          intensity={1.55}
          color="#fff4e8"
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-9}
          shadow-camera-right={9}
          shadow-camera-top={9}
          shadow-camera-bottom={-9}
          shadow-camera-near={2}
          shadow-camera-far={34}
          shadow-bias={-0.0005}
        />
        <directionalLight position={[-8, 6, -6]} intensity={0.55} color="#b7d8ff" />

        {/* Island 1: Welcome Island */}
        <WelcomeIsland />

        {/* Guide character Tani */}
        <Tani onInteract={onTaniInteract} />

        {/* Floating particle sparkles */}
        <SparklesField />

        {/* Soft background pastel clouds */}
        {clouds.map((c, idx) => (
          <SoftCloud key={idx} position={c.pos} scale={c.scale} speed={c.speed} phase={c.phase} />
        ))}

        {/* Smooth third-person orbit/follow camera + WASD/Arrows/Touch */}
        <PlayerRig />
      </Canvas>
    </div>
  );
}
