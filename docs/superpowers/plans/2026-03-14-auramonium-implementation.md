# Aura.monium Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a browser-based harmonium instrument that plays notes via keyboard input, with laptop tilt controlling the bellows (air pressure / volume).

**Architecture:** A single Vite + React app. Two custom hooks (`useAudio`, `useTilt`) own all side-effectful logic and expose clean interfaces to `App.jsx`. Components are purely presentational — they receive state as props and render accordingly. All key definitions live in one constants file.

**Tech Stack:** Vite 5, React 19, plain CSS (no framework), Web Audio API (native), DeviceOrientationEvent (native)

---

## File Map

| File | Responsibility |
|------|----------------|
| `src/constants/notes.js` | All key definitions: keyboard letter, note, freq, sargam, isBlack, isDead, isVisible, visual position |
| `src/hooks/useAudio.js` | Web Audio API engine: playNote, stopNote, updateGain, stopAll |
| `src/hooks/useTilt.js` | DeviceOrientationEvent + ~ key fallback → gain, degrees, status, requestPermission |
| `src/components/Logo.jsx` | Aura.monium wordmark + tagline (stateless) |
| `src/components/BellowsMeter.jsx` | Tilt bar, degree readout, status badge, iOS permission button |
| `src/components/Keyboard.jsx` | Piano layout, receives activeKeys Set, renders white + black keys |
| `src/App.jsx` | Root: wires keyboard events, tilt hook, audio hook; passes props down |
| `src/App.css` | All styles — Brass & Ebony theme, layout, key states, animations |
| `index.html` | Standard Vite entry, sets page title to "Aura.monium" |

---

## Chunk 1: Scaffold + Constants

### Task 1: Scaffold Vite React project

**Files:**
- Create: `package.json`, `vite.config.js`, `index.html`, `src/main.jsx`, `src/App.jsx`, `src/App.css`

- [ ] **Step 1: Scaffold**

```bash
cd /Users/amaniraja/Documents/MAN/React
npm create vite@latest Auramonium -- --template react
cd Auramonium
npm install
```

- [ ] **Step 2: Verify dev server starts**

```bash
npm run dev
```

Expected: Vite dev server running, browser shows default React page.

- [ ] **Step 3: Clean out boilerplate**

Delete `src/assets/` folder. Replace `src/App.jsx` with:

```jsx
export default function App() {
  return <div className="app">Aura.monium</div>;
}
```

Replace `src/App.css` with empty file. Replace `public/vite.svg` and `src/assets/react.svg` — just delete both. Update `index.html` title to `Aura.monium`.

`index.html` — change `<title>` line:
```html
<title>Aura.monium</title>
```

- [ ] **Step 4: Create .gitignore and init git**

```bash
cd /Users/amaniraja/Documents/MAN/React/Auramonium
echo ".superpowers/" >> .gitignore
git init
git add .gitignore package.json package-lock.json vite.config.js index.html src/
git commit -m "feat: scaffold Vite React project"
```

---

### Task 2: Notes constants

**Files:**
- Create: `src/constants/notes.js`

- [ ] **Step 1: Create the file**

```bash
mkdir -p src/constants
```

- [ ] **Step 2: Write KEY_MAP**

Create `src/constants/notes.js`:

