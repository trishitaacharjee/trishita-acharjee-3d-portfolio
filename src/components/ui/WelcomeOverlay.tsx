import { useWorldStore } from '../../store/useWorldStore';
import { PROFILE } from '../../data/portfolioData';
import { OPENING_SEQUENCE } from '../../data/dialogueData';

interface WelcomeOverlayProps {
  onEnter: () => void;
}

export default function WelcomeOverlay({ onEnter }: WelcomeOverlayProps) {
  const phase = useWorldStore((s) => s.phase);
  const setPhase = useWorldStore((s) => s.setPhase);
  const startDialogueSequence = useWorldStore((s) => s.startDialogueSequence);

  if (phase !== 'welcome') return null;

  const handleEnter = () => {
    setPhase('entered');
    startDialogueSequence(OPENING_SEQUENCE, true);
    onEnter();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-6 bg-gradient-to-b from-[#b7cff8]/18 via-transparent to-[#e8cef6]/28">
      <div className="glass-panel max-w-md w-full rounded-3xl px-8 py-9 text-center animate-fade-up">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/65 border border-white/80 px-3.5 py-1 text-xs font-medium text-[#5c51a3] shadow-sm">
          <span className="h-2 w-2 rounded-full bg-[#65d6ff] animate-pulse" />
          Interactive 3D Portfolio
        </div>

        <h1 className="font-display mt-5 text-3xl sm:text-4xl font-semibold tracking-tight text-[#332c5c]">
          {PROFILE.name}
        </h1>
        <p className="mt-1.5 text-xs font-medium tracking-wide text-[#6b5fa6] uppercase">
          {PROFILE.title}
        </p>
        <p className="mt-3 text-sm sm:text-base text-[#544b85]">{PROFILE.tagline}</p>

        <button
          type="button"
          onClick={handleEnter}
          className="group mt-7 inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#6c7bff] via-[#9273f5] to-[#df83d8] px-8 py-3.5 text-sm sm:text-base font-semibold text-white shadow-[0_10px_28px_rgba(116,96,214,0.38)] transition-all duration-200 hover:scale-[1.03] hover:shadow-[0_14px_34px_rgba(116,96,214,0.48)] active:scale-[0.98] cursor-pointer"
        >
          <span>ENTER MY WORLD</span>
          <svg viewBox="0 0 20 20" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z"
              clipRule="evenodd"
            />
          </svg>
        </button>

        <p className="mt-4 text-[11px] text-[#61588f]/85">
          Click to unlock audio · Explore with WASD, drag, or touch
        </p>
      </div>
    </div>
  );
}
