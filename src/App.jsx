import { useState, useEffect, useCallback } from 'react';
import Logo          from './components/Logo';
import BellowsMeter  from './components/BellowsMeter';
import Keyboard      from './components/Keyboard';
import SongGuide     from './components/SongGuide';
import { useAudio }  from './hooks/useAudio';
import { useTilt }   from './hooks/useTilt';
import { KEY_MAP_BY_KEY } from './constants/notes';
import './App.css';

export default function App() {
  const [activeKeys, setActiveKeys] = useState(new Set());
  const { playNote, stopNote, updateGain, stopAll } = useAudio();
  const { gain, degrees, status, requestPermission }  = useTilt();

  // Sync tilt gain into all currently playing notes
  useEffect(() => {
    updateGain(gain);
  }, [gain, updateGain]);

  // Stop all notes when tab loses focus (prevents stuck notes)
  useEffect(() => {
    function cleanup() {
      stopAll();
      setActiveKeys(new Set());
    }
    function onVisChange() {
      if (document.hidden) cleanup();
    }
    window.addEventListener('blur', cleanup);
    document.addEventListener('visibilitychange', onVisChange);
    return () => {
      window.removeEventListener('blur', cleanup);
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, [stopAll]);

  const handleKeyDown = useCallback((e) => {
    if (e.repeat) return;
    // Ignore modifier combos (Ctrl+A, etc.)
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const def = KEY_MAP_BY_KEY[e.key.toLowerCase()];
    if (!def || def.isDead) return;
    playNote(def.key, def.freq, gain);
    setActiveKeys(prev => new Set([...prev, def.key]));
  }, [playNote, gain]);

  const handleKeyUp = useCallback((e) => {
    const def = KEY_MAP_BY_KEY[e.key.toLowerCase()];
    if (!def || def.isDead) return;
    stopNote(def.key);
    setActiveKeys(prev => {
      const next = new Set(prev);
      next.delete(def.key);
      return next;
    });
  }, [stopNote]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup',   handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup',   handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  return (
    <div className="app">
      <Logo />
      <div className="instrument-row">
        <BellowsMeter
          gain={gain}
          degrees={degrees}
          status={status}
          onRequestPermission={requestPermission}
        />
        <div className="keyboard-center">
          <Keyboard activeKeys={activeKeys} />
        </div>
        <SongGuide />
      </div>
    </div>
  );
}