```js
// Key layout constants for Aura.monium
//
// White key slot width = 76px (72px key + 4px gap), 7 keys total
// Black key width = 46px; center sits on boundary between white keys
// visualLeft = CSS `left` value within the 528px keyboard container
//
// White key left positions:
//   Z(C4)=0  X(D4)=76  C(E4)=152  V(F4)=228  B(G4)=304  N(A4)=380  M(B4)=456
//
// Black key left = (boundary_px) - 23  [half of 46px]
//   A(C#4): boundary=76  → left=53
//   S(D#4): boundary=152 → left=129
//   F(F#4): boundary=304 → left=281
//   G(G#4): boundary=380 → left=357
//   H(A#4): boundary=456 → left=433

export const KEY_MAP = [
  // ── White keys (Row 3: Z X C V B N M) ──
  { key: 'z', note: 'C4',  freq: 261.63, sargam: 'Sa',  isBlack: false, isDead: false, isVisible: true,  visualLeft: 0   },
  { key: 'x', note: 'D4',  freq: 293.66, sargam: 'Ri₂', isBlack: false, isDead: false, isVisible: true,  visualLeft: 76  },
  { key: 'c', note: 'E4',  freq: 329.63, sargam: 'Ga₃', isBlack: false, isDead: false, isVisible: true,  visualLeft: 152 },
  { key: 'v', note: 'F4',  freq: 349.23, sargam: 'Ma₁', isBlack: false, isDead: false, isVisible: true,  visualLeft: 228 },
  { key: 'b', note: 'G4',  freq: 392.00, sargam: 'Pa',  isBlack: false, isDead: false, isVisible: true,  visualLeft: 304 },
  { key: 'n', note: 'A4',  freq: 440.00, sargam: 'Da₂', isBlack: false, isDead: false, isVisible: true,  visualLeft: 380 },
  { key: 'm', note: 'B4',  freq: 493.88, sargam: 'Ni₃', isBlack: false, isDead: false, isVisible: true,  visualLeft: 456 },

  // ── Black keys (Row 2: A S D F G H J K L) ──
  { key: 'a', note: 'C#4', freq: 277.18, sargam: 'Ri₁', isBlack: true, isDead: false, isVisible: true,  visualLeft: 53  },
  { key: 's', note: 'D#4', freq: 311.13, sargam: 'Ga₂', isBlack: true, isDead: false, isVisible: true,  visualLeft: 129 },
  { key: 'd', note: null,  freq: null,   sargam: null,   isBlack: true, isDead: true,  isVisible: false, visualLeft: null },
  { key: 'f', note: 'F#4', freq: 369.99, sargam: 'Ma₂', isBlack: true, isDead: false, isVisible: true,  visualLeft: 281 },
  { key: 'g', note: 'G#4', freq: 415.30, sargam: 'Da₁', isBlack: true, isDead: false, isVisible: true,  visualLeft: 357 },
  { key: 'h', note: 'A#4', freq: 466.16, sargam: 'Ni₂', isBlack: true, isDead: false, isVisible: true,  visualLeft: 433 },
  { key: 'j', note: null,  freq: null,   sargam: null,   isBlack: true, isDead: true,  isVisible: false, visualLeft: null },
  { key: 'k', note: 'C#5', freq: 554.37, sargam: 'Ri₁', isBlack: true, isDead: false, isVisible: false, visualLeft: null },
  { key: 'l', note: 'D#5', freq: 622.25, sargam: 'Ga₂', isBlack: true, isDead: false, isVisible: false, visualLeft: null },
];

// Fast lookup by keyboard key character
export const KEY_MAP_BY_KEY = Object.fromEntries(
  KEY_MAP.map(k => [k.key, k])
);
```

- [ ] **Step 3: Verify in browser console**

In `src/App.jsx`, temporarily add:
```jsx
import { KEY_MAP } from './constants/notes';
console.log('KEY_MAP length:', KEY_MAP.length); // expect 16
console.log('A key:', KEY_MAP.find(k => k.key === 'a'));
```
Open browser, check console. Remove the console.log after verifying.

- [ ] **Step 4: Commit**

```bash
git add src/constants/notes.js src/App.jsx
git commit -m "feat: add KEY_MAP note definitions"
```

---

## Chunk 2: Hooks

### Task 3: useAudio hook

**Files:**
- Create: `src/hooks/useAudio.js`

- [ ] **Step 1: Create hooks directory**

```bash
mkdir -p src/hooks
```

- [ ] **Step 2: Write the hook**

Create `src/hooks/useAudio.js`:

```js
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
    gain.gain.linearRampToValueAtTime(tiltGain * BASE_GAIN, ctx.currentTime + 0.05);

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
    node.gain.gain.linearRampToValueAtTime(0, now + 0.15); // short release
    node.osc.stop(now + 0.15);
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
```

- [ ] **Step 3: Smoke-test in browser**

In `src/App.jsx` temporarily add:
```jsx
import { useAudio } from './hooks/useAudio';
export default function App() {
  const { playNote, stopNote } = useAudio();
  return (
    <button onMouseDown={() => playNote('a', 440, 1)} onMouseUp={() => stopNote('a')}>
      Hold for A4
    </button>
  );
}
```
Open browser, hold the button — should hear a steady tone, release stops it. Remove after verifying.

- [ ] **Step 4: Commit**

```bash
git add src/hooks/useAudio.js src/App.jsx
git commit -m "feat: add useAudio Web Audio API hook"
```

---

### Task 4: useTilt hook

**Files:**
- Create: `src/hooks/useTilt.js`

- [ ] **Step 1: Write the hook**

Create `src/hooks/useTilt.js`:

