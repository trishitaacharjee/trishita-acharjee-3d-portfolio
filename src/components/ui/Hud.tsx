import { useEffect } from 'react';
import { useWorldStore } from '../../store/useWorldStore';
import { ISLAND_LIST, ISLANDS, PROFILE } from '../../data/portfolioData';
import type { IslandId } from '../../types/world';

interface HudProps {
  onUiClick: () => void;
  onIslandJumpSfx: () => void;
}

export default function Hud({ onUiClick, onIslandJumpSfx }: HudProps) {
  const phase = useWorldStore((s) => s.phase);
  const paused = useWorldStore((s) => s.paused);
  const muted = useWorldStore((s) => s.muted);
  const activeIsland = useWorldStore((s) => s.activeIsland);
  const navOpen = useWorldStore((s) => s.navOpen);
  const settingsOpen = useWorldStore((s) => s.settingsOpen);
  const dialogueOpen = useWorldStore((s) => s.dialogueOpen);
  const modal = useWorldStore((s) => s.modal);
  const islandToast = useWorldStore((s) => s.islandToast);

  const toggleMute = useWorldStore((s) => s.toggleMute);
  const togglePaused = useWorldStore((s) => s.togglePaused);
  const setNavOpen = useWorldStore((s) => s.setNavOpen);
  const setSettingsOpen = useWorldStore((s) => s.setSettingsOpen);
  const jumpToIsland = useWorldStore((s) => s.jumpToIsland);
  const clearIslandToast = useWorldStore((s) => s.clearIslandToast);

  useEffect(() => {
    if (!islandToast) return;
    const t = window.setTimeout(() => clearIslandToast(), 3000);
    return () => window.clearTimeout(t);
  }, [islandToast, clearIslandToast]);

  if (phase !== 'entered') return null;

  const currentMeta = ISLANDS[activeIsland];

  const handleJump = (id: IslandId, openPanel = false) => {
    onIslandJumpSfx();
    jumpToIsland(id, openPanel);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-3.5 sm:p-5">
      {/* Top Bar */}
      <div className="flex items-start justify-between gap-2">
        {/* Brand & Active Island Badge */}
        <div className="pointer-events-auto glass-pill rounded-2xl px-3.5 py-2 flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#89d6ff] to-[#b594ff] text-white shadow-sm">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
              <path d="M12 2l2.4 5.8L20.5 9l-4.6 4 1.4 6.2L12 16l-5.3 3.2L8.1 13 3.5 9l6.1-1.2L12 2z" />
            </svg>
          </div>
          <div className="leading-tight">
            <div className="font-display text-xs sm:text-sm font-semibold text-[#352f61]">
              {PROFILE.name}
            </div>
            <div className="text-[10px] sm:text-[11px] text-[#5e558c]/90 flex items-center gap-1.5">
              <span
                className="inline-block h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: currentMeta.accentColor }}
              />
              {currentMeta.label} Island
            </div>
          </div>
        </div>

        {/* Right Controls */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              onUiClick();
              togglePaused();
            }}
            aria-label={paused ? 'Resume scene' : 'Pause scene'}
            title={paused ? 'Resume' : 'Pause'}
            className="glass-pill flex h-9 w-9 items-center justify-center rounded-full text-[#4a4180] hover:bg-white/75 transition cursor-pointer"
          >
            {paused ? (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                <polygon points="7 5 19 12 7 19 7 5" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              onUiClick();
              toggleMute();
            }}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            title={muted ? 'Unmute' : 'Mute'}
            className="glass-pill flex h-9 w-9 items-center justify-center rounded-full text-[#4a4180] hover:bg-white/75 transition cursor-pointer"
          >
            {muted ? (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              onUiClick();
              setSettingsOpen(!settingsOpen);
            }}
            aria-label="Open settings"
            title="Settings & Audio"
            className="glass-pill flex h-9 w-9 items-center justify-center rounded-full text-[#4a4180] hover:bg-white/75 transition cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => {
              onUiClick();
              setNavOpen(!navOpen);
            }}
            aria-label="Open quick-jump navigation"
            className="glass-pill rounded-full px-3.5 h-9 flex items-center gap-2 text-xs sm:text-sm font-medium text-[#3b3469] hover:bg-white/75 transition cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="4" y1="7" x2="20" y2="7" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="17" x2="14" y2="17" />
            </svg>
            <span className="hidden sm:inline">Explore</span>
          </button>
        </div>
      </div>

      {/* Island Arrival Toast */}
      {islandToast && !modal && (
        <div className="pointer-events-none fixed top-20 left-1/2 -translate-x-1/2 z-30 animate-fade-up">
          <div className="glass-pill rounded-full px-4 py-1.5 text-xs font-medium text-[#3f3770] flex items-center gap-2 whitespace-nowrap">
            <span className="h-1.5 w-1.5 rounded-full bg-[#7fdcff]" />
            <span>{islandToast.label}</span>
            <span className="text-[#695f9c]/80">· {islandToast.subtitle}</span>
          </div>
        </div>
      )}

      {/* Desktop Controls Hint (hidden when dialogue or modal is open) */}
      {!dialogueOpen && !modal && (
        <div className="hidden md:flex items-center gap-2 self-start glass-pill rounded-full px-3.5 py-1.5 text-[11px] font-medium text-[#4c4380]/85">
          <span>WASD / Arrows</span>
          <span className="opacity-45">•</span>
          <span>Drag to Orbit</span>
          <span className="opacity-45">•</span>
          <span>Scroll to Zoom</span>
          <span className="opacity-45">•</span>
          <span>Click Islands or Tani</span>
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
        aria-label="Quick jump navigation"
        className={`pointer-events-auto fixed top-0 right-0 z-50 h-full w-76 max-w-[88vw] glass-panel border-l border-white/80 p-5 flex flex-col transition-transform duration-300 ease-out ${
          navOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between pb-4 border-b border-white/60">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#332c5c]">Quick Jump</h2>
            <p className="text-[11px] text-[#605691]">Direct recruiter navigation</p>
          </div>
          <button
            type="button"
            onClick={() => setNavOpen(false)}
            aria-label="Close navigation drawer"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/55 text-[#463d78] hover:bg-white/85 transition cursor-pointer"
          >
            ✕
          </button>
        </div>

        <nav className="mt-4 flex flex-col gap-2 overflow-y-auto">
          {ISLAND_LIST.map((island) => {
            const isActive = activeIsland === island.id;
            return (
              <div
                key={island.id}
                className={`rounded-2xl px-3.5 py-2.5 border transition ${
                  isActive
                    ? 'bg-gradient-to-r from-[#7783ff]/20 to-[#d496f5]/25 border-[#8f83e6]/45'
                    : 'bg-white/42 border-white/60 hover:bg-white/75'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleJump(island.id, false)}
                    className="flex-1 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: island.accentColor }}
                      />
                      <span className="font-display text-sm font-medium text-[#322b5b]">
                        {island.label}
                      </span>
                    </div>
                    <p className="mt-0.5 pl-4 text-[11px] text-[#665c97]">{island.subtitle}</p>
                  </button>
                  {island.id !== 'welcome' && (
                    <button
                      type="button"
                      onClick={() => handleJump(island.id, true)}
                      className="rounded-full bg-white/75 px-2.5 py-1 text-[10px] font-semibold text-[#564b9a] hover:bg-white transition cursor-pointer"
                    >
                      Open
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="mt-auto pt-3 border-t border-white/50 text-[11px] text-[#5e5490] leading-relaxed">
          Fly to any island in 3D or tap <strong>Open</strong> to view its portfolio panel immediately.
        </div>
      </aside>
    </div>
  );
}
