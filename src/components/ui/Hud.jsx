import { useEffect } from 'react';
import { useStore } from '../../store/useStore';
import { NAV_SECTIONS, PROFILE } from '../../data/portfolioData';

export default function Hud() {
  const phase = useStore((s) => s.phase);
  const muted = useStore((s) => s.muted);
  const volume = useStore((s) => s.volume);
  const toggleMute = useStore((s) => s.toggleMute);
  const setVolume = useStore((s) => s.setVolume);
  const navOpen = useStore((s) => s.navOpen);
  const toggleNav = useStore((s) => s.toggleNav);
  const setNavOpen = useStore((s) => s.setNavOpen);
  const activeSection = useStore((s) => s.activeSection);
  const jumpToSection = useStore((s) => s.jumpToSection);
  const sectionNotice = useStore((s) => s.sectionNotice);
  const clearSectionNotice = useStore((s) => s.clearSectionNotice);
  const dialogueOpen = useStore((s) => s.dialogueOpen);

  // Auto-dismiss subtle quick-jump status pill after 3 seconds
  useEffect(() => {
    if (!sectionNotice) return;
    const timer = setTimeout(() => clearSectionNotice(), 3200);
    return () => clearTimeout(timer);
  }, [sectionNotice, clearSectionNotice]);

  if (phase !== 'entered') return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-4 sm:p-5">
      {/* Top Bar */}
      <div className="flex items-start justify-between gap-3">
        {/* Top-left brand badge */}
        <div className="pointer-events-auto glass-pill rounded-2xl px-4 py-2.5 flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#89d6ff] to-[#b594ff] text-white shadow-sm">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
              <path d="M12 2l2.4 5.8L20.5 9l-4.6 4 1.4 6.2L12 16l-5.3 3.2L8.1 13 3.5 9l6.1-1.2L12 2z" />
            </svg>
          </div>
          <div className="leading-tight">
            <div className="font-display text-sm font-semibold text-[#352f61]">
              {PROFILE.name}
            </div>
            <div className="text-[11px] text-[#5e558c]/85">Welcome Island</div>
          </div>
        </div>

        {/* Top-right audio controls + recruiter nav drawer button */}
        <div className="pointer-events-auto flex items-center gap-2">
          {/* Audio mute & volume control */}
          <div className="glass-pill rounded-full px-3 py-2 flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              className="flex h-6 w-6 items-center justify-center rounded-full text-[#4a4180] hover:bg-white/60 transition cursor-pointer"
            >
              {muted || volume === 0 ? (
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 5L6 9H2v6h4l5 4V5z" />
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 5L6 9H2v6h4l5 4V5z" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
              )}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={muted ? 0 : volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              aria-label="Volume"
              className="audio-slider hidden sm:block w-16 md:w-20 cursor-pointer"
            />
          </div>

          {/* Quick-jump nav toggle */}
          <button
            type="button"
            onClick={toggleNav}
            aria-label="Toggle quick-jump navigation"
            className="glass-pill rounded-full px-3.5 py-2 flex items-center gap-2 text-xs sm:text-sm font-medium text-[#3b3469] hover:bg-white/70 transition cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="4" y1="7" x2="20" y2="7" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="17" x2="14" y2="17" />
            </svg>
            <span className="hidden sm:inline">Quick Jump</span>
          </button>
        </div>
      </div>

      {/* Transient status pill when clicking a quick-jump section */}
      {sectionNotice && (
        <div className="pointer-events-none fixed top-20 left-1/2 -translate-x-1/2 z-30 animate-fade-up">
          <div className="glass-pill rounded-full px-4 py-1.5 text-xs font-medium text-[#3f3770] flex items-center gap-2 whitespace-nowrap">
            <span className="h-1.5 w-1.5 rounded-full bg-[#7fdcff]" />
            <span>{sectionNotice.label}</span>
            <span className="text-[#695f9c]/80">· {sectionNotice.status}</span>
          </div>
        </div>
      )}

      {/* Subtle desktop controls hint (hidden while dialogue is open to prevent overlap) */}
      {!dialogueOpen && (
        <div className="hidden md:flex items-center gap-2 self-start glass-pill rounded-full px-3.5 py-1.5 text-[11px] font-medium text-[#4c4380]/85">
          <span>WASD / Arrows</span>
          <span className="opacity-45">•</span>
          <span>Drag to Orbit</span>
          <span className="opacity-45">•</span>
          <span>Scroll to Zoom</span>
          <span className="opacity-45">•</span>
          <span>Click Tani</span>
        </div>
      )}

      {/* Recruiter Quick-Jump Navigation Drawer */}
      {navOpen && (
        <div
          className="pointer-events-auto fixed inset-0 z-40 bg-[#3a3166]/15 backdrop-blur-[2px]"
          onClick={() => setNavOpen(false)}
        />
      )}
      <aside
        className={`pointer-events-auto fixed top-0 right-0 z-50 h-full w-72 max-w-[85vw] glass-panel border-l border-white/80 p-5 flex flex-col transition-transform duration-300 ease-out ${
          navOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between pb-4 border-b border-white/60">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#332c5c]">
              Quick Jump
            </h2>
            <p className="text-[11px] text-[#605691]">Recruiter fast navigation</p>
          </div>
          <button
            type="button"
            onClick={() => setNavOpen(false)}
            aria-label="Close navigation drawer"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/55 text-[#463d78] hover:bg-white/85 transition cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <nav className="mt-4 flex flex-col gap-2">
          {NAV_SECTIONS.map((section) => {
            const isActive = activeSection === section.id;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => jumpToSection(section)}
                className={`w-full rounded-2xl px-4 py-3 text-left transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-gradient-to-r from-[#7783ff]/20 to-[#d496f5]/25 border-[#8f83e6]/45 text-[#2f2859]'
                    : 'bg-white/40 border-white/60 text-[#433b72] hover:bg-white/75'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-medium">{section.label}</span>
                  {isActive && (
                    <span className="h-2 w-2 rounded-full bg-[#68d8ff]" />
                  )}
                </div>
                <p className="mt-0.5 text-[11px] text-[#665c97]">{section.hint}</p>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto rounded-2xl bg-white/45 border border-white/65 px-3.5 py-2.5 text-[11px] text-[#5e5490] leading-relaxed">
          Phase 1 · Welcome Island & Tani active. Additional destination islands unlock in upcoming phases.
        </div>
      </aside>
    </div>
  );
}
