import { useNavigate } from 'react-router-dom';
import { DESIGNS, rememberDesign } from './registry';
import './picker.css';

export function Picker() {
  const navigate = useNavigate();

  function pick(key: string) {
    rememberDesign(key);
    navigate(`/d/${key}`);
  }

  return (
    <div className="picker">
      <header className="picker-header">
        <h1>Holepunch — design directions</h1>
        <p>
          Five takes on the same app. Tap one to try it; your choice is remembered.
          The "✕" floating button on any design brings you back here.
        </p>
      </header>
      <div className="picker-grid">
        {DESIGNS.map((d) => (
          <button
            key={d.key}
            type="button"
            className="picker-card"
            onClick={() => pick(d.key)}
            style={{ borderColor: d.accent }}
          >
            <div className="picker-thumb" style={{ background: d.accent }}>
              <PreviewGlyph designKey={d.key} />
            </div>
            <div className="picker-meta">
              <h2>{d.name}</h2>
              <p className="tagline">{d.tagline}</p>
              <p className="helps">{d.helps}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function PreviewGlyph({ designKey }: { designKey: string }) {
  // Tiny abstract wireframes so each card has a glanceable visual identity.
  switch (designKey) {
    case 'quickfire':
      return (
        <svg viewBox="0 0 100 80" aria-hidden>
          <rect x="14" y="10" width="72" height="20" rx="6" fill="#fff" opacity="0.9" />
          <rect x="14" y="38" width="72" height="6" rx="3" fill="#fff" opacity="0.55" />
          <rect x="14" y="48" width="72" height="6" rx="3" fill="#fff" opacity="0.55" />
          <rect x="14" y="58" width="72" height="6" rx="3" fill="#fff" opacity="0.55" />
        </svg>
      );
    case 'mapview':
      return (
        <svg viewBox="0 0 100 80" aria-hidden>
          <path d="M5 60 L30 35 L55 50 L95 25 L95 80 L5 80 Z" fill="#fff" opacity="0.5" />
          <circle cx="32" cy="34" r="4" fill="#fff" />
          <circle cx="60" cy="46" r="4" fill="#fff" />
          <circle cx="80" cy="32" r="4" fill="#fff" />
          <circle cx="78" cy="62" r="6" fill="#fff" stroke="#000" strokeOpacity="0.15" />
        </svg>
      );
    case 'drivemode':
      return (
        <svg viewBox="0 0 100 80" aria-hidden>
          <rect x="10" y="10" width="80" height="36" rx="4" fill="#fff" opacity="0.35" />
          <rect x="10" y="52" width="80" height="20" rx="10" fill="#fff" opacity="0.95" />
        </svg>
      );
    case 'outdoor':
      return (
        <svg viewBox="0 0 100 80" aria-hidden>
          <rect x="0" y="0" width="100" height="80" fill="#fff" />
          <rect x="14" y="14" width="72" height="22" rx="4" fill="#1d4ed8" />
          <rect x="14" y="44" width="72" height="6" rx="2" fill="#1d4ed8" opacity="0.4" />
          <rect x="14" y="56" width="50" height="6" rx="2" fill="#1d4ed8" opacity="0.4" />
        </svg>
      );
    case 'civic':
      return (
        <svg viewBox="0 0 100 80" aria-hidden>
          <rect x="6" y="10" width="26" height="22" rx="3" fill="#fff" opacity="0.85" />
          <rect x="36" y="10" width="26" height="22" rx="3" fill="#fff" opacity="0.85" />
          <rect x="66" y="10" width="26" height="22" rx="3" fill="#fff" opacity="0.85" />
          <rect x="6" y="40" width="86" height="6" rx="3" fill="#fff" opacity="0.55" />
          <rect x="6" y="52" width="62" height="6" rx="3" fill="#fff" opacity="0.55" />
          <rect x="6" y="64" width="74" height="6" rx="3" fill="#fff" opacity="0.55" />
        </svg>
      );
    default:
      return null;
  }
}
