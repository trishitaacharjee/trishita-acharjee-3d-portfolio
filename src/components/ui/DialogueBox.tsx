import { useEffect, useState } from 'react';
import { useWorldStore } from '../../store/useWorldStore';
import { DIALOGUE_LIBRARY, PROMPT_CHIPS } from '../../data/dialogueData';
import type { PromptChip, VoiceSlot } from '../../types/world';

interface DialogueBoxProps {
  onSpeakSlot: (slot: VoiceSlot) => void;
  onUiClick: () => void;
}

export default function DialogueBox({ onSpeakSlot, onUiClick }: DialogueBoxProps) {
  const phase = useWorldStore((s) => s.phase);
  const dialogueOpen = useWorldStore((s) => s.dialogueOpen);
  const activeDialogue = useWorldStore((s) => s.activeDialogue);
  const dialogueQueue = useWorldStore((s) => s.dialogueQueue);
  const dialogueIndex = useWorldStore((s) => s.dialogueIndex);
  const dialogueNonce = useWorldStore((s) => s.dialogueNonce);
  const showPromptChips = useWorldStore((s) => s.showPromptChips);
  const voiceStatus = useWorldStore((s) => s.voiceStatus);
  const reducedMotion = useWorldStore((s) => s.reducedMotion);
  const modal = useWorldStore((s) => s.modal);

  const nextDialogueLine = useWorldStore((s) => s.nextDialogueLine);
  const skipDialogue = useWorldStore((s) => s.skipDialogue);
  const repeatDialogue = useWorldStore((s) => s.repeatDialogue);
  const openDialogueLine = useWorldStore((s) => s.openDialogueLine);
  const jumpToIsland = useWorldStore((s) => s.jumpToIsland);

  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    if (!dialogueOpen || !activeDialogue?.text) return;
    const full = activeDialogue.text;
    if (reducedMotion) {
      setDisplayedText(full);
      return;
    }
    let idx = 0;
    setDisplayedText('');
    const timer = window.setInterval(() => {
      idx += 1;
      setDisplayedText(full.slice(0, idx));
      if (idx >= full.length) window.clearInterval(timer);
    }, 20);
    return () => window.clearInterval(timer);
  }, [dialogueOpen, activeDialogue, dialogueNonce, reducedMotion]);

  if (phase !== 'entered' || !dialogueOpen || !activeDialogue || modal) return null;

  const hasNext = dialogueIndex < dialogueQueue.length - 1;

  const handleContinue = () => {
    onUiClick();
    const nextIdx = dialogueIndex + 1;
    const nextLine = dialogueQueue[nextIdx];
    nextDialogueLine();
    if (nextLine) onSpeakSlot(nextLine.voiceSlot);
  };

  const handleRepeat = () => {
    onUiClick();
    repeatDialogue();
    onSpeakSlot(activeDialogue.voiceSlot);
  };

  const handleChip = (chip: PromptChip) => {
    onUiClick();
    const line = DIALOGUE_LIBRARY[chip.dialogueId];
    if (line) {
      openDialogueLine(line, true);
      onSpeakSlot(line.voiceSlot);
    }
    if (chip.targetIsland) {
      jumpToIsland(chip.targetIsland, Boolean(chip.openPanel));
    }
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex flex-col items-center gap-2 px-3 sm:px-4">
      {/* Interactive Prompt Chips */}
      {showPromptChips && (
        <div className="pointer-events-auto flex max-w-2xl flex-wrap justify-center gap-1.5 animate-fade-up">
          {PROMPT_CHIPS.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => handleChip(chip)}
              className="glass-pill rounded-full px-3 py-1 text-[11px] font-medium text-[#3f376e] hover:bg-white/85 hover:scale-[1.03] transition cursor-pointer"
            >
              {chip.label}
            </button>
          ))}
        </div>
      )}

      {/* Main Dialogue Panel */}
      <div className="pointer-events-auto glass-panel w-full max-w-2xl rounded-3xl px-4 py-3.5 sm:px-6 sm:py-4 animate-fade-up">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-white to-[#d8eeff] border border-white shadow-sm">
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-[#45c4f0]" fill="currentColor">
              <circle cx="9" cy="11" r="1.7" />
              <circle cx="15" cy="11" r="1.7" />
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
                {dialogueQueue.length > 1 && (
                  <span className="text-[10px] font-medium text-[#6e63a3]">
                    {dialogueIndex + 1}/{dialogueQueue.length}
                  </span>
                )}
                {voiceStatus === 'playing' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#e4f7ff] px-2 py-0.5 text-[10px] font-medium text-[#2f8eb0]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#3ec8f5] animate-pulse" />
                    Voice
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleRepeat}
                  className="rounded-full px-2 py-1 text-[10px] font-medium text-[#544b85] hover:bg-white/70 transition cursor-pointer"
                >
                  Repeat
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUiClick();
                    skipDialogue();
                  }}
                  className="rounded-full px-2 py-1 text-[10px] font-medium text-[#544b85] hover:bg-white/70 transition cursor-pointer"
                >
                  {hasNext ? 'Skip' : 'Explore'}
                </button>
              </div>
            </div>

            <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[#3f376b]">
              {displayedText}
              <span className="inline-block w-1.5 h-3 ml-0.5 align-middle bg-[#7a71cf]/70 animate-pulse rounded-[1px]" />
            </p>

            {hasNext && (
              <div className="mt-2.5 flex justify-end">
                <button
                  type="button"
                  onClick={handleContinue}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#6c7bff] to-[#a77df5] px-4 py-1.5 text-xs font-semibold text-white shadow-sm hover:scale-[1.03] transition cursor-pointer"
                >
                  Continue
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
