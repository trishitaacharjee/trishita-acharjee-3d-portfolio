import { useEffect, useRef } from 'react';

/**
 * Tracks WASD and Arrow key movement state for smooth frame-rate-independent
 * character/camera movement without triggering React re-renders.
 */
export function usePlayerControls() {
  const keysRef = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
  });

  useEffect(() => {
    const updateKey = (code, pressed) => {
      switch (code) {
        case 'KeyW':
        case 'ArrowUp':
          keysRef.current.forward = pressed;
          break;
        case 'KeyS':
        case 'ArrowDown':
          keysRef.current.backward = pressed;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          keysRef.current.left = pressed;
          break;
        case 'KeyD':
        case 'ArrowRight':
          keysRef.current.right = pressed;
          break;
        default:
          break;
      }
    };

    const onKeyDown = (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      updateKey(e.code, true);
    };

    const onKeyUp = (e) => {
      updateKey(e.code, false);
    };

    const onBlur = () => {
      keysRef.current.forward = false;
      keysRef.current.backward = false;
      keysRef.current.left = false;
      keysRef.current.right = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  return keysRef;
}
