import { useState, useEffect, useRef, useCallback } from 'react';

// Tilt velocity (°/event) needed for full gain
const MAX_VELOCITY  = 5;
// Beta threshold below which the "lid" is considered closed
const LID_THRESHOLD = 20;
// Exponential decay multiplier per animation frame (~16ms)
const DECAY         = 0.88;

// status values:
//   'unavailable'      — DeviceOrientationEvent not supported
//   'needs-permission' — iOS 13+, waiting for user tap
//   'closed'           — tilt < LID_THRESHOLD (lid shut, silence)
//   'pumping'          — active tilt movement detected
//   'still'            — open but not moving (gain decaying)
//   'tilde'            — ~ key held (desktop fallback)

export function useTilt() {
  const [gain, setGain]       = useState(0);
  const [degrees, setDegrees] = useState(null);
  // Detect initial status synchronously so no setState fires inside useEffect
  const [status, setStatus]   = useState(() => {
    if (!window.DeviceOrientationEvent) return 'unavailable';
    if (typeof DeviceOrientationEvent.requestPermission === 'function') return 'needs-permission';
    return 'still';
  });

  const gainRef          = useRef(0);
  const prevBetaRef      = useRef(null);
  const tildeHeldRef     = useRef(false);
  const orientationReady = useRef(false);

  // ── Continuous decay loop ───────────────────────────────────────────────
  useEffect(() => {
    let rafId;
    function tick() {
      if (!tildeHeldRef.current && gainRef.current > 0) {
        gainRef.current *= DECAY;
        if (gainRef.current < 0.01) gainRef.current = 0;
        setGain(gainRef.current);
      }
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // ── DeviceOrientation ───────────────────────────────────────────────────
  useEffect(() => {
    // Initial status is set by the useState initializer above — no setStatus here
    if (!window.DeviceOrientationEvent) return;
    if (typeof DeviceOrientationEvent.requestPermission === 'function') return;

    function handleOrientation(e) {
      const beta = e.beta;
      if (beta === null) return;

      orientationReady.current = true;
      const absBeta = Math.abs(beta);
      setDegrees(Math.round(absBeta));

      if (absBeta < LID_THRESHOLD) {
        gainRef.current = 0;
        setGain(0);
        setStatus('closed');
        prevBetaRef.current = beta;
        return;
      }

      if (prevBetaRef.current !== null) {
        const velocity = Math.abs(beta - prevBetaRef.current);
        const pumped   = Math.min(velocity / MAX_VELOCITY, 1);
        if (pumped > gainRef.current) {
          gainRef.current = pumped;
          setGain(pumped);
          setStatus('pumping');
        } else {
          // No new movement — let decay handle gain, mark as still
          setStatus('still');
        }
      }
      prevBetaRef.current = beta;
    }

    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, []);

  // ── iOS permission request ──────────────────────────────────────────────
  const requestPermission = useCallback(async () => {
    try {
      const result = await DeviceOrientationEvent.requestPermission();
      if (result === 'granted') {
        // Simplest path: reload so the orientation listener registers cleanly
        window.location.reload();
      }
    } catch (err) {
      console.error('Tilt permission error:', err);
    }
  }, []);

  // ── ~ key fallback (backtick or tilde, same physical key) ───────────────
  useEffect(() => {
    function onDown(e) {
      if (e.key !== '`' && e.key !== '~') return;
      if (e.repeat) return;
      tildeHeldRef.current = true;
      gainRef.current      = 1;
      setGain(1);
      setStatus('tilde');
    }
    function onUp(e) {
      if (e.key !== '`' && e.key !== '~') return;
      tildeHeldRef.current = false;
      setStatus(orientationReady.current ? 'still' : 'unavailable');
    }
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup',   onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup',   onUp);
    };
  }, []);

  return { gain, degrees, status, requestPermission };
}
