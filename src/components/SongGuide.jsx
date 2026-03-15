import { useState } from 'react';

const SONGS = [
  {
    title: 'Twinkle Twinkle',
    lines: [
      ['Z','Z','B','B','N','N','B'],
      ['V','V','C','C','X','X','Z'],
      ['B','B','V','V','C','C','X'],
      ['B','B','V','V','C','C','X'],
      ['Z','Z','B','B','N','N','B'],
      ['V','V','C','C','X','X','Z'],
    ],
  },
  {
    title: 'Mary Had a Little Lamb',
    lines: [
      ['C','X','Z','X','C','C','C'],
      ['X','X','X','·','C','B','B'],
      ['C','X','Z','X','C','C','C'],
      ['X','X','X','·','C','C','Z'],
    ],
  },
  {
    title: 'Jingle Bells',
    lines: [
      ['C','C','C','·','C','C','C'],
      ['C','B','Z','X','C'],
      ['V','V','V','V','V','C','C'],
      ['C','X','X','C','X','B'],
    ],
  },
];

export default function SongGuide() {
  const [selected, setSelected] = useState(0);
  const song = SONGS[selected];

  return (
    <section className="song-guide">
      <p className="song-guide-label">song guides</p>

      <div className="song-tabs">
        {SONGS.map((s, i) => (
          <button
            key={s.title}
            className={`song-tab${i === selected ? ' song-tab-active' : ''}`}
            onClick={() => setSelected(i)}
          >
            {s.title}
          </button>
        ))}
      </div>

      <div className="song-card">
        <p className="song-hint">hold <kbd className="tilde-key">~</kbd> while you play</p>
        <div className="song-lines">
          {song.lines.map((line, li) => (
            <div key={li} className="song-line">
              {line.map((k, ki) =>
                k === '·'
                  ? <span key={ki} className="song-pause">·</span>
                  : <span key={ki} className="song-key">{k}</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
