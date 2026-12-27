import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import IslandBase, { GlowingFlower, StylizedTree } from './IslandBase';
import { EXPERIENCE, ISLANDS, PROJECTS, SKILLS } from '../../../data/portfolioData';
import type { IslandId } from '../../../types/world';
import { useWorldStore } from '../../../store/useWorldStore';

interface PortfolioIslandsProps {
  onSelectIsland: (id: Exclude<IslandId, 'welcome'>) => void;
  onSelectProject: (projectId: string) => void;
  onInteractSfx: () => void;
}

function IslandSign({ text, color, y = 3.25 }: { text: string; color: string; y?: number }) {
  const showLabels = useWorldStore(
    (s) => s.phase === 'entered' && !s.modal && !s.navOpen && !s.settingsOpen
  );
  if (!showLabels) return null;

  return (
    <Html position={[0, y, 0]} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
      <div
        className="px-2.5 py-1 rounded-full text-[11px] font-display font-semibold whitespace-nowrap shadow-sm border border-white/80"
        style={{ background: 'rgba(255,255,255,0.78)', color: '#352f61', backdropFilter: 'blur(8px)' }}
      >
        <span
          className="inline-block w-1.5 h-1.5 rounded-full mr-1.5 align-middle"
          style={{ backgroundColor: color }}
        />
        {text}
      </div>
    </Html>
  );
}

function FloatingSkillOrb({
  position,
  skill,
  index,
  onClick,
}: {
  position: [number, number, number];
  skill: (typeof SKILLS)[number];
  index: number;
  onClick: () => void;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.position.y = position[1] + Math.sin(t * 2 + index * 1.1) * 0.16;
    ref.current.rotation.y = t * 0.6 + index;
    const s = hovered ? 1.24 : 1;
    ref.current.scale.lerp(new THREE.Vector3(s, s, s), 0.14);
  });

  return (
    <group>
      <mesh
        ref={ref}
        position={position}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
        castShadow
      >
        <icosahedronGeometry args={[0.38, 1]} />
        <meshStandardMaterial
          color={skill.color}
          emissive={skill.color}
          emissiveIntensity={hovered ? 1.1 : 0.48}
          roughness={0.22}
          metalness={0.18}
        />
      </mesh>
      {hovered && (
        <Html position={[position[0], position[1] + 0.72, position[2]]} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
          <div className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-white/90 text-[#352f61] whitespace-nowrap shadow">
            {skill.name}
          </div>
        </Html>
      )}
    </group>
  );
}

