import { useEffect, useState } from 'react';
import { useStore } from '../../store/useStore';

export default function DialogueBox({ onReplay }) {
  const phase = useStore((s) => s.phase);
  const dialogueOpen = useStore((s) => s.dialogueOpen);
  const activeDialogue = useStore((s) => s.activeDialogue);
  const dialogueNonce = useStore((s) => s.dialogueNonce);
  const voiceStatus = useStore((s) => s.voiceStatus);
  const closeDialogue = useStore((s) => s.closeDialogue);

  const [displayedText, setDisplayedText] = useState('');

  // Smooth typewriter reveal every time dialogue is triggered
  useEffect(() => {
    if (!dialogueOpen || !activeDialogue?.text) return;
    const fullText = activeDialogue.text;
    let index = 0;
    setDisplayedText('');

    const timer = setInterval(() => {
      index += 1;
      setDisplayedText(fullText.slice(0, index));
      if (index >= fullText.length) {
        clearInterval(timer);
      }
    }, 22);

    return () => clearInterval(timer);
  }, [dialogueOpen, activeDialogue, dialogueNonce]);

  if (phase !== 'entered' || !dialogueOpen || !activeDialogue) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-20 flex justify-center px-4">
      <div className="pointer-events-auto glass-panel w-full max-w-xl rounded-3xl px-5 py-4 sm:px-6 sm:py-4.5 animate-fade-up">
        <div className="flex items-start gap-3.5">
          {/* Cute Tani avatar chip */}
          <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-white to-[#d8eeff] border border-white shadow-sm">
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-[#45c4f0]" fill="currentColor">
              <circle cx="9" cy="11" r="1.8" />
              <circle cx="15" cy="11" r="1.8" />
              <path
                d="M12 2.5C7.6 2.5 4.5 5.8 4.5 10.2V19l2.4-1.6L9.4 19l2.6-1.8L14.6 19l2.5-1.6L19.5 19v-8.8c0-4.4-3.1-7.7-7.5-7.7z"
                fill="none"
                stroke="#6b63c7"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-semibold text-[#332c5c]">
                  {activeDialogue.speaker}
                </span>
                {voiceStatus === 'playing' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#e4f7ff] px-2 py-0.5 text-[10px] font-medium text-[#2f8eb0]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#3ec8f5] animate-pulse" />
                    Speaking
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                {onReplay && (
                  <button
                    type="button"
                    onClick={() => onReplay(activeDialogue)}
                    title="Replay voice line"
                    aria-label="Replay voice line"
                    className="flex h-7 w-7 items-center justify-center rounded-full text-[#544b85] hover:bg-white/70 transition cursor-pointer"
                  >
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    </svg>
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeDialogue}
                  aria-label="Dismiss dialogue"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-[#544b85] hover:bg-white/70 transition cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            </div>

            <p className="mt-1 text-sm leading-relaxed text-[#3f376b]">
              {displayedText}
              <span className="inline-block w-1.5 h-3.5 ml-0.5 align-middle bg-[#7a71cf]/70 animate-pulse rounded-[1px]" />
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
