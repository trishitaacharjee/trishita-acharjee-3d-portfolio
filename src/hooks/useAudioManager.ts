import { useCallback, useEffect, useRef } from 'react';
import { Howl, Howler } from 'howler';
import type { VoiceSlot } from '../types/world';
import { BGM_SOURCES, VOICE_ASSET_MAP, WIND_SOURCES } from '../data/dialogueData';
import { useWorldStore } from '../store/useWorldStore';

/**
 * Full Howler.js audio manager supporting:
 * - Separate BGM, SFX, and Voice volume sliders + global mute
 * - Separate recorded voice clips for every dialogue slot in /public/audio/
 * - Looping ambient BGM & wind beds with graceful fallback if absent
 * - Zero-dependency procedural Web Audio SFX (UI click, portal whoosh, chime, island discovery)
 * - Speaking amplitude pulse synced to playback (for Tani's speaking animation)
 */
export function useAudioManager() {
  const muted = useWorldStore((s) => s.muted);
  const bgmVolume = useWorldStore((s) => s.bgmVolume);
  const sfxVolume = useWorldStore((s) => s.sfxVolume);
  const voiceVolume = useWorldStore((s) => s.voiceVolume);
  const setVoiceStatus = useWorldStore((s) => s.setVoiceStatus);
  const setVoiceAmplitude = useWorldStore((s) => s.setVoiceAmplitude);
  const unlockAudioState = useWorldStore((s) => s.unlockAudio);

  const voiceHowlRef = useRef<Howl | null>(null);
  const bgmHowlRef = useRef<Howl | null>(null);
  const windHowlRef = useRef<Howl | null>(null);
  const ambientStartedRef = useRef(false);
  const ampIntervalRef = useRef<number | null>(null);

  const stopAmplitudePulse = useCallback(() => {
    if (ampIntervalRef.current !== null) {
      window.clearInterval(ampIntervalRef.current);
      ampIntervalRef.current = null;
    }
    setVoiceAmplitude(0);
  }, [setVoiceAmplitude]);

  const startAmplitudePulse = useCallback(() => {
    stopAmplitudePulse();
    const start = performance.now();
    ampIntervalRef.current = window.setInterval(() => {
      const elapsed = (performance.now() - start) / 1000;
      const amp = 0.4 + Math.abs(Math.sin(elapsed * 9.5)) * 0.45 + Math.sin(elapsed * 4.2) * 0.15;
      setVoiceAmplitude(Math.min(1, Math.max(0.15, amp)));
    }, 65);
  }, [stopAmplitudePulse, setVoiceAmplitude]);

  // Sync mute & individual layer volumes
  useEffect(() => {
    Howler.mute(muted);
  }, [muted]);

  useEffect(() => {
    bgmHowlRef.current?.volume(bgmVolume * 0.5);
    windHowlRef.current?.volume(bgmVolume * 0.25);
  }, [bgmVolume]);

  useEffect(() => {
    voiceHowlRef.current?.volume(voiceVolume);
  }, [voiceVolume]);

  const stopVoice = useCallback(() => {
    if (voiceHowlRef.current) {
      voiceHowlRef.current.stop();
      voiceHowlRef.current.unload();
      voiceHowlRef.current = null;
    }
    stopAmplitudePulse();
    setVoiceStatus('idle');
  }, [stopAmplitudePulse, setVoiceStatus]);

  const playVoiceSlot = useCallback(
    (slot: VoiceSlot) => {
      stopVoice();
      const sources = VOICE_ASSET_MAP[slot];
      if (!sources || sources.length === 0) return;

      let settled = false;
      const howl = new Howl({
        src: sources,
        volume: voiceVolume,
        html5: false,
        onplay: () => {
          settled = true;
          setVoiceStatus('playing');
          startAmplitudePulse();
        },
        onend: () => {
          stopAmplitudePulse();
          setVoiceStatus('idle');
        },
        onloaderror: () => {
          if (!settled) {
            settled = true;
            howl.unload();
            stopAmplitudePulse();
            setVoiceStatus('fallback');
          }
        },
        onplayerror: () => {
          if (!settled) {
            settled = true;
            stopAmplitudePulse();
            setVoiceStatus('fallback');
          }
        },
      });

      voiceHowlRef.current = howl;
      howl.play();
    },
    [stopVoice, voiceVolume, setVoiceStatus, startAmplitudePulse]
  );

  // Soft synthesized Web Audio SFX helper
  const playToneSequence = useCallback(
    (notes: number[], duration = 0.35, gainScale = 0.04, type: OscillatorType = 'sine', spacing = 0.07) => {
      if (muted || sfxVolume <= 0) return;
      try {
        const ctx = Howler.ctx;
        if (!ctx || ctx.state !== 'running') return;
        const now = ctx.currentTime;
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = type;
          const startAt = now + i * spacing;
          osc.frequency.setValueAtTime(freq, startAt);
          gain.gain.setValueAtTime(0.0001, startAt);
          gain.gain.exponentialRampToValueAtTime(gainScale * sfxVolume, startAt + 0.025);
          gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(startAt);
          osc.stop(startAt + duration + 0.04);
        });
      } catch {
        // Ignore if AudioContext is locked or unsupported
      }
    },
    [muted, sfxVolume]
  );

  const playUiClick = useCallback(() => {
    playToneSequence([660, 880], 0.14, 0.028, 'sine', 0.04);
  }, [playToneSequence]);

  const playWelcomeChime = useCallback(() => {
    playToneSequence([523.25, 659.25, 783.99, 1046.5], 0.85, 0.042, 'sine', 0.09);
  }, [playToneSequence]);

  const playPortalSfx = useCallback(() => {
    playToneSequence([392, 523.25, 783.99], 0.65, 0.038, 'triangle', 0.06);
  }, [playToneSequence]);

  const playIslandDiscoverSfx = useCallback(() => {
    playToneSequence([587.33, 880, 1174.66], 0.55, 0.032, 'sine', 0.08);
  }, [playToneSequence]);

  const unlockAudio = useCallback(() => {
    try {
      const ctx = Howler.ctx;
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    } catch {
      // Safe no-op
    }
    unlockAudioState();

    if (!ambientStartedRef.current) {
      ambientStartedRef.current = true;
      const bgm = new Howl({
        src: BGM_SOURCES,
        loop: true,
        volume: bgmVolume * 0.5,
        onloaderror: () => {
          bgm.unload();
        },
      });
      bgmHowlRef.current = bgm;
      bgm.play();

      const wind = new Howl({
        src: WIND_SOURCES,
        loop: true,
        volume: bgmVolume * 0.25,
        onloaderror: () => {
          wind.unload();
        },
      });
      windHowlRef.current = wind;
      wind.play();
    }
  }, [unlockAudioState, bgmVolume]);

  useEffect(() => {
    return () => {
      stopAmplitudePulse();
      voiceHowlRef.current?.unload();
      bgmHowlRef.current?.unload();
      windHowlRef.current?.unload();
    };
  }, [stopAmplitudePulse]);

  return {
    unlockAudio,
    playVoiceSlot,
    stopVoice,
    playUiClick,
    playWelcomeChime,
    playPortalSfx,
    playIslandDiscoverSfx,
  };
}
