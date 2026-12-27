import { create } from 'zustand';
import { TANI_DIALOGUES } from '../data/portfolioData';

export const useStore = create((set) => ({
  // App phase: 'loading' -> 'welcome' -> 'entered'
  phase: 'loading',
  loadProgress: 0,
  setLoadProgress: (progress) => set({ loadProgress: Math.min(100, Math.max(0, progress)) }),
  setPhase: (phase) => set({ phase }),

  // Audio state
  audioUnlocked: false,
  muted: false,
  volume: 0.65,
  voiceStatus: 'idle', // 'idle' | 'playing' | 'fallback'
  unlockAudio: () => set({ audioUnlocked: true }),
  toggleMute: () => set((state) => ({ muted: !state.muted })),
  setVolume: (volume) =>
    set({ volume: Math.min(1, Math.max(0, volume)), muted: volume <= 0 }),
  setVoiceStatus: (voiceStatus) => set({ voiceStatus }),

  // Dialogue state
  dialogueOpen: false,
  activeDialogue: TANI_DIALOGUES.welcome,
  dialogueNonce: 0,
  openDialogue: (dialogue = TANI_DIALOGUES.welcome) =>
    set((state) => ({
      dialogueOpen: true,
      activeDialogue: dialogue,
      dialogueNonce: state.dialogueNonce + 1,
    })),
  closeDialogue: () => set({ dialogueOpen: false }),

  // Recruiter quick-jump navigation
  navOpen: false,
  activeSection: 'about',
  sectionNotice: null,
  cameraJump: null,
  toggleNav: () => set((state) => ({ navOpen: !state.navOpen })),
  setNavOpen: (navOpen) => set({ navOpen }),
  jumpToSection: (section) =>
    set((state) => ({
      activeSection: section.id,
      navOpen: false,
      sectionNotice: { label: section.label, status: section.status, nonce: Date.now() },
      cameraJump: {
        position: section.cameraPos,
        target: section.targetPos,
        nonce: (state.cameraJump?.nonce || 0) + 1,
      },
    })),
  clearSectionNotice: () => set({ sectionNotice: null }),

  // Player position shared with Tani for smooth proximity response
  playerPosition: [0, 0.7, 4.6],
  setPlayerPosition: (pos) => set({ playerPosition: pos }),

  // Mobile touch input vector { x, y }
  touchMove: { x: 0, y: 0 },
  setTouchMove: (x, y) => set({ touchMove: { x, y } }),
}));
