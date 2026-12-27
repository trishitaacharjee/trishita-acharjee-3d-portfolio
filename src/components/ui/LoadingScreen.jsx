import { useEffect } from 'react';
import { useStore } from '../../store/useStore';
import { PROFILE } from '../../data/portfolioData';

export default function LoadingScreen() {
  const phase = useStore((s) => s.phase);
  const progress = useStore((s) => s.loadProgress);
  const setLoadProgress = useStore((s) => s.setLoadProgress);
  const setPhase = useStore((s) => s.setPhase);

  useEffect(() => {
    if (phase !== 'loading') return;

    let current = 0;
    const interval = setInterval(() => {
      current += 8 + Math.random() * 14;
      if (current >= 100) {
        setLoadProgress(100);
        clearInterval(interval);
        setTimeout(() => setPhase('welcome'), 320);
      } else {
        setLoadProgress(Math.round(current));
      }
    }, 90);

    return () => clearInterval(interval);
  }, [phase, setLoadProgress, setPhase]);

  if (phase !== 'loading') return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[#b9cefa] via-[#d9c8f7] to-[#f4dcf5] px-6 transition-opacity duration-500">
      <div className="flex flex-col items-center gap-6 animate-fade-up">
        {/* Cute pulsing starloader emblem */}
        <div className="relative flex h-16 w-16 items-center justify-center rounded-full glass-panel animate-float-slow">
          <svg
            viewBox="0 0 24 24"
            className="h-8 w-8 text-[#6f63c7] drop-shadow-sm animate-pulse-soft"
            fill="currentColor"
          >
            <path d="M12 2l2.6 6.2L21 9l-4.9 4.2L17.6 20 12 16.5 6.4 20l1.5-6.8L3 9l6.4-.8L12 2z" />
          </svg>
        </div>

        <div className="text-center">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#3d356b]">
            {PROFILE.name}
          </h1>
          <p className="mt-1 text-sm text-[#5f558f]/85">Preparing Welcome Island…</p>
        </div>

        {/* Minimal pastel progress bar */}
        <div className="w-56 sm:w-64 overflow-hidden rounded-full bg-white/50 p-1 shadow-inner border border-white/70">
          <div
            className="h-2 rounded-full bg-gradient-to-r from-[#7cc9ff] via-[#a38bf8] to-[#f39be0] transition-all duration-150 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="text-xs font-medium tracking-wider text-[#5b528c]/80">
          {progress}%
        </span>
      </div>
    </div>
  );
}
