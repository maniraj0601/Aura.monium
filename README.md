# Aura.monium

A browser-based harmonium instrument. Tilt your device to breathe air into the bellows, then press keys to play notes.

## Playing

### Keys

| Row | Keys | Notes |
|-----|------|-------|
| 3rd row | `Z X C V B N M` | White keys — C4 D4 E4 F4 G4 A4 B4 (Sa Ri₂ Ga₃ Ma₁ Pa Da₂ Ni₃) |
| 2nd row | `A S F G H` | Black keys — C#4 D#4 F#4 G#4 A#4 (Ri₁ Ga₂ Ma₂ Da₁ Ni₂) |

(`D` and `J` are silent gaps — no sharp between E–F and B–C on a real harmonium.)

### Bellows

The instrument only produces sound when air is flowing through the bellows:

- **Mobile / laptop with sensor** — tilt the device. Active movement pumps air; holding still lets it decay. Tilt below 20° closes the lid (silence).
- **Desktop fallback** — hold the `` ` `` / `~` key to pump. The bar builds up slowly (parabolic curve) and decays gradually on release.

### Song Guides

Three built-in songs are shown on the right panel. Select a song to reveal its key sequence, then hold `~` and follow along.

| Song | Difficulty |
|------|------------|
| Twinkle Twinkle Little Star | Beginner |
| Mary Had a Little Lamb | Beginner |
| Jingle Bells (chorus) | Easy |

## Layout

```
[ Bellows EQ ]  [ Keyboard — centered ]  [ Song Guides ]
```

- **Left** — vertical bellows meter showing air pressure as a rising bar
- **Center** — harmonium keyboard with Western (C4, D#4) and Indian Sargam (Sa, Ri₁) labels
- **Right** — tabbed song guides with key sequences to follow

## Tech Stack

- **React 19** + **Vite 8**
- **Web Audio API** — sawtooth oscillator → lowpass filter (900 Hz, Q=2) → gain node
- **DeviceOrientationEvent** — `beta` axis tilt velocity drives bellows gain
- Plain CSS, no framework

## Development

```bash
npm install
npm run dev       # dev server at localhost:5177
npm run build     # production build → dist/
npm run lint      # ESLint
npm run preview   # preview production build
```

## Notes

- AudioContext is created on first keypress (browser autoplay policy)
- iOS 13+ requires a permission tap to access DeviceOrientationEvent — the bellows panel shows an "Enable Tilt" button
- Desktop browsers with no motion sensor auto-detect after 3 seconds and show the `~` key hint
