// Props:
//   gain            {number}   0–1, current bellows pressure
//   degrees         {number|null}  current tilt in degrees, null if unavailable
//   status          {string}   'unavailable'|'needs-permission'|'closed'|'pumping'|'still'|'tilde'
//   onRequestPermission {function} called when iOS permission button clicked

const STATUS_LABEL = {
  unavailable:        'no sensor',
  'needs-permission': 'tap ↓',
  closed:             'closed',
  pumping:            '● active',
  still:              'still',
  tilde:              '~ held',
};

export default function BellowsMeter({ gain, degrees, status, onRequestPermission }) {
  const fillPct = Math.round(gain * 100);

  return (
    <div className="bellows-meter">

      {/* ── top: label + status ── */}
      <div className="bellows-top">
        <span className="bellows-label">Bellows</span>
        {status === 'needs-permission' ? (
          <button className="tilt-permission-btn" onClick={onRequestPermission}>
            Enable Tilt
          </button>
        ) : (
          <span className={`bellows-status status-${status}`}>
            {STATUS_LABEL[status] ?? status}
          </span>
        )}
      </div>

      {/* ── vertical fill bar ── */}
      <div className="bellows-track">
        <div className="bellows-fill" style={{ height: `${fillPct}%` }} />
      </div>

      {/* ── bottom: degrees + hint ── */}
      <div className="bellows-bottom">
        <span className="bellows-degrees">
          {degrees !== null ? `${degrees}°` : '—'}
        </span>
        {/* always reserve space so track height stays stable */}
        <span
          className="tilde-hint"
          style={{ visibility: (status === 'unavailable' || status === 'still') ? 'visible' : 'hidden' }}
        >
          hold <kbd className="tilde-key">~</kbd>
        </span>
      </div>

    </div>
  );
}
