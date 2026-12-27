import { useStore } from '../../store/useStore';

/**
 * Minimal mobile-friendly translucent D-pad so touch users can explore
 * Welcome Island smoothly alongside pinch/drag OrbitControls.
 */
export default function TouchControls() {
  const phase = useStore((s) => s.phase);
  const setTouchMove = useStore((s) => s.setTouchMove);

  if (phase !== 'entered') return null;

  const stop = () => setTouchMove(0, 0);

  const btnClass =
    'flex h-10 w-10 items-center justify-center rounded-full glass-pill text-[#453d78] active:scale-95 active:bg-white/80 transition touch-none';

  return (
    <div className="pointer-events-auto fixed bottom-28 left-4 z-20 grid grid-cols-3 gap-1.5 md:hidden">
      <div />
      <button
        type="button"
        aria-label="Move forward"
        className={btnClass}
        onPointerDown={() => setTouchMove(0, 1)}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 15l-6-6-6 6" />
        </svg>
      </button>
      <div />
      <button
        type="button"
        aria-label="Move left"
        className={btnClass}
        onPointerDown={() => setTouchMove(-1, 0)}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>
      <button
        type="button"
        aria-label="Move backward"
        className={btnClass}
        onPointerDown={() => setTouchMove(0, -1)}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      <button
        type="button"
        aria-label="Move right"
        className={btnClass}
        onPointerDown={() => setTouchMove(1, 0)}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>
    </div>
  );
}
