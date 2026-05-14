import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReportCapture } from '../../hooks/useReportCapture';
import { useReports } from '../../hooks/useReports';
import { classificationLabel } from '../../lib/roadclass';
import { severityLabel, shortAddress } from '../../lib/format';
import { SeverityPicker } from '../../components/SeverityPicker';
import type { DesignProps } from '../registry';
import { SwitchDesignFab } from '../SwitchDesignFab';
import './outdoor.css';

export function OutdoorApp({ uid }: DesignProps) {
  const { reports } = useReports(uid);
  const capture = useReportCapture(uid);
  const sheetOpen = capture.phase.kind !== 'idle' && capture.phase.kind !== 'done';

  return (
    <div className="od-root">
      <SwitchDesignFab />
      <header className="od-header">
        <h1>Holepunch</h1>
        <span className="od-tag">High-contrast mode</span>
      </header>

      <main className="od-main">
        <button type="button" className="od-cta" onClick={capture.start}>
          REPORT POTHOLE
        </button>

        <h2 className="od-section">Your reports</h2>

        {reports.length === 0 ? (
          <p className="od-empty">No reports yet.</p>
        ) : (
          <ul className="od-list">
            {reports.map((r) => (
              <li key={r.id}>
                <Link to={`/reports/${r.id}`} className="od-row">
                  <div className="od-row-main">
                    <strong>{shortAddress(r)}</strong>
                    <span className={`od-pill sev-${r.severity}`}>
                      {severityLabel(r.severity)}
                    </span>
                  </div>
                  <div className="od-row-sub">
                    {r.roadClass
                      ? classificationLabel(r.roadClass.classification)
                      : '—'}
                    {' · '}
                    {r.createdAt?.toDate().toLocaleDateString()}
                    {r.status === 'submitted' && ' · SENT'}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>

      {sheetOpen && <CaptureSheet capture={capture} />}
      {capture.phase.kind === 'done' && <div className="od-toast">Reported ✓</div>}
    </div>
  );
}

function CaptureSheet({ capture }: { capture: ReturnType<typeof useReportCapture> }) {
  const [severity, setSeverity] = useState<'small' | 'medium' | 'large'>('medium');
  const [note, setNote] = useState('');
  const phase = capture.phase;

  useEffect(() => {
    if (phase.kind === 'idle' || phase.kind === 'done') {
      setSeverity('medium');
      setNote('');
    }
  }, [phase.kind]);

  return (
    <div className="od-sheet-backdrop" onClick={capture.reset}>
      <div className="od-sheet" onClick={(e) => e.stopPropagation()}>
        {phase.kind === 'locating' && <p className="od-sheet-status">Getting location…</p>}
        {phase.kind === 'enriching' && <p className="od-sheet-status">Reading street…</p>}
        {phase.kind === 'saving' && <p className="od-sheet-status">Saving…</p>}
        {phase.kind === 'error' && (
          <>
            <p className="od-sheet-status error">{phase.message}</p>
            <button type="button" className="od-secondary" onClick={capture.reset}>
              CLOSE
            </button>
          </>
        )}
        {phase.kind === 'confirming' && (
          <>
            <h2 className="od-sheet-title">{phase.address.street ?? 'Pothole'}</h2>
            <p className="od-sheet-sub">{phase.address.displayName}</p>
            {phase.roadClass && (
              <p className="od-sheet-meta">
                {classificationLabel(phase.roadClass.classification)}
                {phase.roadClass.ref ? ` · ${phase.roadClass.ref}` : ''}
              </p>
            )}
            <div className="od-section-label">SEVERITY</div>
            <SeverityPicker value={severity} onChange={setSeverity} />
            <div className="od-section-label">NOTE</div>
            <textarea
              className="od-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional"
              rows={2}
            />
            <div className="od-sheet-actions">
              <button type="button" className="od-secondary" onClick={capture.reset}>
                CANCEL
              </button>
              <button
                type="button"
                className="od-primary"
                onClick={() => capture.save({ severity, note })}
              >
                SAVE
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
