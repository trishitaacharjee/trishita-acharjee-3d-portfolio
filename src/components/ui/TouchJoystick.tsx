import { useRef, useState, type PointerEvent } from 'react';
import { useWorldStore } from '../../store/useWorldStore';

const MAX_RADIUS = 30;

/**
 * Smooth virtual touch thumbstick visible only on narrow/touch screens.
 */
export default function TouchJoystick() {
  const phase = useWorldStore((s) => s.phase);
  const modal = useWorldStore((s) => s.modal);
  const setTouchVector = useWorldStore((s) => s.setTouchVector);

  const baseRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  if (phase !== 'entered' || modal) return null;

  const updateStick = (clientX: number, clientY: number) => {
    const rect = baseRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_RADIUS) {
      dx = (dx / dist) * MAX_RADIUS;
      dy = (dy / dist) * MAX_RADIUS;
    }
    setKnob({ x: dx, y: dy });
    // Forward is negative screen Y
    setTouchVector(dx / MAX_RADIUS, -dy / MAX_RADIUS);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateStick(e.clientX, e.clientY);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateStick(e.clientX, e.clientY);
  };

  const onPointerUp = () => {
    draggingRef.current = false;
    setKnob({ x: 0, y: 0 });
    setTouchVector(0, 0);
  };

  return (
    <div className="pointer-events-auto fixed bottom-44 left-4 z-20 md:hidden select-none touch-none">
      <div
        ref={baseRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        aria-label="Movement joystick"
        className="relative flex h-20 w-20 items-center justify-center rounded-full glass-pill"
      >
        <div
          className="h-9 w-9 rounded-full bg-gradient-to-br from-[#88d8ff] to-[#a78bfa] border-2 border-white shadow-md transition-transform duration-75"
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
        />
      </div>
    </div>
  );
}
