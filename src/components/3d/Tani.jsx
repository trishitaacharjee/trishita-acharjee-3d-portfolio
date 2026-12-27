import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { useStore } from '../../store/useStore';
import { TANI_DIALOGUES } from '../../data/portfolioData';

const HOME_POS = new THREE.Vector3(1.45, 1.32, 1.55);

function createStarPendantGeometry() {
  const shape = new THREE.Shape();
  const outerR = 0.115;
  const innerR = 0.052;
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.032,
    bevelEnabled: true,
    bevelSize: 0.012,
    bevelThickness: 0.012,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

export default function Tani({ onInteract }) {
  const rootRef = useRef();
  const spinRef = useRef();
  const leftEyeRef = useRef();
  const rightEyeRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const haloRef = useRef();
  const hoverRingRef = useRef();

  const [hovered, setHovered] = useState(false);

  const openDialogue = useStore((s) => s.openDialogue);
  const phase = useStore((s) => s.phase);

  const starGeo = useMemo(() => createStarPendantGeometry(), []);
  const ghostWispOffsets = useMemo(
    () => [0, 1, 2, 3, 4, 5].map((i) => (i * Math.PI * 2) / 6),
    []
  );

  // Smooth runtime animation refs (no React state churn inside useFrame)
  const posRef = useRef(HOME_POS.clone());
  const targetVecRef = useRef(new THREE.Vector3());
  const playerVecRef = useRef(new THREE.Vector3());
  const blinkTimerRef = useRef(2.4);
  const blinkProgressRef = useRef(0);
  const isSpinningRef = useRef(false);

  const handleClick = (e) => {
    e.stopPropagation();
    if (phase !== 'entered') return;

    // Trigger dialogue + Howler voice line
    openDialogue(TANI_DIALOGUES.welcome);
    if (onInteract) onInteract(TANI_DIALOGUES.welcome);

    // Playful GSAP gentle spin + happy hop
    if (spinRef.current && !isSpinningRef.current) {
      isSpinningRef.current = true;
      const tl = gsap.timeline({
        onComplete: () => {
          isSpinningRef.current = false;
        },
      });
      tl.to(
        spinRef.current.rotation,
        {
          y: spinRef.current.rotation.y + Math.PI * 2,
          duration: 0.95,
          ease: 'power2.out',
        },
        0
      )
        .to(
          spinRef.current.position,
          {
            y: 0.34,
            duration: 0.28,
            ease: 'power2.out',
          },
          0
        )
        .to(
          spinRef.current.position,
          {
            y: 0,
            duration: 0.55,
            ease: 'bounce.out',
          },
          0.28
        );
    }
  };

  useFrame(({ clock, camera }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    if (!rootRef.current) return;

    // 1. Proximity approach toward the player / camera (staying comfortably on Welcome Island)
    const pState = useStore.getState().playerPosition;
    playerVecRef.current.set(pState[0], 1.32, pState[2]);

    const distToPlayer = playerVecRef.current.distanceTo(HOME_POS);
    const distToCamera = camera.position.distanceTo(HOME_POS);

    if (phase === 'entered' && (distToPlayer < 4.8 || distToCamera < 8.0)) {
      const focusTarget = distToPlayer < 4.8 ? playerVecRef.current : camera.position;
      targetVecRef.current.copy(focusTarget).sub(HOME_POS);
      targetVecRef.current.y = 0;
      const len = targetVecRef.current.length();
      if (len > 0.001) {
        // Gently lean/approach up to ~1.25 units toward the visitor
        const moveDist = Math.min(1.25, Math.max(0, len - 1.5));
        targetVecRef.current.normalize().multiplyScalar(moveDist).add(HOME_POS);
      } else {
        targetVecRef.current.copy(HOME_POS);
      }
      targetVecRef.current.y = HOME_POS.y;
    } else {
      targetVecRef.current.copy(HOME_POS);
    }

    posRef.current.lerp(targetVecRef.current, dt * 1.9);
    // Idle floating bob
    rootRef.current.position.set(
      posRef.current.x,
      posRef.current.y + Math.sin(t * 2.1) * 0.16,
      posRef.current.z
    );

    // Smoothly turn to face the player (or camera on welcome screen)
    const lookTarget = phase === 'entered' ? playerVecRef.current : camera.position;
    const dx = lookTarget.x - rootRef.current.position.x;
    const dz = lookTarget.z - rootRef.current.position.z;
    const targetYaw = Math.atan2(dx, dz);
    // Smooth shortest-angle interpolation
    let diff = targetYaw - rootRef.current.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    rootRef.current.rotation.y += diff * Math.min(1, dt * 3.8);

    // 2. Blinking eyes animation
    blinkTimerRef.current -= dt;
    if (blinkTimerRef.current <= 0) {
      blinkProgressRef.current = 0.2;
      blinkTimerRef.current = 2.6 + Math.random() * 2.8;
    }
    let eyeScaleY = 1;
    if (blinkProgressRef.current > 0) {
      blinkProgressRef.current = Math.max(0, blinkProgressRef.current - dt);
      const p = blinkProgressRef.current / 0.2; // 1 -> 0
      eyeScaleY = Math.max(0.1, Math.abs(p * 2 - 1));
    }
    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = eyeScaleY;
      rightEyeRef.current.scale.y = eyeScaleY;
    }

    // 3. Gentle floating arm sway & halo spin
    if (leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.z = 0.32 + Math.sin(t * 2.6) * 0.1;
      rightArmRef.current.rotation.z = -0.32 - Math.sin(t * 2.6 + 0.5) * 0.1;
    }
    if (haloRef.current) {
      haloRef.current.rotation.z = t * 0.9;
      haloRef.current.position.y = 0.98 + Math.sin(t * 3.2) * 0.03;
    }
    if (hoverRingRef.current) {
      const targetScale = hovered ? 1.18 + Math.sin(t * 5) * 0.05 : 0.72;
      hoverRingRef.current.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, 1),
        dt * 6
      );
      hoverRingRef.current.material.opacity = THREE.MathUtils.lerp(
        hoverRingRef.current.material.opacity,
        hovered ? 0.85 : 0.22,
        dt * 6
      );
    }
  });

  return (
    <group
      ref={rootRef}
      position={[HOME_POS.x, HOME_POS.y, HOME_POS.z]}
      onClick={handleClick}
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
      {/* Subtle glowing ring beneath Tani */}
      <mesh ref={hoverRingRef} position={[0, -0.92, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.38, 0.5, 32]} />
        <meshBasicMaterial color="#9ef0ff" transparent opacity={0.22} side={THREE.DoubleSide} />
      </mesh>

      <group ref={spinRef}>
        {/* Soft inner spirit core so translucent shell glows warmly */}
        <mesh position={[0, 0.12, 0]}>
          <sphereGeometry args={[0.32, 20, 20]} />
          <meshBasicMaterial color="#dff6ff" transparent opacity={0.62} />
        </mesh>

        {/* Ghost-robot head & torso dome */}
        <mesh position={[0, 0.26, 0]} castShadow>
          <sphereGeometry args={[0.52, 32, 32]} />
          <meshPhysicalMaterial
            color="#ffffff"
            emissive="#cdeaff"
            emissiveIntensity={0.22}
            roughness={0.14}
            metalness={0.05}
            transparent
            opacity={0.78}
            clearcoat={0.9}
            clearcoatRoughness={0.12}
          />
        </mesh>

        {/* Lower translucent ghost body */}
        <mesh position={[0, -0.14, 0]} castShadow>
          <cylinderGeometry args={[0.48, 0.42, 0.58, 28]} />
          <meshPhysicalMaterial
            color="#fafcff"
            emissive="#d9ecff"
            emissiveIntensity={0.18}
            roughness={0.18}
            transparent
            opacity={0.72}
            clearcoat={0.7}
          />
        </mesh>

        {/* Cute scalloped ghost tail wisps */}
        {ghostWispOffsets.map((angle, i) => (
          <mesh
            key={i}
            position={[Math.cos(angle) * 0.29, -0.45, Math.sin(angle) * 0.29]}
          >
            <sphereGeometry args={[0.16, 14, 14]} />
            <meshPhysicalMaterial
              color="#ffffff"
              emissive="#cde8ff"
              emissiveIntensity={0.2}
              transparent
              opacity={0.64}
              roughness={0.2}
            />
          </mesh>
        ))}

        {/* Sleek robotic visor screen */}
        <mesh position={[0, 0.3, 0.39]} scale={[1.08, 0.68, 0.5]}>
          <sphereGeometry args={[0.34, 24, 20]} />
          <meshStandardMaterial
            color="#1b2342"
            roughness={0.12}
            metalness={0.35}
          />
        </mesh>

        {/* Glowing blue eyes (animated blink) */}
        <mesh ref={leftEyeRef} position={[-0.13, 0.32, 0.55]}>
          <sphereGeometry args={[0.068, 16, 16]} />
          <meshStandardMaterial
            color="#b8f4ff"
            emissive="#4de0ff"
            emissiveIntensity={2.2}
            toneMapped={false}
          />
        </mesh>
        <mesh ref={rightEyeRef} position={[0.13, 0.32, 0.55]}>
          <sphereGeometry args={[0.068, 16, 16]} />
          <meshStandardMaterial
            color="#b8f4ff"
            emissive="#4de0ff"
            emissiveIntensity={2.2}
            toneMapped={false}
          />
        </mesh>

        {/* Cute blush dots */}
        <mesh position={[-0.22, 0.23, 0.51]}>
          <sphereGeometry args={[0.032, 10, 10]} />
          <meshBasicMaterial color="#ffb0dd" transparent opacity={0.75} />
        </mesh>
        <mesh position={[0.22, 0.23, 0.51]}>
          <sphereGeometry args={[0.032, 10, 10]} />
          <meshBasicMaterial color="#ffb0dd" transparent opacity={0.75} />
        </mesh>

        {/* Cute robotic ear pods */}
        <mesh position={[-0.51, 0.32, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.11, 0.11, 0.12, 16]} />
          <meshStandardMaterial color="#e8eefc" roughness={0.3} metalness={0.2} />
        </mesh>
        <mesh position={[0.51, 0.32, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.11, 0.11, 0.12, 16]} />
          <meshStandardMaterial color="#e8eefc" roughness={0.3} metalness={0.2} />
        </mesh>

        {/* Floating little arms */}
        <group ref={leftArmRef} position={[-0.58, -0.02, 0.04]}>
          <mesh castShadow>
            <capsuleGeometry args={[0.095, 0.2, 8, 12]} />
            <meshPhysicalMaterial
              color="#ffffff"
              transparent
              opacity={0.78}
              roughness={0.18}
              clearcoat={0.8}
            />
          </mesh>
        </group>
        <group ref={rightArmRef} position={[0.58, -0.02, 0.04]}>
          <mesh castShadow>
            <capsuleGeometry args={[0.095, 0.2, 8, 12]} />
            <meshPhysicalMaterial
              color="#ffffff"
              transparent
              opacity={0.78}
              roughness={0.18}
              clearcoat={0.8}
            />
          </mesh>
        </group>

        {/* Necklace cord + glowing Star Pendant */}
        <mesh position={[0, -0.02, 0.06]} rotation={[Math.PI * 0.44, 0, 0]}>
          <torusGeometry args={[0.41, 0.015, 8, 32]} />
          <meshStandardMaterial color="#ffe499" metalness={0.65} roughness={0.22} />
        </mesh>
        <mesh position={[0, -0.1, 0.48]} geometry={starGeo}>
          <meshStandardMaterial
            color="#fff3b3"
            emissive="#ffd25a"
            emissiveIntensity={1.65}
            metalness={0.4}
            roughness={0.2}
            toneMapped={false}
          />
        </mesh>

        {/* Floating mini halo ring & star tip above head */}
        <group ref={haloRef} position={[0, 0.98, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.24, 0.02, 10, 32]} />
            <meshStandardMaterial
              color="#b5f2ff"
              emissive="#6ee2ff"
              emissiveIntensity={1.45}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Gentle local aura light */}
        <pointLight position={[0, 0.2, 0.8]} color="#b4ecff" intensity={1.1} distance={4} />
      </group>
    </group>
  );
}
