import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReportCapture } from '../../hooks/useReportCapture';
import { useReports } from '../../hooks/useReports';
import { classificationLabel } from '../../lib/roadclass';
import { severityLabel, shortAddress } from '../../lib/format';
import type { DesignProps } from '../registry';
import { SeverityPicker } from '../../components/SeverityPicker';
import { SwitchDesignFab } from '../SwitchDesignFab';
import './quickfire.css';

export function QuickfireApp({ uid }: DesignProps) {
  const { reports } = useReports(uid);
  const capture = useReportCapture(uid);
  const sheetOpen =
    capture.phase.kind !== 'idle' && capture.phase.kind !== 'done';

  return (
    <div className="qf-root">
      <SwitchDesignFab />

      <header className="qf-header">
        <div className="qf-brand">Holepunch</div>
        <div className="qf-tag">Quickfire</div>
      </header>

      <main className="qf-main">
        <button className="qf-cta" type="button" onClick={capture.start}>
          <span className="qf-cta-glyph" aria-hidden>
            +
          </span>
          <span>Report a pothole</span>
        </button>

        <div className="qf-list-head">
          <span>Recent</span>
          <span className="qf-count">{reports.length}</span>
        </div>

        {reports.length === 0 ? (
          <p className="qf-empty">Nothing reported yet — tap the button.</p>
        ) : (
          <ul className="qf-list">
            {reports.map((r) => (
              <li key={r.id}>
                <Link to={`/reports/${r.id}`} className="qf-row">
                  <div className="qf-row-l">
                    <div className={`qf-dot sev-${r.severity}`} />
                  </div>
                  <div className="qf-row-m">
                    <div className="qf-row-title">{shortAddress(r)}</div>
                    <div className="qf-row-sub">
                      {severityLabel(r.severity)}
                      {r.roadClass && ` · ${classificationLabel(r.roadClass.classification)}`}
                      {r.status === 'submitted' && ' · sent'}
                    </div>
                  </div>
                  <div className="qf-row-time">
                    {r.createdAt?.toDate().toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    }) ?? '…'}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>

      {sheetOpen && (
        <CaptureSheet capture={capture} />
      )}

      {capture.phase.kind === 'done' && (
        <div className="qf-toast">Reported ✓</div>
      )}
    </div>
  );
}

function CaptureSheet({ capture }: { capture: ReturnType<typeof useReportCapture> }) {
  const [severity, setSeverity] = useState<'small' | 'medium' | 'large'>('medium');
  const [note, setNote] = useState('');
  const phase = capture.phase;

  // Reset draft when sheet closes externally.
  useEffect(() => {
    if (phase.kind === 'idle' || phase.kind === 'done') {
      setSeverity('medium');
      setNote('');
    }
  }, [phase.kind]);

  return (
    <div className="qf-sheet-backdrop" onClick={() => capture.reset()}>
      <div className="qf-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="qf-sheet-handle" />

        {phase.kind === 'locating' && (
          <p className="qf-sheet-status">Getting your location…</p>
        )}
        {phase.kind === 'enriching' && (
          <p className="qf-sheet-status">Looking up the street…</p>
        )}
        {phase.kind === 'saving' && (
          <p className="qf-sheet-status">Saving…</p>
        )}
        {phase.kind === 'error' && (
          <>
            <p className="qf-sheet-status error">{phase.message}</p>
            <button type="button" className="qf-secondary" onClick={capture.reset}>
              Close
            </button>
          </>
        )}

        {phase.kind === 'confirming' && (
          <>
            <h2 className="qf-sheet-title">{phase.address.street ?? 'Pothole'}</h2>
            <p className="qf-sheet-sub">{phase.address.displayName}</p>
            {phase.roadClass && (
              <p className="qf-sheet-meta">
                {classificationLabel(phase.roadClass.classification)}
                {phase.roadClass.ref ? ` · ${phase.roadClass.ref}` : ''}
              </p>
            )}

            <div className="qf-section">
              <SeverityPicker value={severity} onChange={setSeverity} />
            </div>

            <textarea
              className="qf-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional note"
              rows={2}
            />

            <div className="qf-sheet-actions">
              <button type="button" className="qf-secondary" onClick={capture.reset}>
                Cancel
              </button>
              <button
                type="button"
                className="qf-primary"
                onClick={() => capture.save({ severity, note })}
              >
                Save
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
