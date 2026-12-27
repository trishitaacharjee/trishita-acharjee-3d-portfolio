import { create } from 'zustand';
import type {
  AppPhase,
  DialogueLine,
  GraphicsQuality,
  IslandId,
  ModalSelection,
  TaniAnimationState,
  Vec3,
} from '../types/world';
import { DIALOGUE_LIBRARY, OPENING_SEQUENCE } from '../data/dialogueData';
import { ISLANDS } from '../data/portfolioData';

interface CameraJump {
  position: Vec3;
  target: Vec3;
  nonce: number;
}

interface WorldStore {
  // Lifecycle
  phase: AppPhase;
  loadProgress: number;
  paused: boolean;
  setLoadProgress: (p: number) => void;
  setPhase: (phase: AppPhase) => void;
  togglePaused: () => void;

  // Quality & accessibility
  quality: GraphicsQuality;
  reducedMotion: boolean;
  setQuality: (q: GraphicsQuality) => void;
  setReducedMotion: (v: boolean) => void;

  // Audio controls (separate BGM, SFX, Voice)
  audioUnlocked: boolean;
  muted: boolean;
  bgmVolume: number;
  sfxVolume: number;
  voiceVolume: number;
  voiceStatus: 'idle' | 'playing' | 'fallback';
  voiceAmplitude: number;
  unlockAudio: () => void;
  toggleMute: () => void;
  setBgmVolume: (v: number) => void;
  setSfxVolume: (v: number) => void;
  setVoiceVolume: (v: number) => void;
  setVoiceStatus: (status: 'idle' | 'playing' | 'fallback') => void;
  setVoiceAmplitude: (amp: number) => void;

  // Tani state
  taniState: TaniAnimationState;
  taniGuideIsland: IslandId | null;
  setTaniState: (state: TaniAnimationState) => void;
  setTaniGuideIsland: (id: IslandId | null) => void;

  // Dialogue system (sequence + single line + prompt chips)
  dialogueOpen: boolean;
  dialogueQueue: DialogueLine[];
  dialogueIndex: number;
  activeDialogue: DialogueLine | null;
  dialogueNonce: number;
  showPromptChips: boolean;
  startDialogueSequence: (lines: DialogueLine[], showChipsAfter?: boolean) => void;
  nextDialogueLine: () => void;
  skipDialogue: () => void;
  repeatDialogue: () => void;
  openDialogueLine: (line: DialogueLine, showChips?: boolean) => void;
  closeDialogue: () => void;

  // Navigation & UI panels
  activeIsland: IslandId;
  navOpen: boolean;
  settingsOpen: boolean;
  modal: ModalSelection | null;
  activeSkillId: string | null;
  islandToast: { label: string; subtitle: string; nonce: number } | null;
  cameraJump: CameraJump | null;
  setNavOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  openModal: (modal: ModalSelection | null) => void;
  setActiveSkillId: (id: string | null) => void;
  setActiveIsland: (id: IslandId) => void;
  jumpToIsland: (id: IslandId, openPanel?: boolean) => void;
  clearIslandToast: () => void;

  // Player state & touch joystick
  playerPosition: Vec3;
  teleportTarget: Vec3 | null;
  touchVector: { x: number; y: number };
  setPlayerPosition: (pos: Vec3) => void;
  consumeTeleport: () => void;
  setTouchVector: (x: number, y: number) => void;
}

const detectInitialQuality = (): GraphicsQuality => {
  if (typeof window === 'undefined') return 'high';
  const lowCores = typeof navigator !== 'undefined' && navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4;
  const smallScreen = window.innerWidth < 768;
  return lowCores || smallScreen ? 'low' : 'high';
};

