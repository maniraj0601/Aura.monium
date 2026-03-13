# Aura.monium — Design Spec
**Date:** 2026-03-14
**Status:** Approved

---

## Overview

Aura.monium is a browser-based harmonium instrument built with Vite + React + plain CSS. It plays notes via the Web Audio API when keyboard keys are pressed, and uses the laptop's accelerometer (DeviceOrientationEvent) to simulate the harmonium bellows — the physical tilt of the laptop controls whether air is "flowing", just as pumping the bellows drives sound through a real harmonium.

---

## Key Mapping

### Visual Layout
A piano-style keyboard renders in the browser with white keys on the bottom row and black keys overlaid on top, using absolute CSS positioning to match real harmonium/piano geometry (black keys centered on the boundary between adjacent white keys, with gaps at E–F and B–C where no sharp exists).

Each key displays:
- Keyboard letter (e.g. `Z`, `A`)
- Western note name (e.g. `C4`, `C#4`)
- Indian Sargam name (e.g. `Sa`, `Ri₁`)

### Row 3 → White Keys (natural notes)

| Key | Note | Freq (Hz) | Sargam |
|-----|------|-----------|--------|
| Z   | C4   | 261.63    | Sa     |
| X   | D4   | 293.66    | Ri₂    |
| C   | E4   | 329.63    | Ga₃    |
| V   | F4   | 349.23    | Ma₁    |
| B   | G4   | 392.00    | Pa     |
| N   | A4   | 440.00    | Da₂    |
| M   | B4   | 493.88    | Ni₃    |

### Row 2 → Black Keys (sharps / komal-tivra notes)

| Key | Note  | Freq (Hz) | Sargam | Notes         |
|-----|-------|-----------|--------|---------------|
| A   | C#4   | 277.18    | Ri₁    | between Z–X   |
| S   | D#4   | 311.13    | Ga₂    | between X–C   |
| D   | —     | —         | —      | **dead gap** (E–F) |
| F   | F#4   | 369.99    | Ma₂    | between V–B   |
| G   | G#4   | 415.30    | Da₁    | between B–N   |
| H   | A#4   | 466.16    | Ni₂    | between N–M   |
| J   | —     | —         | —      | **dead gap** (B–C) |
| K   | C#5   | 554.37    | Ri₁    | extends octave (sound only, no visual key) |
| L   | D#5   | 622.25    | Ga₂    | extends octave (sound only, no visual key) |

---

## Tilt / Bellows Mechanic

The laptop tilt (DeviceOrientationEvent `beta` axis, front-to-back tilt) drives the bellows:

1. **Lid-closed gate** — if `abs(beta) < 20°`, the harmonium lid is "closed"; all notes are silent regardless of key presses.
2. **Motion = air** — while the lid is open, the *rate of change* of beta (tilt velocity) determines the bellows pressure. Active tilting pumps air → notes sound. Holding still → gain fades to zero over ~0.5s.
3. **Gain curve** — `gain = clamp(tiltVelocity / MAX_VELOCITY, 0, 1)` where `MAX_VELOCITY ≈ 5°/frame`. "Frame" means the delta between two consecutive `deviceorientation` events (typically ~16ms at 60Hz). Smoothed with exponential decay so it doesn't cut abruptly.

### Desktop Fallback (no accelerometer)
- **`~` (tilde) key** — hold down to simulate active bellows pumping. While held, gain ramps up to full (1.0). On release, gain decays.
- A small status indicator in the UI shows whether the app is using real tilt or the keyboard fallback.
- On iOS 13+, an **"Enable Tilt" button** is shown inside `BellowsMeter` before permission is granted. Once granted it disappears and the meter activates normally.

---

## Audio Engine

Uses Web Audio API directly (no library):

- **Oscillator type:** sawtooth (rich harmonics, reed-like)
- **Filter:** BiquadFilter lowpass at ~900 Hz, Q ≈ 2 (softens the harsh sawtooth into a harmonium timbre)
- **Envelope:** short attack (~50ms), no decay/sustain, short release (~150ms) on key-up
- **Gain structure:** `oscillator → lowpass filter → gainNode (tilt-controlled) → destination`
- **Polyphony:** multiple keys can be held simultaneously; each gets its own oscillator chain
- **AudioContext:** created on first user interaction (browser autoplay policy)

---

## UI Design

**Theme:** Brass & Ebony — near-black background (`#0d0d0d`), gold/amber accents (`#c8a96e`), active keys glow amber.

**Layout (top to bottom):**
1. **Logo** — `Aura.monium` in serif font, with tagline *"tilt to breathe · press to play"*
2. **Bellows meter** — horizontal bar showing current tilt pressure, live degree readout, pumping status badge, and `~` fallback hint
3. **Keyboard** — piano-style visual, 7 white + 5 black keys (one octave), absolute-positioned black keys

**Key states:**
- Default: dark with amber border
- Active (held): amber fill, glow, letter inverts to dark

---

## Component Structure

```
src/
├── App.jsx                  # root: wires keyboard events, tilt, audio
├── App.css                  # all styles (plain CSS, no framework)
├── components/
│   ├── Logo.jsx             # Aura.monium wordmark + tagline
│   ├── BellowsMeter.jsx     # tilt bar, degree, status, ~ hint
│   └── Keyboard.jsx         # piano layout, receives activeKeys set
├── hooks/
│   ├── useAudio.js          # Web Audio API engine (playNote, stopNote, setGain)
│   └── useTilt.js           # DeviceOrientationEvent + ~ key fallback → { gain, degrees, status }
└── constants/
    └── notes.js             # KEY_MAP array: { key, note, freq, sargam, isBlack, isDead, isVisible, visualLeft }
```

---

## Behaviour Notes

- Keys repeat-fire is suppressed (`keydown` only triggers once per press via a `Set` of active keys)
- On mobile/tablet with real DeviceOrientationEvent, iOS 13+ requires a user-gesture permission request — a "Enable Tilt" button appears before the keyboard if permission hasn't been granted
- `D` and `J` keys are fully ignored (no sound, no visual highlight)
- The app works without tilt (using `~`) so it's fully usable on desktop
- On `keydown` for any key while AudioContext is suspended (e.g. after tab backgrounding), call `audioCtx.resume()` before playing
- On `window blur` or `visibilitychange` to hidden, stop all active oscillators and clear the active-keys set to prevent stuck notes