```js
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
  const [status, setStatus]   = useState('unavailable');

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
    if (!window.DeviceOrientationEvent) {
      setStatus('unavailable');
      return;
    }

    // iOS 13+ requires explicit permission
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      setStatus('needs-permission');
      return;
    }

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

    setStatus('still');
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
```

- [ ] **Step 2: Smoke-test tilde fallback in browser**

In `src/App.jsx` temporarily add:
```jsx
import { useTilt } from './hooks/useTilt';
export default function App() {
  const { gain, status } = useTilt();
  return <div style={{color:'white',background:'#111',padding:20}}>
    gain: {gain.toFixed(2)} | status: {status}
    <br/>Hold ~ key → gain should rise to 1, release → decay
  </div>;
}
```
Verify in browser. Remove after confirming.

- [ ] **Step 3: Commit**

```bash
git add src/hooks/useTilt.js src/App.jsx
git commit -m "feat: add useTilt hook with tilt velocity + tilde fallback"
```

---

## Chunk 3: Components, App Wiring, Styles

### Task 5: Logo component

**Files:**
- Create: `src/components/Logo.jsx`

- [ ] **Step 1: Create components directory**

```bash
mkdir -p src/components
```

- [ ] **Step 2: Write Logo**

Create `src/components/Logo.jsx`:

```jsx
export default function Logo() {
  return (
    <header className="logo-header">
      <h1 className="logo-text">
        Aura<span className="logo-dot">.</span>monium
      </h1>
      <p className="logo-tagline">tilt to breathe · press to play</p>
    </header>
  );
}
```

---

### Task 6: BellowsMeter component

**Files:**
- Create: `src/components/BellowsMeter.jsx`

- [ ] **Step 1: Write BellowsMeter**

Create `src/components/BellowsMeter.jsx`:

```jsx
// Props:
//   gain            {number}   0–1, current bellows pressure
//   degrees         {number|null}  current tilt in degrees, null if unavailable
//   status          {string}   'unavailable'|'needs-permission'|'closed'|'pumping'|'still'|'tilde'
//   onRequestPermission {function} called when iOS permission button clicked

const STATUS_LABEL = {
  unavailable:       'no sensor',
  'needs-permission': 'tap to enable tilt',
  closed:            'lid closed',
  pumping:           '● pumping',
  still:             'still',
  tilde:             '~ held',
};

export default function BellowsMeter({ gain, degrees, status, onRequestPermission }) {
  const fillPct = Math.round(gain * 100);

  return (
    <div className="bellows-meter">
      <span className="bellows-label">Bellows</span>

      <div className="bellows-track">
        <div className="bellows-fill" style={{ width: `${fillPct}%` }} />
      </div>

      {degrees !== null
        ? <span className="bellows-degrees">{degrees}°</span>
        : <span className="bellows-degrees">—</span>
      }

      {status === 'needs-permission' ? (
        <button className="tilt-permission-btn" onClick={onRequestPermission}>
          Enable Tilt
        </button>
      ) : (
        <span className={`bellows-status status-${status}`}>
          {STATUS_LABEL[status] ?? status}
        </span>
      )}

      {(status === 'unavailable' || status === 'still') && (
        <span className="tilde-hint">
          no sensor — hold <kbd className="tilde-key">~</kbd>
        </span>
      )}
    </div>
  );
}
```

---

### Task 7: Keyboard component

**Files:**
- Create: `src/components/Keyboard.jsx`

- [ ] **Step 1: Write Keyboard**

Create `src/components/Keyboard.jsx`:

```jsx
import { KEY_MAP } from '../constants/notes';

// Props:
//   activeKeys  {Set<string>}  set of currently pressed key characters

const WHITE_KEYS = KEY_MAP.filter(k => !k.isBlack);
const BLACK_KEYS = KEY_MAP.filter(k =>  k.isBlack && k.isVisible);

export default function Keyboard({ activeKeys }) {
  return (
    <div className="keyboard-outer">
      {/* 528px container: 7 white keys × 76px − 4px last gap */}
      <div className="keyboard">

        {/* White keys */}
        {WHITE_KEYS.map(({ key, note, sargam, visualLeft }) => (
          <div
            key={key}
            className={`wk${activeKeys.has(key) ? ' active' : ''}`}
            style={{ left: visualLeft }}
          >
            <span className="key-kb">{key.toUpperCase()}</span>
            <span className="key-en">{note}</span>
            <span className="key-in">{sargam}</span>
          </div>
        ))}

        {/* Black keys (absolutely positioned over white keys) */}
        {BLACK_KEYS.map(({ key, sargam, visualLeft }) => (
          <div
            key={key}
            className={`bk${activeKeys.has(key) ? ' active' : ''}`}
            style={{ left: visualLeft }}
          >
            <span className="key-kb">{key.toUpperCase()}</span>
            <span className="key-in">{sargam}</span>
          </div>
        ))}

      </div>
    </div>
  );
}
```

