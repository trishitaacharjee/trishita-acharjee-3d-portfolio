import { useCallback, useEffect, useRef } from 'react';
import { Howl, Howler } from 'howler';
import { useStore } from '../store/useStore';
import { AMBIENT_AUDIO_SOURCES } from '../data/portfolioData';

/**
 * Manages Howler.js voice line playback & optional ambient audio loop
 * with Web Audio API unlocking and graceful fallback when local files
 * in /public/audio/ are not present yet.
 */
export function useAudioPlayer() {
  const muted = useStore((s) => s.muted);
  const volume = useStore((s) => s.volume);
  const audioUnlocked = useStore((s) => s.audioUnlocked);
  const setVoiceStatus = useStore((s) => s.setVoiceStatus);
  const unlockAudioState = useStore((s) => s.unlockAudio);

  const voiceHowlRef = useRef(null);
  const ambientHowlRef = useRef(null);
  const ambientAttemptedRef = useRef(false);

  // Sync global Howler mute and volume
  useEffect(() => {
    Howler.mute(muted);
  }, [muted]);

  useEffect(() => {
    Howler.volume(volume);
  }, [volume]);

  const stopVoice = useCallback(() => {
    if (voiceHowlRef.current) {
      voiceHowlRef.current.stop();
      voiceHowlRef.current.unload();
      voiceHowlRef.current = null;
    }
    setVoiceStatus('idle');
  }, [setVoiceStatus]);

  const playVoiceLine = useCallback(
    (sources) => {
      if (!sources || sources.length === 0) return;

      stopVoice();
      const srcList = Array.isArray(sources) ? sources : [sources];
      let settled = false;

      const howl = new Howl({
        src: srcList,
        html5: false,
        volume: 1.0,
        onplay: () => {
          settled = true;
          setVoiceStatus('playing');
        },
        onend: () => {
          setVoiceStatus('idle');
        },
        onloaderror: () => {
          if (!settled) {
            settled = true;
            setVoiceStatus('fallback');
          }
        },
        onplayerror: () => {
          if (!settled) {
            settled = true;
            setVoiceStatus('fallback');
          }
        },
      });

      voiceHowlRef.current = howl;
      howl.play();
    },
    [stopVoice, setVoiceStatus]
  );

  // Tiny soft Web Audio chime fallback when entering world (so Web Audio unlock feels magical)
  const playSoftChime = useCallback(() => {
    if (muted || volume <= 0) return;
    try {
      const ctx = Howler.ctx;
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.0001, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.045 * volume, now + i * 0.08 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.9);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.95);
      });
    } catch {
      // Ignore if AudioContext is unavailable
    }
  }, [muted, volume]);

  const unlockAudio = useCallback(() => {
    try {
      const ctx = Howler.ctx;
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    } catch {
      // Ignore unlock failures on restricted devices
    }
    unlockAudioState();

    // Optionally start local ambient track if user drops one into /public/audio/
    if (!ambientAttemptedRef.current) {
      ambientAttemptedRef.current = true;
      const ambient = new Howl({
        src: AMBIENT_AUDIO_SOURCES,
        loop: true,
        volume: 0.35,
        onloaderror: () => {
          // Graceful no-op when ambient-loop.mp3 isn't provided yet
          ambient.unload();
        },
      });
      ambientHowlRef.current = ambient;
      ambient.play();
    }
  }, [unlockAudioState]);

  useEffect(() => {
    return () => {
      if (voiceHowlRef.current) voiceHowlRef.current.unload();
      if (ambientHowlRef.current) ambientHowlRef.current.unload();
    };
  }, []);

  return {
    audioUnlocked,
    unlockAudio,
    playVoiceLine,
    playSoftChime,
    stopVoice,
  };
}
