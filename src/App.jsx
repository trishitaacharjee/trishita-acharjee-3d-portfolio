import { useCallback } from 'react';
import World from './components/3d/World';
import LoadingScreen from './components/ui/LoadingScreen';
import WelcomeOverlay from './components/ui/WelcomeOverlay';
import Hud from './components/ui/Hud';
import DialogueBox from './components/ui/DialogueBox';
import TouchControls from './components/ui/TouchControls';
import { useAudioPlayer } from './hooks/useAudioPlayer';

export default function App() {
  const { unlockAudio, playVoiceLine, playSoftChime } = useAudioPlayer();

  const handleEnterWorld = useCallback(
    (dialogue) => {
      unlockAudio();
      playSoftChime();
      if (dialogue?.audio) {
        playVoiceLine(dialogue.audio);
      }
    },
    [unlockAudio, playSoftChime, playVoiceLine]
  );

  const handleTaniInteract = useCallback(
    (dialogue) => {
      unlockAudio();
      if (dialogue?.audio) {
        playVoiceLine(dialogue.audio);
      }
    },
    [unlockAudio, playVoiceLine]
  );

  return (
    <main className="relative w-full h-full overflow-hidden">
      {/* 3D Interactive World */}
      <World onTaniInteract={handleTaniInteract} />

      {/* UI Overlay Stack */}
      <LoadingScreen />
      <WelcomeOverlay onEnter={handleEnterWorld} />
      <Hud />
      <TouchControls />
      <DialogueBox onReplay={handleTaniInteract} />
    </main>
  );
}