---

### Task 8: App.jsx wiring

**Files:**
- Modify: `src/App.jsx`

- [ ] **Step 1: Write App.jsx**

Replace `src/App.jsx` with:

```jsx
import { useState, useEffect, useCallback } from 'react';
import Logo          from './components/Logo';
import BellowsMeter  from './components/BellowsMeter';
import Keyboard      from './components/Keyboard';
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
      <BellowsMeter
        gain={gain}
        degrees={degrees}
        status={status}
        onRequestPermission={requestPermission}
      />
      <Keyboard activeKeys={activeKeys} />
    </div>
  );
}
```

- [ ] **Step 2: Verify app renders without errors**

```bash
npm run dev
```

Open browser — should see "Aura.monium" text and no console errors. Keys don't do anything visible yet (no CSS).

- [ ] **Step 3: Commit**

```bash
git add src/components/ src/App.jsx
git commit -m "feat: add Logo, BellowsMeter, Keyboard components and App wiring"
```

---

### Task 9: Styles

**Files:**
- Modify: `src/App.css`

- [ ] **Step 1: Write all styles**

Replace `src/App.css` with:

```css
/* ── Reset & base ──────────────────────────────────────────────────────── */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

body {
  background: #0d0d0d;
  color: #c8a96e;
  font-family: Georgia, 'Times New Roman', serif;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* ── App shell ─────────────────────────────────────────────────────────── */
.app {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  padding: 32px 20px;
  width: 100%;
}

/* ── Logo ──────────────────────────────────────────────────────────────── */
.logo-header { text-align: center; }

.logo-text {
  font-size: 32px;
  letter-spacing: 3px;
  color: #c8a96e;
  font-weight: normal;
}

.logo-dot {
  color: #e8c97e;
  font-style: italic;
}

.logo-tagline {
  font-size: 10px;
  color: #555;
  letter-spacing: 4px;
  text-transform: uppercase;
  font-family: monospace;
  margin-top: 6px;
}

/* ── Bellows Meter ─────────────────────────────────────────────────────── */
.bellows-meter {
  display: flex;
  align-items: center;
  gap: 12px;
  background: #111;
  border: 1px solid #222;
  border-radius: 10px;
  padding: 12px 20px;
  width: 100%;
  max-width: 620px;
  flex-wrap: wrap;
}

.bellows-label {
  font-size: 10px;
  color: #555;
  letter-spacing: 2px;
  text-transform: uppercase;
  font-family: monospace;
  white-space: nowrap;
}

.bellows-track {
  flex: 1;
  height: 8px;
  background: #1a1a1a;
  border-radius: 4px;
  overflow: hidden;
  min-width: 60px;
}

.bellows-fill {
  height: 100%;
  background: linear-gradient(90deg, #c8a96e44, #c8a96e, #e8d89e);
  border-radius: 4px;
  transition: width 0.05s linear;
}

.bellows-degrees {
  font-size: 11px;
  color: #c8a96e;
  font-family: monospace;
  white-space: nowrap;
  min-width: 32px;
  text-align: right;
}

.bellows-status {
  font-size: 10px;
  font-family: monospace;
  letter-spacing: 1px;
  padding: 3px 9px;
  border-radius: 4px;
  white-space: nowrap;
}

.status-pumping  { background: #c8a96e22; color: #c8a96e;  border: 1px solid #c8a96e44; }
.status-tilde    { background: #c8a96e22; color: #c8a96e;  border: 1px solid #c8a96e44; }
.status-closed   { background: #ff444422; color: #ff7755;  border: 1px solid #ff444444; }
.status-still    { background: #22222200; color: #555;     border: 1px solid #333; }
.status-unavailable { background: transparent; color: #444; border: 1px solid #2a2a2a; }

.tilt-permission-btn {
  font-size: 11px;
  font-family: monospace;
  padding: 4px 12px;
  background: #c8a96e22;
  color: #c8a96e;
  border: 1px solid #c8a96e66;
  border-radius: 5px;
  cursor: pointer;
  white-space: nowrap;
}
.tilt-permission-btn:hover { background: #c8a96e33; }

.tilde-hint {
  font-size: 10px;
  color: #444;
  font-family: monospace;
  white-space: nowrap;
}

.tilde-key {
  display: inline-block;
  background: #1a1a1a;
  border: 1px solid #c8a96e44;
  border-radius: 3px;
  padding: 0 5px;
  font-size: 11px;
  color: #c8a96e;
  font-family: monospace;
}

/* ── Keyboard outer ────────────────────────────────────────────────────── */
.keyboard-outer {
  background: #0a0a0a;
  border: 1px solid #1e1e1e;
  border-radius: 14px;
  padding: 20px 20px 16px;
}

/* Keyboard container — fixed 528px wide (7 white keys × 76px − 4px) */
.keyboard {
  position: relative;
  width: 528px;
  height: 148px;
}

/* ── White keys ────────────────────────────────────────────────────────── */
.wk {
  position: absolute;
  bottom: 0;
  width: 72px;
  height: 148px;
  background: linear-gradient(180deg, #1c1c1c 0%, #141414 100%);
  border: 1px solid #c8a96e33;
  border-radius: 4px 4px 10px 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  padding-bottom: 10px;
  cursor: pointer;
  user-select: none;
  transition: background 0.06s, box-shadow 0.06s;
}

.wk.active {
  background: linear-gradient(180deg, #c8a96e 0%, #9a7a40 100%);
  box-shadow: 0 0 22px #c8a96e55, inset 0 2px 4px rgba(255,255,255,0.08);
  border-color: #e8d89e;
}

.wk .key-kb { font-size: 15px; font-weight: bold; color: #c8a96e; font-family: monospace; }
.wk .key-en { font-size: 9px;  color: #444;       font-family: monospace; margin-top: 2px; }
.wk .key-in { font-size: 10px; color: #c8a96e66; }

.wk.active .key-kb { color: #0d0d0d; }
.wk.active .key-en { color: rgba(13,13,13,0.6); }
.wk.active .key-in { color: #0d0d0d; font-weight: bold; }

/* ── Black keys ────────────────────────────────────────────────────────── */
.bk {
  position: absolute;
  top: 0;
  width: 46px;
  height: 96px;
  background: linear-gradient(180deg, #0c0c0c 0%, #050505 100%);
  border: 1px solid #c8a96e22;
  border-radius: 3px 3px 7px 7px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  padding-bottom: 7px;
  z-index: 2;
  box-shadow: 2px 5px 12px rgba(0,0,0,0.8);
  cursor: pointer;
  user-select: none;
  transition: background 0.06s, box-shadow 0.06s;
}

.bk.active {
  background: linear-gradient(180deg, #c8a96e 0%, #9a7a40 100%);
  box-shadow: 0 0 18px #c8a96e77;
  border-color: #e8d89e;
}

.bk .key-kb { font-size: 12px; font-weight: bold; color: #c8a96e77; font-family: monospace; }
.bk .key-in { font-size: 9px;  color: #c8a96e44; }

.bk.active .key-kb { color: #0d0d0d; }
.bk.active .key-in { color: rgba(13,13,13,0.7); }
```

