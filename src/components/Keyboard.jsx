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
