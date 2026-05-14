import type { Severity } from '../types';

const OPTIONS: Array<{ value: Severity; label: string; hint: string }> = [
  { value: 'small', label: 'Small', hint: 'Cosmetic / shallow' },
  { value: 'medium', label: 'Medium', hint: 'Noticeable jolt' },
  { value: 'large', label: 'Large', hint: 'Hazardous / damages tires' },
];

export function SeverityPicker({
  value,
  onChange,
}: {
  value: Severity;
  onChange: (s: Severity) => void;
}) {
  return (
    <div className="severity">
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          className={`severity-btn ${value === o.value ? 'is-active' : ''}`}
          onClick={() => onChange(o.value)}
          aria-pressed={value === o.value}
        >
          <span className="severity-label">{o.label}</span>
          <span className="severity-hint">{o.hint}</span>
        </button>
      ))}
    </div>
  );
}
