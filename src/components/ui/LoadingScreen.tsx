import { useEffect } from 'react';
import { useWorldStore } from '../../store/useWorldStore';
import { PROFILE } from '../../data/portfolioData';

export default function LoadingScreen() {
  const phase = useWorldStore((s) => s.phase);
  const progress = useWorldStore((s) => s.loadProgress);
  const setLoadProgress = useWorldStore((s) => s.setLoadProgress);
  const setPhase = useWorldStore((s) => s.setPhase);

  useEffect(() => {
    if (phase !== 'loading') return;
    let current = 0;
    const interval = window.setInterval(() => {
      current += 10 + Math.random() * 14;
      if (current >= 100) {
        setLoadProgress(100);
        window.clearInterval(interval);
        window.setTimeout(() => setPhase('welcome'), 280);
      } else {
        setLoadProgress(Math.round(current));
      }
    }, 85);
    return () => window.clearInterval(interval);
  }, [phase, setLoadProgress, setPhase]);

  if (phase !== 'loading') return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[#b9cefa] via-[#d9c8f7] to-[#f4dcf5] px-6 overflow-hidden">
      {/* Subtle floating magical CSS particles */}
      <div className="pointer-events-none absolute inset-0">
        {[
          { left: '18%', top: '26%', delay: '0s', size: '6px' },
          { left: '78%', top: '22%', delay: '0.6s', size: '8px' },
          { left: '28%', top: '70%', delay: '1.1s', size: '7px' },
          { left: '72%', top: '68%', delay: '0.3s', size: '6px' },
          { left: '52%', top: '16%', delay: '0.9s', size: '5px' },
          { left: '84%', top: '48%', delay: '1.4s', size: '6px' },
        ].map((p, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-white/80 shadow-[0_0_12px_rgba(255,255,255,0.95)] animate-float-slow"
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>

      <div className="relative flex flex-col items-center gap-6 animate-fade-up">
        <div className="flex h-16 w-16 items-center justify-center rounded-full glass-panel animate-float-slow">
          <svg viewBox="0 0 24 24" className="h-8 w-8 text-[#6f63c7] animate-pulse-soft" fill="currentColor">
            <path d="M12 2l2.6 6.2L21 9l-4.9 4.2L17.6 20 12 16.5 6.4 20l1.5-6.8L3 9l6.4-.8L12 2z" />
          </svg>
        </div>

        <div className="text-center">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#3d356b]">
            {PROFILE.name}
          </h1>
          <p className="mt-1 text-sm text-[#5f558f]/85">Summoning the floating islands…</p>
        </div>

        <div className="w-56 sm:w-64 overflow-hidden rounded-full bg-white/50 p-1 shadow-inner border border-white/70">
          <div
            className="h-2 rounded-full bg-gradient-to-r from-[#7cc9ff] via-[#a38bf8] to-[#f39be0] transition-all duration-150 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="text-xs font-medium tracking-wider text-[#5b528c]/80">{progress}%</span>
      </div>
    </div>
  );
}