const detectReducedMotion = (): boolean => {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

export const useWorldStore = create<WorldStore>((set, get) => ({
  phase: 'loading',
  loadProgress: 0,
  paused: false,
  setLoadProgress: (p) => set({ loadProgress: Math.min(100, Math.max(0, p)) }),
  setPhase: (phase) => set({ phase }),
  togglePaused: () => set((s) => ({ paused: !s.paused })),

  quality: detectInitialQuality(),
  reducedMotion: detectReducedMotion(),
  setQuality: (quality) => set({ quality }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),

  audioUnlocked: false,
  muted: false,
  bgmVolume: 0.4,
  sfxVolume: 0.55,
  voiceVolume: 0.9,
  voiceStatus: 'idle',
  voiceAmplitude: 0,
  unlockAudio: () => set({ audioUnlocked: true }),
  toggleMute: () => set((s) => ({ muted: !s.muted })),
  setBgmVolume: (v) => set({ bgmVolume: Math.min(1, Math.max(0, v)) }),
  setSfxVolume: (v) => set({ sfxVolume: Math.min(1, Math.max(0, v)) }),
  setVoiceVolume: (v) => set({ voiceVolume: Math.min(1, Math.max(0, v)) }),
  setVoiceStatus: (voiceStatus) => set({ voiceStatus }),
  setVoiceAmplitude: (voiceAmplitude) => set({ voiceAmplitude }),

  taniState: 'idle',
  taniGuideIsland: null,
  setTaniState: (taniState) => set({ taniState }),
  setTaniGuideIsland: (taniGuideIsland) => set({ taniGuideIsland }),

  dialogueOpen: false,
  dialogueQueue: OPENING_SEQUENCE,
  dialogueIndex: 0,
  activeDialogue: OPENING_SEQUENCE[0],
  dialogueNonce: 0,
  showPromptChips: false,
  startDialogueSequence: (lines, showChipsAfter = true) =>
    set((s) => ({
      dialogueOpen: true,
      dialogueQueue: lines,
      dialogueIndex: 0,
      activeDialogue: lines[0] ?? null,
      dialogueNonce: s.dialogueNonce + 1,
      showPromptChips: showChipsAfter && lines.length <= 1,
      taniState: lines[0]?.animation ?? 'wave',
    })),
  nextDialogueLine: () => {
    const { dialogueQueue, dialogueIndex, dialogueNonce } = get();
    const nextIdx = dialogueIndex + 1;
    if (nextIdx < dialogueQueue.length) {
      const next = dialogueQueue[nextIdx];
      set({
        dialogueIndex: nextIdx,
        activeDialogue: next,
        dialogueNonce: dialogueNonce + 1,
        taniState: next.animation,
        showPromptChips: nextIdx === dialogueQueue.length - 1,
      });
    } else {
      set({ showPromptChips: true, taniState: 'idle' });
    }
  },
  skipDialogue: () =>
    set({
      dialogueOpen: false,
      showPromptChips: false,
      taniState: 'idle',
    }),
  repeatDialogue: () => {
    const { activeDialogue, dialogueNonce } = get();
    if (!activeDialogue) return;
    set({
      dialogueOpen: true,
      dialogueNonce: dialogueNonce + 1,
      taniState: activeDialogue.animation,
    });
  },
  openDialogueLine: (line, showChips = true) =>
    set((s) => ({
      dialogueOpen: true,
      dialogueQueue: [line],
      dialogueIndex: 0,
      activeDialogue: line,
      dialogueNonce: s.dialogueNonce + 1,
      showPromptChips: showChips,
      taniState: line.animation,
    })),
  closeDialogue: () => set({ dialogueOpen: false, taniState: 'idle' }),

  activeIsland: 'welcome',
  navOpen: false,
  settingsOpen: false,
  modal: null,
  activeSkillId: null,
  islandToast: null,
  cameraJump: null,
  setNavOpen: (navOpen) => set({ navOpen, settingsOpen: false }),
  setSettingsOpen: (settingsOpen) => set({ settingsOpen, navOpen: false }),
  openModal: (modal) => set({ modal, navOpen: false }),
  setActiveSkillId: (activeSkillId) => set({ activeSkillId }),
  setActiveIsland: (activeIsland) => set({ activeIsland }),
  jumpToIsland: (id, openPanel = false) => {
    const island = ISLANDS[id];
    const [cx, cy, cz] = island.center;
    const spawnOffsetZ = id === 'projects' ? 3.2 : id === 'contact' ? -2.4 : 2.3;
    const dlgKey = id === 'career' ? 'experience' : id;
    const matchingDialogue = id !== 'welcome' ? DIALOGUE_LIBRARY[dlgKey] : null;
    set((s) => ({
      activeIsland: id,
      taniGuideIsland: id,
      navOpen: false,
      settingsOpen: false,
      modal: openPanel && id !== 'welcome' ? { type: id } : s.modal,
      ...(matchingDialogue && s.dialogueOpen
        ? {
            dialogueQueue: [matchingDialogue],
            dialogueIndex: 0,
            activeDialogue: matchingDialogue,
            dialogueNonce: s.dialogueNonce + 1,
            taniState: matchingDialogue.animation,
          }
        : {}),
      islandToast: { label: island.label, subtitle: island.subtitle, nonce: Date.now() },
      teleportTarget: [cx, cy + 0.68, cz + spawnOffsetZ],
      cameraJump: {
        position: island.cameraPos,
        target: island.cameraTarget,
        nonce: (s.cameraJump?.nonce || 0) + 1,
      },
    }));
  },
  clearIslandToast: () => set({ islandToast: null }),

  playerPosition: [0, 0.68, 3.6],
  teleportTarget: null,
  touchVector: { x: 0, y: 0 },
  setPlayerPosition: (playerPosition) => set({ playerPosition }),
  consumeTeleport: () => set({ teleportTarget: null }),
  setTouchVector: (x, y) => set({ touchVector: { x, y } }),
}));
