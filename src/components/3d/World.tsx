import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import WelcomeIsland from './islands/WelcomeIsland';
import BridgesAndWaterfalls from './islands/BridgesAndWaterfalls';
import PortfolioIslands from './islands/PortfolioIslands';
import Tani from './Tani';
import PlayerRig from './PlayerRig';
import SparklesField from './SparklesField';
import { useWorldStore } from '../../store/useWorldStore';
import type { IslandId } from '../../types/world';

const SKY_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAG = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    float h = normalize(vWorldPos).y;
    vec3 bottomCol = vec3(0.95, 0.87, 0.97);
    vec3 midCol = vec3(0.82, 0.76, 0.97);
    vec3 topCol = vec3(0.66, 0.80, 0.99);
    vec3 col = mix(bottomCol, midCol, smoothstep(-0.22, 0.2, h));
    col = mix(col, topCol, smoothstep(0.18, 0.78, h));
    vec3 sunDir = normalize(vec3(0.22, 0.36, -0.88));
    float sunDot = max(dot(normalize(vWorldPos), sunDir), 0.0);
    col += vec3(1.0, 0.95, 0.98) * pow(sunDot, 10.0) * 0.26;
    gl_FragColor = vec4(col, 1.0);
  }
`;

function SkyDome() {
  return (
    <mesh>
      <sphereGeometry args={[76, 28, 20]} />
      <shaderMaterial vertexShader={SKY_VERT} fragmentShader={SKY_FRAG} side={THREE.BackSide} depthWrite={false} />
    </mesh>
  );
}

function SoftCloud({
  position,
  scale = 1,
  speed = 0.06,
  phase = 0,
}: {
  position: [number, number, number];
  scale?: number;
  speed?: number;
  phase?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const reducedMotion = useWorldStore((s) => s.reducedMotion);

  useFrame(({ clock }) => {
    if (!ref.current || reducedMotion) return;
    ref.current.position.x = position[0] + Math.sin(clock.getElapsedTime() * speed + phase) * 1.4;
  });

  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[1.15, 14, 10]} />
        <meshStandardMaterial color="#fff8ff" roughness={0.95} transparent opacity={0.86} />
      </mesh>
      <mesh position={[1.05, -0.15, 0.1]}>
        <sphereGeometry args={[0.88, 12, 10]} />
        <meshStandardMaterial color="#f6eefe" roughness={0.95} transparent opacity={0.82} />
      </mesh>
      <mesh position={[-1.08, -0.2, -0.1]}>
        <sphereGeometry args={[0.8, 12, 10]} />
        <meshStandardMaterial color="#eef4ff" roughness={0.95} transparent opacity={0.8} />
      </mesh>
    </group>
  );
}

interface WorldProps {
  onTaniInteract: () => void;
  onPortalClick: () => void;
  onSelectIsland: (id: Exclude<IslandId, 'welcome'>) => void;
  onSelectProject: (projectId: string) => void;
  onInteractSfx: () => void;
}

export default function World({
  onTaniInteract,
  onPortalClick,
  onSelectIsland,
  onSelectProject,
  onInteractSfx,
}: WorldProps) {
  const quality = useWorldStore((s) => s.quality);
  const isLow = quality === 'low';

  const clouds = useMemo(
    () => [
      { pos: [-16, -4.2, -16] as [number, number, number], scale: 2.0, speed: 0.06, phase: 0.2 },
      { pos: [18, -3.1, -18] as [number, number, number], scale: 2.2, speed: 0.05, phase: 1.4 },
      { pos: [-22, 5.5, -24] as [number, number, number], scale: 1.8, speed: 0.07, phase: 2.2 },
      { pos: [20, 6.0, -26] as [number, number, number], scale: 1.6, speed: 0.08, phase: 3.1 },
      { pos: [0, -7.2, -6] as [number, number, number], scale: 2.1, speed: 0.04, phase: 0.8 },
      { pos: [-18, -5.0, 14] as [number, number, number], scale: 1.85, speed: 0.06, phase: 1.9 },
      { pos: [19, -4.5, 16] as [number, number, number], scale: 1.75, speed: 0.05, phase: 2.7 },
    ],
    []
  );

  return (
    <div className="absolute inset-0 w-full h-full">
      <Canvas
        shadows={!isLow}
        dpr={isLow ? [1, 1.25] : [1, 2]}
        camera={{ position: [0, 4.65, 12.2], fov: 45, near: 0.1, far: 140 }}
        gl={{
          antialias: !isLow,
          powerPreference: isLow ? 'low-power' : 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.04,
        }}
      >
        <color attach="background" args={['#dfd3f8']} />
        <fog attach="fog" args={['#dfd3f8', 24, 68]} />

        <SkyDome />

        <ambientLight intensity={0.8} color="#f3ebff" />
        <hemisphereLight args={['#e5eeff', '#d2b7f2', 0.88]} />
        <directionalLight
          position={[14, 22, 16]}
          intensity={1.5}
          color="#fff4e8"
          castShadow={!isLow}
          shadow-mapSize={isLow ? [512, 512] : [2048, 2048]}
          shadow-camera-left={-26}
          shadow-camera-right={26}
          shadow-camera-top={26}
          shadow-camera-bottom={-26}
          shadow-camera-near={2}
          shadow-camera-far={65}
          shadow-bias={-0.0005}
        />
        <directionalLight position={[-14, 8, -12]} intensity={0.55} color="#b7d8ff" />

        {/* Welcome Island + 6 Connected Portfolio Islands + Bridges & Waterfalls */}
        <WelcomeIsland onPortalClick={onPortalClick} />
        <BridgesAndWaterfalls />
        <PortfolioIslands
          onSelectIsland={onSelectIsland}
          onSelectProject={onSelectProject}
          onInteractSfx={onInteractSfx}
        />

        {/* Guide Assistant Tani */}
        <Tani onInteract={onTaniInteract} />

        <SparklesField />

        {clouds.map((c, idx) => (
          <SoftCloud key={idx} position={c.pos} scale={c.scale} speed={c.speed} phase={c.phase} />
        ))}

        <PlayerRig />
      </Canvas>
    </div>
  );
}
