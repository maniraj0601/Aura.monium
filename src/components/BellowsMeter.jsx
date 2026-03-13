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
