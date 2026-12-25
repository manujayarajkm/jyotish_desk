import { useCallback, useEffect, useRef, useState } from "react";

const STORAGE_KEY = "jyotishdesk_audio_muted";

export function useDivineAudio() {
  const [isMuted, setIsMuted] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });

  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const hasPlayedOpeningRef = useRef(false);

  const stopAudio = useCallback(() => {
    const ctx = ctxRef.current;
    const gain = masterGainRef.current;
    if (ctx && gain) {
      const now = ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0.0001, now + 0.5);
    }
  }, []);

  const playDivineChord = useCallback(() => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      if (!ctxRef.current) {
        ctxRef.current = new AudioCtx();
      }
      const ctx = ctxRef.current;
      if (ctx.state === "suspended") {
        void ctx.resume();
      }

      const now = ctx.currentTime;
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(0.045, now + 2.0);
      master.gain.setValueAtTime(0.045, now + 8.0);
      master.gain.linearRampToValueAtTime(0.0001, now + 13.0);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(820, now);

      filter.connect(master);
      master.connect(ctx.destination);
      masterGainRef.current = master;

      // 432 Hz Sa-Pa-Sa tanpura & soft temple bell overtones
      const voices: Array<{ freq: number; type: OscillatorType; vol: number }> = [
        { freq: 108, type: "sine", vol: 0.45 },
        { freq: 216, type: "sine", vol: 0.35 },
        { freq: 324, type: "sine", vol: 0.25 },
        { freq: 432, type: "triangle", vol: 0.14 },
      ];

      voices.forEach(({ freq, type, vol }) => {
        const osc = ctx.createOscillator();
        const vGain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        vGain.gain.setValueAtTime(vol, now);
        osc.connect(vGain);
        vGain.connect(filter);
        osc.start(now);
        osc.stop(now + 13.2);
      });
    } catch {
      // Ignore audio errors in restricted environments
    }
  }, []);

  useEffect(() => {
    if (isMuted || hasPlayedOpeningRef.current) return;

    const triggerOnce = () => {
      if (hasPlayedOpeningRef.current) return;
      hasPlayedOpeningRef.current = true;
      playDivineChord();
      window.removeEventListener("pointerdown", triggerOnce);
      window.removeEventListener("keydown", triggerOnce);
    };

    window.addEventListener("pointerdown", triggerOnce, { passive: true });
    window.addEventListener("keydown", triggerOnce, { passive: true });

    return () => {
      window.removeEventListener("pointerdown", triggerOnce);
      window.removeEventListener("keydown", triggerOnce);
    };
  }, [isMuted, playDivineChord]);

  useEffect(() => {
    return () => {
      stopAudio();
      if (ctxRef.current) {
        void ctxRef.current.close().catch(() => {});
      }
    };
  }, [stopAudio]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      if (next) {
        stopAudio();
      } else {
        hasPlayedOpeningRef.current = true;
        playDivineChord();
      }
      return next;
    });
  }, [playDivineChord, stopAudio]);

  return { isMuted, toggleMute };
}
