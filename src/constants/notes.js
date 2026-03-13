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
