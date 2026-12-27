import { useCallback } from 'react';
import World from './components/3d/World';
import LoadingScreen from './components/ui/LoadingScreen';
import WelcomeOverlay from './components/ui/WelcomeOverlay';
import Hud from './components/ui/Hud';
import DialogueBox from './components/ui/DialogueBox';
import SettingsPanel from './components/ui/SettingsPanel';
import PortfolioModal from './components/ui/PortfolioModal';
import TouchJoystick from './components/ui/TouchJoystick';
import WebGLErrorBoundary from './components/ui/WebGLErrorBoundary';
import { useAudioManager } from './hooks/useAudioManager';
import { useWorldStore } from './store/useWorldStore';
import { DIALOGUE_LIBRARY, OPENING_SEQUENCE } from './data/dialogueData';
import type { IslandId, VoiceSlot } from './types/world';

export default function App() {
  const {
    unlockAudio,
    playVoiceSlot,
    playUiClick,
    playWelcomeChime,
    playPortalSfx,
    playIslandDiscoverSfx,
  } = useAudioManager();

  const openModal = useWorldStore((s) => s.openModal);
  const openDialogueLine = useWorldStore((s) => s.openDialogueLine);
  const jumpToIsland = useWorldStore((s) => s.jumpToIsland);

  const handleEnterWorld = useCallback(() => {
    unlockAudio();
    playWelcomeChime();
    playVoiceSlot(OPENING_SEQUENCE[0].voiceSlot);
  }, [unlockAudio, playWelcomeChime, playVoiceSlot]);

  const handleTaniInteract = useCallback(() => {
    unlockAudio();
    playUiClick();
    playVoiceSlot(DIALOGUE_LIBRARY.taniClick.voiceSlot);
  }, [unlockAudio, playUiClick, playVoiceSlot]);

  const handlePortalClick = useCallback(() => {
    playPortalSfx();
    jumpToIsland('projects', false);
    openDialogueLine(DIALOGUE_LIBRARY.projects, true);
    playVoiceSlot('projects');
  }, [playPortalSfx, jumpToIsland, openDialogueLine, playVoiceSlot]);

  const handleSelectIsland = useCallback(
    (id: Exclude<IslandId, 'welcome'>) => {
      playIslandDiscoverSfx();
      openModal({ type: id });
      const dlgKey = id === 'career' ? 'experience' : id;
      const line = DIALOGUE_LIBRARY[dlgKey];
      if (line) {
        playVoiceSlot(line.voiceSlot);
      }
    },
    [playIslandDiscoverSfx, openModal, playVoiceSlot]
  );

  const handleSelectProject = useCallback(
    (projectId: string) => {
      playUiClick();
      openModal({ type: 'project-detail', projectId });
    },
    [playUiClick, openModal]
  );

  const handleSpeakSlot = useCallback(
    (slot: VoiceSlot) => {
      unlockAudio();
      playVoiceSlot(slot);
    },
    [unlockAudio, playVoiceSlot]
  );

  return (
    <WebGLErrorBoundary>
      <main className="relative w-full h-full overflow-hidden">
        <World
          onTaniInteract={handleTaniInteract}
          onPortalClick={handlePortalClick}
          onSelectIsland={handleSelectIsland}
          onSelectProject={handleSelectProject}
          onInteractSfx={playUiClick}
        />

        <LoadingScreen />
        <WelcomeOverlay onEnter={handleEnterWorld} />
        <Hud onUiClick={playUiClick} onIslandJumpSfx={playIslandDiscoverSfx} />
        <SettingsPanel />
        <TouchJoystick />
        <DialogueBox onSpeakSlot={handleSpeakSlot} onUiClick={playUiClick} />
        <PortfolioModal />
      </main>
    </WebGLErrorBoundary>
  );
}
