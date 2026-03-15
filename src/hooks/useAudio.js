import { useRef, useCallback } from 'react';

// Harmonium timbre: sawtooth oscillator through a lowpass filter.
// Each pressed key gets its own oscillator → filter → gainNode chain.
// Gain is controlled externally by the tilt hook (0–1).

const BASE_GAIN = 0.35; // max output amplitude (sawtooth is loud)

export function useAudio() {
  const ctxRef = useRef(null);
  const activeRef = useRef({}); // key → { osc, filter, gain }

  function getCtx() {
    if (!ctxRef.current) {
      ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume();
    }
    return ctxRef.current;
  }

  const playNote = useCallback((key, freq, tiltGain) => {
    if (activeRef.current[key]) return; // already playing, ignore repeat

    const ctx = getCtx();

    const osc    = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain   = ctx.createGain();

    osc.type            = 'sawtooth';
    osc.frequency.value = freq;

    filter.type            = 'lowpass';
    filter.frequency.value = 900; // softens the reed buzz
    filter.Q.value         = 2;

    // Short attack to avoid clicks
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(tiltGain * BASE_GAIN, ctx.currentTime + 0.025);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start();

    activeRef.current[key] = { osc, filter, gain };
  }, []);

  const stopNote = useCallback((key) => {
    const node = activeRef.current[key];
    if (!node) return;

    const ctx = ctxRef.current;
    const now = ctx.currentTime;
    node.gain.gain.cancelScheduledValues(now);
    node.gain.gain.setValueAtTime(node.gain.gain.value, now);
    node.gain.gain.linearRampToValueAtTime(0, now + 0.06); // quick clean release
    node.osc.stop(now + 0.06);
    delete activeRef.current[key];
  }, []);

  // Called whenever tilt gain changes — updates all currently playing notes
  const updateGain = useCallback((tiltGain) => {
    if (!ctxRef.current) return;
    const ctx = ctxRef.current;
    const now = ctx.currentTime;
    Object.values(activeRef.current).forEach(({ gain }) => {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(tiltGain * BASE_GAIN, now + 0.05);
    });
  }, []);

  // Called on window blur / tab hidden to prevent stuck notes
  const stopAll = useCallback(() => {
    Object.keys(activeRef.current).forEach(key => stopNote(key));
  }, [stopNote]);

  return { playNote, stopNote, updateGain, stopAll };
}
