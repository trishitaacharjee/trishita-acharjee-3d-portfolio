import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import gsap from 'gsap';
import { useWorldStore } from '../../store/useWorldStore';
import { usePlayerControls } from '../../hooks/usePlayerControls';
import { ISLAND_LIST, ISLANDS } from '../../data/portfolioData';

const MOVE_SPEED = 5.4;

/**
 * Third-person exploration camera & starlight explorer wisp:
 * - WASD / Arrows + touch joystick movement across the entire archipelago
 * - Soft boundary clamping so visitor stays safely within walkable islands/sky bounds
 * - Smooth GSAP quick-jump transitions between all 7 islands
 * - Tracks nearest island automatically for HUD indicators & Tani guidance
 */
export default function PlayerRig() {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const avatarRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const keysRef = usePlayerControls();
  const { camera } = useThree();

  const phase = useWorldStore((s) => s.phase);
  const cameraJump = useWorldStore((s) => s.cameraJump);
  const reducedMotion = useWorldStore((s) => s.reducedMotion);

  const playerPosRef = useRef(new THREE.Vector3(0, 0.68, 3.6));
  const prevPosRef = useRef(new THREE.Vector3(0, 0.68, 3.6));
  const forwardRef = useRef(new THREE.Vector3());
  const rightRef = useRef(new THREE.Vector3());
  const moveRef = useRef(new THREE.Vector3());
  const activeTweenRef = useRef<gsap.core.Timeline | null>(null);
  const syncTimerRef = useRef(0);

  const cancelTween = () => {
    if (activeTweenRef.current) {
      activeTweenRef.current.kill();
      activeTweenRef.current = null;
    }
  };

  // Initial pull-in when clicking "ENTER MY WORLD"
  useEffect(() => {
    if (phase === 'entered' && controlsRef.current) {
      cancelTween();
      const target = ISLANDS.welcome;
      const dur = reducedMotion ? 0.05 : 1.45;
      const tl = gsap.timeline();
      tl.to(
        camera.position,
        { x: target.cameraPos[0], y: target.cameraPos[1], z: target.cameraPos[2], duration: dur, ease: 'power3.out' },
        0
      ).to(
        controlsRef.current.target,
        { x: target.cameraTarget[0], y: target.cameraTarget[1], z: target.cameraTarget[2], duration: dur, ease: 'power3.out' },
        0
      );
      activeTweenRef.current = tl;
    }
  }, [phase, camera, reducedMotion]);

  // Quick-jump camera & avatar teleport between islands
  useEffect(() => {
    if (!cameraJump || !controlsRef.current) return;
    cancelTween();
    const { teleportTarget, consumeTeleport } = useWorldStore.getState();
    if (teleportTarget) {
      playerPosRef.current.set(...teleportTarget);
      consumeTeleport();
    }
    const [cx, cy, cz] = cameraJump.position;
    const [tx, ty, tz] = cameraJump.target;
    const dur = reducedMotion ? 0.05 : 1.2;
    const tl = gsap.timeline();
    tl.to(camera.position, { x: cx, y: cy, z: cz, duration: dur, ease: 'power2.inOut' }, 0).to(
      controlsRef.current.target,
      { x: tx, y: ty, z: tz, duration: dur, ease: 'power2.inOut' },
      0
    );
    activeTweenRef.current = tl;
  }, [cameraJump, camera, reducedMotion]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    const state = useWorldStore.getState();

    // Scenic welcome camera orbit before entering
    if (phase !== 'entered') {
      const orbitAngle = state.reducedMotion ? 0.15 : Math.sin(t * 0.2) * 0.34;
      camera.position.x = Math.sin(orbitAngle) * 12.2;
      camera.position.z = Math.cos(orbitAngle) * 12.2;
      camera.position.y = 4.65 + (state.reducedMotion ? 0 : Math.sin(t * 0.32) * 0.24);
      if (controlsRef.current) {
        controlsRef.current.target.set(0, 1.5, -1.2);
        controlsRef.current.update();
      }
      return;
    }

    if (state.paused) return;

    const keys = keysRef.current;
    const touch = state.touchVector;
    const inputForward = (keys.forward ? 1 : 0) - (keys.backward ? 1 : 0) + touch.y;
    const inputRight = (keys.right ? 1 : 0) - (keys.left ? 1 : 0) + touch.x;

    if (Math.abs(inputForward) > 0.01 || Math.abs(inputRight) > 0.01) {
      cancelTween();
      camera.getWorldDirection(forwardRef.current);
      forwardRef.current.y = 0;
      if (forwardRef.current.lengthSq() > 0.0001) forwardRef.current.normalize();
      rightRef.current.crossVectors(forwardRef.current, THREE.Object3D.DEFAULT_UP).normalize();

      moveRef.current
        .set(0, 0, 0)
        .addScaledVector(forwardRef.current, inputForward)
        .addScaledVector(rightRef.current, inputRight);
      if (moveRef.current.length() > 1) moveRef.current.normalize();

      prevPosRef.current.copy(playerPosRef.current);
      const nextX = playerPosRef.current.x + moveRef.current.x * MOVE_SPEED * dt;
      const nextZ = playerPosRef.current.z + moveRef.current.z * MOVE_SPEED * dt;

      // Soft world boundary so visitor never drifts outside the archipelago
      const clampedDist = Math.hypot(nextX, nextZ);
      if (clampedDist <= 24.5) {
        playerPosRef.current.x = nextX;
        playerPosRef.current.z = nextZ;
      }

      // Gently match ground elevation to nearest island
      let nearest = ISLAND_LIST[0];
      let minD = Infinity;
      for (const isl of ISLAND_LIST) {
        const d = Math.hypot(playerPosRef.current.x - isl.center[0], playerPosRef.current.z - isl.center[2]);
        if (d < minD) {
          minD = d;
          nearest = isl;
        }
      }
      const targetY = nearest.center[1] + 0.68;
      playerPosRef.current.y = THREE.MathUtils.lerp(playerPosRef.current.y, targetY, dt * 4.5);

      const dx = playerPosRef.current.x - prevPosRef.current.x;
      const dy = playerPosRef.current.y - prevPosRef.current.y;
      const dz = playerPosRef.current.z - prevPosRef.current.z;
      camera.position.x += dx;
      camera.position.y += dy;
      camera.position.z += dz;
      if (controlsRef.current) {
        controlsRef.current.target.x += dx;
        controlsRef.current.target.y += dy;
        controlsRef.current.target.z += dz;
      }

      if (nearest.id !== state.activeIsland && minD < nearest.radius + 1.2) {
        state.setActiveIsland(nearest.id);
      }
    }

    if (avatarRef.current) {
      avatarRef.current.position.set(
        playerPosRef.current.x,
        playerPosRef.current.y + Math.sin(t * 3.1) * 0.08,
        playerPosRef.current.z
      );
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 1.4;
    }

    syncTimerRef.current += dt;
    if (syncTimerRef.current > 0.08) {
      syncTimerRef.current = 0;
      state.setPlayerPosition([playerPosRef.current.x, playerPosRef.current.y, playerPosRef.current.z]);
    }
  });

  return (
    <>
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.07}
        enablePan={false}
        enabled={phase === 'entered'}
        minDistance={4.2}
        maxDistance={24}
        minPolarAngle={0.25}
        maxPolarAngle={Math.PI * 0.49}
        onStart={cancelTween}
      />
      <group
        ref={avatarRef}
        position={[playerPosRef.current.x, playerPosRef.current.y, playerPosRef.current.z]}
        visible={phase === 'entered'}
      >
        <mesh castShadow>
          <sphereGeometry args={[0.17, 14, 14]} />
          <meshStandardMaterial color="#fff8ff" emissive="#c4b5ff" emissiveIntensity={1.25} toneMapped={false} />
        </mesh>
        <mesh ref={ringRef} rotation={[Math.PI * 0.42, 0.25, 0]}>
          <torusGeometry args={[0.27, 0.018, 8, 22]} />
          <meshStandardMaterial color="#aef0ff" emissive="#7ae5ff" emissiveIntensity={1.2} toneMapped={false} />
        </mesh>
      </group>
    </>
  );
}
