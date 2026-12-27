import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { useStore } from '../../store/useStore';
import { usePlayerControls } from '../../hooks/usePlayerControls';

const MAX_ISLAND_RADIUS = 4.65;
const MOVE_SPEED = 4.0;

/**
 * Smooth third-person orbit/follow camera with:
 * - WASD / Arrow keyboard movement
 * - Mouse drag/zoom & mobile touch via OrbitControls
 * - Mobile touch virtual input vector from Zustand store
 * - Smooth GSAP quick-jump transitions for recruiter navigation drawer
 */
export default function PlayerRig() {
  const controlsRef = useRef();
  const avatarRef = useRef();
  const ringRef = useRef();
  const keysRef = usePlayerControls();
  const { camera } = useThree();

  const phase = useStore((s) => s.phase);
  const cameraJump = useStore((s) => s.cameraJump);
  const setPlayerPosition = useStore((s) => s.setPlayerPosition);

  const playerPosRef = useRef(new THREE.Vector3(0, 0.65, 3.85));
  const forwardRef = useRef(new THREE.Vector3());
  const rightRef = useRef(new THREE.Vector3());
  const moveRef = useRef(new THREE.Vector3());
  const prevAvatarPosRef = useRef(new THREE.Vector3(0, 0.65, 3.85));
  const activeTweenRef = useRef(null);
  const syncTimerRef = useRef(0);

  // Cinematic camera pull-in when clicking "Enter My World"
  useEffect(() => {
    if (phase === 'entered' && controlsRef.current) {
      if (activeTweenRef.current) activeTweenRef.current.kill();
      const tl = gsap.timeline();
      tl.to(
        camera.position,
        {
          x: 0.4,
          y: 3.35,
          z: 9.2,
          duration: 1.5,
          ease: 'power3.out',
        },
        0
      ).to(
        controlsRef.current.target,
        {
          x: 0.25,
          y: 1.35,
          z: 1.1,
          duration: 1.5,
          ease: 'power3.out',
        },
        0
      );
      activeTweenRef.current = tl;
    }
  }, [phase, camera]);

  // Quick-jump camera transition from recruiter navigation drawer
  useEffect(() => {
    if (!cameraJump || !controlsRef.current) return;
    if (activeTweenRef.current) activeTweenRef.current.kill();
    const [cx, cy, cz] = cameraJump.position;
    const [tx, ty, tz] = cameraJump.target;
    const tl = gsap.timeline();
    tl.to(
      camera.position,
      {
        x: cx,
        y: cy,
        z: cz,
        duration: 1.25,
        ease: 'power2.inOut',
      },
      0
    ).to(
      controlsRef.current.target,
      {
        x: tx,
        y: ty,
        z: tz,
        duration: 1.25,
        ease: 'power2.inOut',
      },
      0
    );
    activeTweenRef.current = tl;
  }, [cameraJump, camera]);

  const cancelTween = () => {
    if (activeTweenRef.current) {
      activeTweenRef.current.kill();
      activeTweenRef.current = null;
    }
  };

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    // Gentle orbital drift on Welcome screen before user enters
    if (phase !== 'entered') {
      const orbitAngle = Math.sin(t * 0.22) * 0.32;
      camera.position.x = Math.sin(orbitAngle) * 11.4;
      camera.position.z = Math.cos(orbitAngle) * 11.4;
      camera.position.y = 4.35 + Math.sin(t * 0.35) * 0.22;
      if (controlsRef.current) {
        controlsRef.current.target.set(0, 1.55, -0.35);
        controlsRef.current.update();
      }
      return;
    }

    const keys = keysRef.current;
    const touch = useStore.getState().touchMove;

    const inputForward = (keys.forward ? 1 : 0) - (keys.backward ? 1 : 0) + touch.y;
    const inputRight = (keys.right ? 1 : 0) - (keys.left ? 1 : 0) + touch.x;

    if (Math.abs(inputForward) > 0.01 || Math.abs(inputRight) > 0.01) {
      cancelTween();

      // Calculate horizontal movement basis relative to camera look direction
      camera.getWorldDirection(forwardRef.current);
      forwardRef.current.y = 0;
      if (forwardRef.current.lengthSq() > 0.0001) forwardRef.current.normalize();
      rightRef.current.crossVectors(forwardRef.current, THREE.Object3D.DEFAULT_UP).normalize();

      moveRef.current
        .set(0, 0, 0)
        .addScaledVector(forwardRef.current, inputForward)
        .addScaledVector(rightRef.current, inputRight);

      if (moveRef.current.length() > 1) moveRef.current.normalize();

      prevAvatarPosRef.current.copy(playerPosRef.current);

      playerPosRef.current.x += moveRef.current.x * MOVE_SPEED * dt;
      playerPosRef.current.z += moveRef.current.z * MOVE_SPEED * dt;

      // Clamp smoothly inside Welcome Island
      const radialDist = Math.hypot(playerPosRef.current.x, playerPosRef.current.z);
      if (radialDist > MAX_ISLAND_RADIUS) {
        const scale = MAX_ISLAND_RADIUS / radialDist;
        playerPosRef.current.x *= scale;
        playerPosRef.current.z *= scale;
      }

      // Smoothly move camera + orbit target with the player
      const dx = playerPosRef.current.x - prevAvatarPosRef.current.x;
      const dz = playerPosRef.current.z - prevAvatarPosRef.current.z;
      camera.position.x += dx;
      camera.position.z += dz;
      if (controlsRef.current) {
        controlsRef.current.target.x += dx;
        controlsRef.current.target.z += dz;
      }
    }

    // Update cute explorer wisp avatar
    if (avatarRef.current) {
      avatarRef.current.position.set(
        playerPosRef.current.x,
        playerPosRef.current.y + Math.sin(t * 3.1) * 0.09,
        playerPosRef.current.z
      );
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 1.4;
    }

    // Throttle Zustand position sync for Tani proximity (~15 Hz)
    syncTimerRef.current += dt;
    if (syncTimerRef.current > 0.065) {
      syncTimerRef.current = 0;
      setPlayerPosition([playerPosRef.current.x, playerPosRef.current.y, playerPosRef.current.z]);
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
        maxDistance={17.5}
        minPolarAngle={0.28}
        maxPolarAngle={Math.PI * 0.48}
        onStart={cancelTween}
      />

      {/* Subtle pastel starlight wisp representing the visitor */}
      <group
        ref={avatarRef}
        position={[playerPosRef.current.x, playerPosRef.current.y, playerPosRef.current.z]}
        visible={phase === 'entered'}
      >
        <mesh castShadow>
          <sphereGeometry args={[0.17, 16, 16]} />
          <meshStandardMaterial
            color="#fff8ff"
            emissive="#c4b5ff"
            emissiveIntensity={1.25}
            toneMapped={false}
          />
        </mesh>
        <mesh ref={ringRef} rotation={[Math.PI * 0.42, 0.25, 0]}>
          <torusGeometry args={[0.27, 0.018, 8, 24]} />
          <meshStandardMaterial
            color="#aef0ff"
            emissive="#7ae5ff"
            emissiveIntensity={1.2}
            toneMapped={false}
          />
        </mesh>
      </group>
    </>
  );
}