- [ ] **Step 2: Verify full visual**

```bash
npm run dev
```

Check in browser:
- Dark background, gold Aura.monium logo visible
- Bellows meter bar present
- 7 white keys and 5 black keys rendered, correctly positioned (C# between C and D, etc.)
- Hold `~` key → bellows fills, status shows "~ held"
- Press `Z` key while holding `~` → C white key glows amber, tone plays
- Release `Z` → key goes dark, tone stops with short release
- Press `A` → C# black key glows
- `D` and `J` keys → nothing happens (dead gaps)

- [ ] **Step 3: Commit**

```bash
git add src/App.css
git commit -m "feat: add Brass & Ebony styles — keyboard, bellows meter, logo"
```

---

### Task 10: Build check + .gitignore cleanup

**Files:**
- Modify: `.gitignore`

- [ ] **Step 1: Verify production build**

```bash
npm run build
```

Expected: `dist/` folder created, no errors.

- [ ] **Step 2: Add standard ignores**

Append to `.gitignore`:
```
node_modules/
dist/
.DS_Store
```

- [ ] **Step 3: Final commit**

```bash
git add .gitignore
git commit -m "chore: finalize .gitignore, confirm build passes"
```

---

## Done

The app is complete when:
- `npm run dev` shows the full UI with no console errors
- `~` key pumps the bellows and drives note volume
- All 14 playable keys (7 white + 5 black + K/L offscreen) produce correct pitched tones
- `D` and `J` keys are silent
- `npm run build` exits with code 0
