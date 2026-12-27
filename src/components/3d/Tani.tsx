import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { useWorldStore } from '../../store/useWorldStore';
import { ISLANDS } from '../../data/portfolioData';
import { DIALOGUE_LIBRARY } from '../../data/dialogueData';

function createStarPendantGeometry() {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 === 0 ? 0.115 : 0.052;
    if (i === 0) shape.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
    else shape.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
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

interface TaniProps {
  onInteract: () => void;
}

/**
 * Custom procedural 3D ghost-robot assistant "Tani" with 11 smooth animation states:
 * idle, blink, wave, happy, curiousTilt, thinking, excitedSpin, speaking,
 * following, sleeping, react.
 */
export default function Tani({ onInteract }: TaniProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Mesh>(null);
  const rightEyeRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Group>(null);
  const hoverRingRef = useRef<THREE.Mesh>(null);
  const mouthRef = useRef<THREE.Mesh>(null);
  const glowLightRef = useRef<THREE.PointLight>(null);

  const [hovered, setHovered] = useState(false);

  const starGeo = useMemo(() => createStarPendantGeometry(), []);
  const wispOffsets = useMemo(() => [0, 1, 2, 3, 4, 5].map((i) => (i * Math.PI * 2) / 6), []);

  const currentPosRef = useRef(new THREE.Vector3(...ISLANDS.welcome.taniSpot));
  const goalPosRef = useRef(new THREE.Vector3(...ISLANDS.welcome.taniSpot));
  const lookVecRef = useRef(new THREE.Vector3());
  const blinkTimerRef = useRef(2.4);
  const blinkProgressRef = useRef(0);
  const roamAngleRef = useRef(0);
  const idleSecondsRef = useRef(0);
  const lastPlayerPosRef = useRef<number[]>([0, 0, 0]);
  const isSpinningRef = useRef(false);

  const handleClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    const store = useWorldStore.getState();
    if (store.phase !== 'entered') return;

    idleSecondsRef.current = 0;
    store.openDialogueLine(DIALOGUE_LIBRARY.taniClick, true);
    onInteract();

    if (bodyRef.current && !isSpinningRef.current && !store.reducedMotion) {
      isSpinningRef.current = true;
      const tl = gsap.timeline({
        onComplete: () => {
          isSpinningRef.current = false;
        },
      });
      tl.to(bodyRef.current.rotation, { y: bodyRef.current.rotation.y + Math.PI * 2, duration: 0.9, ease: 'power2.out' }, 0)
        .to(bodyRef.current.position, { y: 0.34, duration: 0.25, ease: 'power2.out' }, 0)
        .to(bodyRef.current.position, { y: 0, duration: 0.5, ease: 'bounce.out' }, 0.25);
    }
  };

  useFrame(({ clock, camera }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    const state = useWorldStore.getState();
    if (!rootRef.current || !bodyRef.current || state.paused) return;

    const animState = state.voiceStatus === 'playing' ? 'speaking' : state.taniState;
    const motionScale = state.reducedMotion ? 0.35 : 1;

    // Detect player inactivity for autonomous sleeping state
    const pp = state.playerPosition;
    const moved =
      Math.abs(pp[0] - lastPlayerPosRef.current[0]) > 0.02 ||
      Math.abs(pp[2] - lastPlayerPosRef.current[2]) > 0.02;
    if (moved || state.dialogueOpen) {
      idleSecondsRef.current = 0;
      lastPlayerPosRef.current = [pp[0], pp[1], pp[2]];
      if (state.taniState === 'sleeping') state.setTaniState('idle');
    } else if (state.phase === 'entered') {
      idleSecondsRef.current += dt;
      if (idleSecondsRef.current > 28 && state.taniState === 'idle') {
        state.setTaniState('sleeping');
      }
    }

    // Autonomous companion roaming + guiding target (always offset to side so camera isn't blocked)
    const activeIsland = ISLANDS[state.taniGuideIsland || state.activeIsland];
    if (state.phase === 'entered') {
      roamAngleRef.current += dt * 0.28;
      const baseSpot = new THREE.Vector3(...activeIsland.taniSpot);
      const playerVec = new THREE.Vector3(pp[0], activeIsland.center[1] + 1.45, pp[2]);
      const distToPlayer = playerVec.distanceTo(baseSpot);

      if (distToPlayer < 6.5 && animState !== 'sleeping') {
        // Gently follow near visitor's right-front side without obstructing view
        goalPosRef.current.set(
          playerVec.x + 1.55 + Math.cos(roamAngleRef.current) * 0.45,
          activeIsland.center[1] + 1.42,
          playerVec.z - 0.8 + Math.sin(roamAngleRef.current) * 0.45
        );
      } else {
        // Autonomous gentle island patrol
        goalPosRef.current.set(
          baseSpot.x + Math.cos(roamAngleRef.current) * 0.75,
          baseSpot.y,
          baseSpot.z + Math.sin(roamAngleRef.current) * 0.65
        );
      }
      lookVecRef.current.copy(moved ? playerVec : camera.position);
    } else {
      goalPosRef.current.set(...ISLANDS.welcome.taniSpot);
      lookVecRef.current.copy(camera.position);
    }

    currentPosRef.current.lerp(goalPosRef.current, dt * (animState === 'following' ? 3.2 : 1.7));

    // Bobbing & state-driven body tilt/scale
    const bobSpeed = animState === 'sleeping' ? 0.9 : animState === 'excitedSpin' ? 4.2 : 2.1;
    const bobAmp = animState === 'sleeping' ? 0.08 : 0.16;
    rootRef.current.position.set(
      currentPosRef.current.x,
      currentPosRef.current.y + Math.sin(t * bobSpeed) * bobAmp * motionScale,
      currentPosRef.current.z
    );

    // Smooth yaw toward visitor/camera
    const dx = lookVecRef.current.x - rootRef.current.position.x;
    const dz = lookVecRef.current.z - rootRef.current.position.z;
    const targetYaw = Math.atan2(dx, dz);
    let diff = targetYaw - rootRef.current.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    rootRef.current.rotation.y += diff * Math.min(1, dt * 3.8);

    // State-specific head/body tilts
    let targetTiltZ = 0;
    let targetTiltX = 0;
    if (animState === 'curiousTilt') targetTiltZ = 0.24;
    else if (animState === 'thinking') {
      targetTiltZ = -0.16;
      targetTiltX = -0.1;
    } else if (animState === 'sleeping') {
      targetTiltX = 0.18;
      targetTiltZ = 0.1;
    } else if (animState === 'happy' || animState === 'wave') {
      targetTiltZ = Math.sin(t * 5.2) * 0.09 * motionScale;
    } else if (animState === 'react') {
      targetTiltX = -0.14;
    }

    bodyRef.current.rotation.z = THREE.MathUtils.lerp(bodyRef.current.rotation.z, targetTiltZ, dt * 5);
    bodyRef.current.rotation.x = THREE.MathUtils.lerp(bodyRef.current.rotation.x, targetTiltX, dt * 5);

    // Blinking + state eye expressions
    blinkTimerRef.current -= dt;
    if (blinkTimerRef.current <= 0) {
      blinkProgressRef.current = 0.19;
      blinkTimerRef.current = 2.6 + Math.random() * 2.8;
    }
    let eyeScaleY = 1;
    if (animState === 'sleeping') {
      eyeScaleY = 0.14;
    } else if (animState === 'happy') {
      eyeScaleY = 0.65;
    } else if (blinkProgressRef.current > 0) {
      blinkProgressRef.current = Math.max(0, blinkProgressRef.current - dt);
      const p = blinkProgressRef.current / 0.19;
      eyeScaleY = Math.max(0.1, Math.abs(p * 2 - 1));
    }
    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = THREE.MathUtils.lerp(leftEyeRef.current.scale.y, eyeScaleY, 0.35);
      rightEyeRef.current.scale.y = THREE.MathUtils.lerp(rightEyeRef.current.scale.y, eyeScaleY, 0.35);
    }

    // Speaking mouth indicator synced to audio amplitude or dialogue typing
    if (mouthRef.current) {
      const speakAmt =
        animState === 'speaking'
          ? 0.6 + state.voiceAmplitude * 1.4
          : state.dialogueOpen
            ? 0.4 + Math.abs(Math.sin(t * 10)) * 0.6
            : 0.01;
      mouthRef.current.scale.set(0.8 + speakAmt * 0.3, Math.max(0.15, speakAmt), 1);
      mouthRef.current.visible = animState === 'speaking' || state.dialogueOpen;
    }

    // Arms: waving, thinking, excited, or idle sway
    if (leftArmRef.current && rightArmRef.current) {
      if (animState === 'wave') {
        leftArmRef.current.rotation.z = 0.3 + Math.sin(t * 2.4) * 0.08;
        rightArmRef.current.rotation.z = -1.75 + Math.sin(t * 9.5) * 0.42 * motionScale;
      } else if (animState === 'happy' || animState === 'excitedSpin') {
        leftArmRef.current.rotation.z = 1.15 + Math.sin(t * 8) * 0.2;
        rightArmRef.current.rotation.z = -1.15 - Math.sin(t * 8) * 0.2;
      } else if (animState === 'thinking') {
        leftArmRef.current.rotation.z = 0.28;
        rightArmRef.current.rotation.z = -0.95;
      } else if (animState === 'sleeping') {
        leftArmRef.current.rotation.z = 0.14;
        rightArmRef.current.rotation.z = -0.14;
      } else {
        leftArmRef.current.rotation.z = 0.32 + Math.sin(t * 2.4) * 0.1 * motionScale;
        rightArmRef.current.rotation.z = -0.32 - Math.sin(t * 2.4 + 0.5) * 0.1 * motionScale;
      }
    }

    // Halo & hover ring
    if (haloRef.current) {
      haloRef.current.rotation.z = t * (animState === 'thinking' ? 2.4 : 0.9);
      haloRef.current.position.y = 0.98 + Math.sin(t * 3.1) * 0.03 * motionScale;
    }
    if (hoverRingRef.current) {
      const targetS = hovered ? 1.2 + Math.sin(t * 5) * 0.05 : 0.72;
      hoverRingRef.current.scale.lerp(new THREE.Vector3(targetS, targetS, 1), dt * 6);
      (hoverRingRef.current.material as THREE.MeshBasicMaterial).opacity = THREE.MathUtils.lerp(
        (hoverRingRef.current.material as THREE.MeshBasicMaterial).opacity,
        hovered ? 0.85 : 0.22,
        dt * 6
      );
    }
    if (glowLightRef.current) {
      glowLightRef.current.intensity = animState === 'speaking' ? 1.4 + state.voiceAmplitude * 0.9 : 1.05;
    }
  });

  return (
    <group
      ref={rootRef}
      position={ISLANDS.welcome.taniSpot}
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
      <mesh ref={hoverRingRef} position={[0, -0.92, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.38, 0.5, 28]} />
        <meshBasicMaterial color="#9ef0ff" transparent opacity={0.22} side={THREE.DoubleSide} />
      </mesh>

      <group ref={bodyRef}>
        {/* Inner glowing spirit core */}
        <mesh position={[0, 0.12, 0]}>
          <sphereGeometry args={[0.32, 18, 18]} />
          <meshBasicMaterial color="#dff6ff" transparent opacity={0.62} />
        </mesh>

        {/* Translucent white ghost-robot dome */}
        <mesh position={[0, 0.26, 0]} castShadow>
          <sphereGeometry args={[0.52, 28, 28]} />
          <meshPhysicalMaterial
            color="#ffffff"
            emissive="#cdeaff"
            emissiveIntensity={0.22}
            roughness={0.14}
            metalness={0.05}
            transparent
            opacity={0.78}
            clearcoat={0.9}
          />
        </mesh>

        {/* Lower translucent body */}
        <mesh position={[0, -0.14, 0]} castShadow>
          <cylinderGeometry args={[0.48, 0.42, 0.58, 24]} />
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

        {/* Scalloped ghost wisps */}
        {wispOffsets.map((angle, i) => (
          <mesh key={i} position={[Math.cos(angle) * 0.29, -0.45, Math.sin(angle) * 0.29]}>
            <sphereGeometry args={[0.16, 12, 12]} />
            <meshPhysicalMaterial color="#ffffff" emissive="#cde8ff" emissiveIntensity={0.2} transparent opacity={0.64} />
          </mesh>
        ))}

        {/* Robotic visor screen */}
        <mesh position={[0, 0.3, 0.39]} scale={[1.08, 0.68, 0.5]}>
          <sphereGeometry args={[0.34, 22, 18]} />
          <meshStandardMaterial color="#1b2342" roughness={0.12} metalness={0.35} />
        </mesh>

        {/* Expressive glowing blue eyes */}
        <mesh ref={leftEyeRef} position={[-0.13, 0.32, 0.55]}>
          <sphereGeometry args={[0.068, 14, 14]} />
          <meshStandardMaterial color="#b8f4ff" emissive="#4de0ff" emissiveIntensity={2.2} toneMapped={false} />
        </mesh>
        <mesh ref={rightEyeRef} position={[0.13, 0.32, 0.55]}>
          <sphereGeometry args={[0.068, 14, 14]} />
          <meshStandardMaterial color="#b8f4ff" emissive="#4de0ff" emissiveIntensity={2.2} toneMapped={false} />
        </mesh>

        {/* Speaking glow dot/mouth */}
        <mesh ref={mouthRef} position={[0, 0.2, 0.56]} visible={false}>
          <sphereGeometry args={[0.036, 10, 10]} />
          <meshStandardMaterial color="#c4f6ff" emissive="#66e2ff" emissiveIntensity={2} toneMapped={false} />
        </mesh>

        {/* Rosy blush */}
        <mesh position={[-0.22, 0.23, 0.51]}>
          <sphereGeometry args={[0.032, 8, 8]} />
          <meshBasicMaterial color="#ffb0dd" transparent opacity={0.78} />
        </mesh>
        <mesh position={[0.22, 0.23, 0.51]}>
          <sphereGeometry args={[0.032, 8, 8]} />
          <meshBasicMaterial color="#ffb0dd" transparent opacity={0.78} />
        </mesh>

        {/* Lavender accessories (ear pods + tiny side bow crystal) */}
        <mesh position={[-0.51, 0.32, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.11, 0.11, 0.12, 14]} />
          <meshStandardMaterial color="#d8c3ff" roughness={0.28} metalness={0.18} />
        </mesh>
        <mesh position={[0.51, 0.32, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.11, 0.11, 0.12, 14]} />
          <meshStandardMaterial color="#d8c3ff" roughness={0.28} metalness={0.18} />
        </mesh>
        <mesh position={[-0.36, 0.66, 0.22]} rotation={[0.2, 0.3, -0.4]}>
          <octahedronGeometry args={[0.085, 0]} />
          <meshStandardMaterial color="#e0b8ff" emissive="#c68cff" emissiveIntensity={0.85} />
        </mesh>

        {/* Floating arms */}
        <group ref={leftArmRef} position={[-0.58, -0.02, 0.04]}>
          <mesh castShadow>
            <capsuleGeometry args={[0.095, 0.2, 8, 10]} />
            <meshPhysicalMaterial color="#ffffff" transparent opacity={0.78} roughness={0.18} clearcoat={0.8} />
          </mesh>
        </group>
        <group ref={rightArmRef} position={[0.58, -0.02, 0.04]}>
          <mesh castShadow>
            <capsuleGeometry args={[0.095, 0.2, 8, 10]} />
            <meshPhysicalMaterial color="#ffffff" transparent opacity={0.78} roughness={0.18} clearcoat={0.8} />
          </mesh>
        </group>

        {/* Star pendant & lavender ribbon necklace */}
        <mesh position={[0, -0.02, 0.06]} rotation={[Math.PI * 0.44, 0, 0]}>
          <torusGeometry args={[0.41, 0.017, 8, 28]} />
          <meshStandardMaterial color="#c9b5ff" metalness={0.35} roughness={0.3} />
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

        {/* Floating halo */}
        <group ref={haloRef} position={[0, 0.98, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.24, 0.02, 8, 28]} />
            <meshStandardMaterial color="#b5f2ff" emissive="#6ee2ff" emissiveIntensity={1.45} toneMapped={false} />
          </mesh>
        </group>

        <pointLight ref={glowLightRef} position={[0, 0.2, 0.8]} color="#b4ecff" intensity={1.05} distance={4.5} />
      </group>
    </group>
  );
}
