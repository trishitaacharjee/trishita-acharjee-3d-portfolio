import { useWorldStore } from '../../store/useWorldStore';

export default function SettingsPanel() {
  const settingsOpen = useWorldStore((s) => s.settingsOpen);
  const setSettingsOpen = useWorldStore((s) => s.setSettingsOpen);

  const bgmVolume = useWorldStore((s) => s.bgmVolume);
  const sfxVolume = useWorldStore((s) => s.sfxVolume);
  const voiceVolume = useWorldStore((s) => s.voiceVolume);
  const setBgmVolume = useWorldStore((s) => s.setBgmVolume);
  const setSfxVolume = useWorldStore((s) => s.setSfxVolume);
  const setVoiceVolume = useWorldStore((s) => s.setVoiceVolume);

  const quality = useWorldStore((s) => s.quality);
  const setQuality = useWorldStore((s) => s.setQuality);
  const reducedMotion = useWorldStore((s) => s.reducedMotion);
  const setReducedMotion = useWorldStore((s) => s.setReducedMotion);

  if (!settingsOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-[#3a3166]/12 backdrop-blur-[1px]"
        onClick={() => setSettingsOpen(false)}
      />
      <div className="fixed top-16 right-4 sm:right-5 z-50 w-72 max-w-[90vw] glass-panel rounded-3xl p-5 animate-fade-up">
        <div className="flex items-center justify-between pb-3 border-b border-white/60">
          <h3 className="font-display text-base font-semibold text-[#332c5c]">Settings</h3>
          <button
            type="button"
            onClick={() => setSettingsOpen(false)}
            aria-label="Close settings"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/60 text-[#463d78] hover:bg-white cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Audio sliders */}
        <div className="mt-4 space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#665c97]">
            Audio Mix
          </p>
          {[
            { label: 'Background Music', val: bgmVolume, set: setBgmVolume },
            { label: 'Sound Effects', val: sfxVolume, set: setSfxVolume },
            { label: 'Tani Voice', val: voiceVolume, set: setVoiceVolume },
          ].map((row) => (
            <label key={row.label} className="block">
              <div className="flex justify-between text-xs text-[#433b72] mb-1">
                <span>{row.label}</span>
                <span>{Math.round(row.val * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={row.val}
                onChange={(e) => row.set(parseFloat(e.target.value))}
                className="audio-slider w-full cursor-pointer"
              />
            </label>
          ))}
        </div>

        {/* Performance & accessibility */}
        <div className="mt-5 pt-4 border-t border-white/60 space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#665c97]">
            Graphics & Motion
          </p>
          <div className="grid grid-cols-2 gap-2">
            {(['high', 'low'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setQuality(mode)}
                className={`rounded-xl py-2 text-xs font-semibold capitalize border transition cursor-pointer ${
                  quality === mode
                    ? 'bg-gradient-to-r from-[#7783ff] to-[#b185f5] text-white border-transparent shadow-sm'
                    : 'bg-white/50 text-[#463e76] border-white/70 hover:bg-white/80'
                }`}
              >
                {mode} Quality
              </button>
            ))}
          </div>
          <label className="flex items-center justify-between text-xs text-[#433b72] cursor-pointer pt-1">
            <span>Reduced motion</span>
            <input
              type="checkbox"
              checked={reducedMotion}
              onChange={(e) => setReducedMotion(e.target.checked)}
              className="h-4 w-4 accent-[#7773db]"
            />
          </label>
        </div>
      </div>
    </>
  );
}
