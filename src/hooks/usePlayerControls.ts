import { useEffect, useRef } from 'react';

export interface MovementKeys {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
}

export function usePlayerControls() {
  const keysRef = useRef<MovementKeys>({
    forward: false,
    backward: false,
    left: false,
    right: false,
  });

  useEffect(() => {
    const updateKey = (code: string, pressed: boolean) => {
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

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      updateKey(e.code, true);
    };
    const onKeyUp = (e: KeyboardEvent) => updateKey(e.code, false);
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