function ProjectCard3D({
  position,
  rotationY,
  project,
  index,
  onOpen,
}: {
  position: [number, number, number];
  rotationY: number;
  project: (typeof PROJECTS)[number];
  index: number;
  onOpen: () => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const showCardLabel = useWorldStore(
    (s) =>
      s.phase === 'entered' &&
      !s.modal &&
      !s.navOpen &&
      !s.settingsOpen &&
      (s.activeIsland === 'projects' || hovered)
  );

  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.position.y = position[1] + Math.sin(clock.getElapsedTime() * 1.6 + index) * 0.1;
    const s = hovered ? 1.07 : 1;
    ref.current.scale.lerp(new THREE.Vector3(s, s, s), 0.12);
  });

  return (
    <group
      ref={ref}
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onOpen();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Translucent framed monolith card */}
      <mesh castShadow>
        <boxGeometry args={[1.65, 2.05, 0.12]} />
        <meshPhysicalMaterial
          color="#ffffff"
          emissive={project.accentColor}
          emissiveIntensity={hovered ? 0.42 : 0.16}
          roughness={0.2}
          metalness={0.08}
          transparent
          opacity={0.88}
        />
      </mesh>
      {/* Glowing header accent */}
      <mesh position={[0, 0.88, 0.075]}>
        <boxGeometry args={[1.38, 0.12, 0.04]} />
        <meshStandardMaterial
          color={project.accentColor}
          emissive={project.accentColor}
          emissiveIntensity={1.2}
          toneMapped={false}
        />
      </mesh>
      {showCardLabel && (
        <Html position={[0, -0.04, 0.1]} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
          <div className="w-28 text-center px-1">
            <div className="font-display text-[10px] leading-tight font-semibold text-[#31295c]">
              {project.title.length > 34 ? `${project.title.slice(0, 32)}…` : project.title}
            </div>
            <div className="mt-1 inline-block text-[8px] font-medium px-1.5 py-0.5 rounded-full bg-white/85 text-[#5e52a0] shadow-sm">
              Click to inspect
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

export default function PortfolioIslands({
  onSelectIsland,
  onSelectProject,
  onInteractSfx,
}: PortfolioIslandsProps) {
  const setActiveSkillId = useWorldStore((s) => s.setActiveSkillId);

  return (
    <group>
      {/* 1. ABOUT ME ISLAND */}
      <IslandBase
        position={ISLANDS.about.center}
        radius={ISLANDS.about.radius}
        grassColor="#b8e4da"
        mossColor="#cbefe6"
        seed={5.1}
      >
        <IslandSign text="About Me" color={ISLANDS.about.accentColor} y={3.1} />
        <StylizedTree position={[-2.1, 0, -1.6]} scale={0.95} foliageA="#e0c7ff" foliageB="#ffd1ea" />
        <GlowingFlower position={[1.9, 0.02, 1.5]} color="#d9a8ff" scale={1.0} phase={0.4} />
        <GlowingFlower position={[-1.6, 0.02, 2.0]} color="#ffb8e6" scale={0.9} phase={1.5} />
        {/* Floating storybook pedestal */}
        <group
          position={[0, 0.04, -0.2]}
          onClick={(e) => {
            e.stopPropagation();
            onInteractSfx();
            onSelectIsland('about');
          }}
          onPointerOver={() => {
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          <mesh position={[0, 0.55, 0]} castShadow>
            <cylinderGeometry args={[0.55, 0.72, 1.1, 16]} />
            <meshStandardMaterial color="#f5f0fd" roughness={0.42} />
          </mesh>
          <mesh position={[0, 1.52, 0]} rotation={[0.25, 0.4, 0]}>
            <octahedronGeometry args={[0.45, 0]} />
            <meshStandardMaterial
              color="#dfb8ff"
              emissive="#c48cff"
              emissiveIntensity={1.1}
              toneMapped={false}
            />
          </mesh>
        </group>
      </IslandBase>

      {/* 2. SKILLS ISLAND (Interactive floating 3D orbs) */}
      <IslandBase
        position={ISLANDS.skills.center}
        radius={ISLANDS.skills.radius}
        grassColor="#aee2df"
        mossColor="#c2ebe8"
        seed={8.4}
      >
        <IslandSign text="Skills" color={ISLANDS.skills.accentColor} y={3.45} />
        {/* Central glowing core */}
        <mesh
          position={[0, 1.55, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onInteractSfx();
            onSelectIsland('skills');
          }}
          onPointerOver={() => {
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          <dodecahedronGeometry args={[0.58, 0]} />
          <meshStandardMaterial
            color="#a2efff"
            emissive="#5cd9ff"
            emissiveIntensity={1.1}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <torusGeometry args={[2.2, 0.06, 10, 40]} />
          <meshStandardMaterial color="#b4f0ff" emissive="#82e3ff" emissiveIntensity={0.85} />
        </mesh>
        {SKILLS.map((skill, idx) => {
          const angle = (idx * Math.PI * 2) / SKILLS.length;
          return (
            <FloatingSkillOrb
              key={skill.id}
              skill={skill}
              index={idx}
              position={[Math.cos(angle) * 2.15, 1.55, Math.sin(angle) * 2.15]}
              onClick={() => {
                onInteractSfx();
                setActiveSkillId(skill.id);
                onSelectIsland('skills');
              }}
            />
          );
        })}
      </IslandBase>

      {/* 3. PROJECTS ISLAND (Interactive 3D floating project cards) */}
      <IslandBase
        position={ISLANDS.projects.center}
        radius={ISLANDS.projects.radius}
        grassColor="#bce6d6"
        mossColor="#cef0e3"
        seed={11.7}
        hasWaterfall
        waterfallAngle={-Math.PI * 0.68}
      >
        <IslandSign text="Projects" color={ISLANDS.projects.accentColor} y={3.65} />
        <StylizedTree position={[-3.7, 0, -2.1]} scale={0.95} foliageA="#f7cae5" foliageB="#c8d8ff" />
        <StylizedTree position={[3.7, 0, -2.0]} scale={0.92} foliageA="#c8e7ff" foliageB="#dfc8ff" />
        {PROJECTS.map((project, i) => {
          const spread = (i - (PROJECTS.length - 1) / 2) * 2.15;
          const arcZ = -Math.abs(spread) * 0.35 - 0.5;
          return (
            <ProjectCard3D
              key={project.id}
              project={project}
              index={i}
              position={[spread, 1.45, arcZ]}
              rotationY={-spread * 0.14}
              onOpen={() => {
                onInteractSfx();
                onSelectProject(project.id);
              }}
            />
          );
        })}
      </IslandBase>

      {/* 4. EDUCATION ISLAND (B.Tech & M.Tech floating tomes) */}
      <IslandBase
        position={ISLANDS.education.center}
        radius={ISLANDS.education.radius}
        grassColor="#c5e6cb"
        mossColor="#d5f0da"
        seed={14.2}
      >
        <IslandSign text="Education · B.Tech & M.Tech" color={ISLANDS.education.accentColor} y={3.25} />
        <group
          position={[0, 0.04, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onInteractSfx();
            onSelectIsland('education');
          }}
          onPointerOver={() => {
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          {/* Two academic milestone pillars / stacked books */}
          <mesh position={[-0.95, 0.72, 0]} castShadow>
            <boxGeometry args={[1.05, 1.44, 0.75]} />
            <meshStandardMaterial color="#f5f0fd" roughness={0.45} />
          </mesh>
          <mesh position={[0.95, 0.96, 0]} castShadow>
            <boxGeometry args={[1.05, 1.92, 0.75]} />
            <meshStandardMaterial color="#f0e7fc" roughness={0.45} />
          </mesh>
          <mesh position={[-0.95, 1.62, 0]}>
            <octahedronGeometry args={[0.24, 0]} />
            <meshStandardMaterial color="#ffe89c" emissive="#ffd166" emissiveIntensity={1.15} toneMapped={false} />
          </mesh>
          <mesh position={[0.95, 2.1, 0]}>
            <octahedronGeometry args={[0.28, 0]} />
            <meshStandardMaterial color="#ffd98a" emissive="#ffbe55" emissiveIntensity={1.25} toneMapped={false} />
          </mesh>
        </group>
        <GlowingFlower position={[2.2, 0.02, 1.2]} color="#ffe599" phase={0.7} />
        <GlowingFlower position={[-2.1, 0.02, 1.4]} color="#ffbde6" phase={1.9} />
      </IslandBase>

      {/* 5. CAREER ISLAND (Caze Labs & Majestic Computational Solution beacons) */}
      <IslandBase
        position={ISLANDS.career.center}
        radius={ISLANDS.career.radius}
        grassColor="#b0e6d2"
        mossColor="#c3f0df"
        seed={17.9}
      >
        <IslandSign text="Career" color={ISLANDS.career.accentColor} y={3.25} />
        <group
          onClick={(e) => {
            e.stopPropagation();
            onInteractSfx();
            onSelectIsland('career');
          }}
          onPointerOver={() => {
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          {EXPERIENCE.map((exp, idx) => {
            const x = idx === 0 ? -1.15 : 1.15;
            return (
              <group key={exp.id} position={[x, 0.04, 0]}>
                <mesh position={[0, 0.85, 0]} castShadow>
                  <cylinderGeometry args={[0.38, 0.55, 1.7, 8]} />
                  <meshStandardMaterial color="#f5f2fc" roughness={0.4} />
                </mesh>
                <mesh position={[0, 1.98, 0]}>
                  <octahedronGeometry args={[0.34, 0]} />
                  <meshStandardMaterial
                    color={exp.accentColor}
                    emissive={exp.accentColor}
                    emissiveIntensity={1.15}
                    toneMapped={false}
                  />
                </mesh>
              </group>
            );
          })}
        </group>
        <GlowingFlower position={[2.2, 0.02, -1.2]} color="#9ef5d8" phase={0.3} />
        <GlowingFlower position={[-2.1, 0.02, 1.4]} color="#b4c8ff" phase={2.1} />
      </IslandBase>

      {/* 6. CONTACT ISLAND (Lantern moon-gate & message beacon) */}
      <IslandBase
        position={ISLANDS.contact.center}
        radius={ISLANDS.contact.radius}
        grassColor="#bedef0"
        mossColor="#d1ebf7"
        seed={21.3}
      >
        <IslandSign text="Contact" color={ISLANDS.contact.accentColor} y={3.15} />
        <group
          position={[0, 0.04, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onInteractSfx();
            onSelectIsland('contact');
          }}
          onPointerOver={() => {
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          {/* Glowing moon-gate arch */}
          <mesh position={[0, 1.45, -0.5]} castShadow>
            <torusGeometry args={[1.15, 0.14, 12, 36]} />
            <meshStandardMaterial color="#f4f0ff" roughness={0.35} />
          </mesh>
          {/* Message envelope / beacon crystal */}
          <mesh position={[0, 1.15, 0.35]} rotation={[0.1, 0.25, 0]} castShadow>
            <boxGeometry args={[0.82, 0.56, 0.14]} />
            <meshStandardMaterial
              color="#c8ceff"
              emissive="#98a8ff"
              emissiveIntensity={0.95}
              toneMapped={false}
            />
          </mesh>
        </group>
        <GlowingFlower position={[-2.1, 0.02, -0.8]} color="#c4c8ff" phase={0.6} />
        <GlowingFlower position={[2.2, 0.02, -0.5]} color="#ffbee6" phase={1.4} />
      </IslandBase>
    </group>
  );
}
