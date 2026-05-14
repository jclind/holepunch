import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReportCapture } from '../../hooks/useReportCapture';
import { useReports } from '../../hooks/useReports';
import { classificationLabel } from '../../lib/roadclass';
import { severityLabel, shortAddress } from '../../lib/format';
import type { DesignProps } from '../registry';
import { SwitchDesignFab } from '../SwitchDesignFab';
import './drivemode.css';

const EXPRESS_DELAY_MS = 3000;

export function DrivemodeApp({ uid }: DesignProps) {
  const { reports } = useReports(uid);
  const capture = useReportCapture(uid);
  const [express, setExpress] = useState(true);
  const expressTimerRef = useRef<number | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);

  // Express mode: when capture lands on `confirming`, auto-save after a 3s cancel window.
  useEffect(() => {
    if (!express) return;
    if (capture.phase.kind !== 'confirming') {
      if (expressTimerRef.current) {
        clearInterval(expressTimerRef.current);
        expressTimerRef.current = null;
      }
      setCountdown(null);
      return;
    }
    let remaining = EXPRESS_DELAY_MS;
    setCountdown(Math.ceil(remaining / 1000));
    expressTimerRef.current = window.setInterval(() => {
      remaining -= 100;
      if (remaining <= 0) {
        if (expressTimerRef.current) {
          clearInterval(expressTimerRef.current);
          expressTimerRef.current = null;
        }
        setCountdown(null);
        capture.save({ severity: 'medium' });
      } else {
        setCountdown(Math.ceil(remaining / 1000));
      }
    }, 100);
    return () => {
      if (expressTimerRef.current) clearInterval(expressTimerRef.current);
    };
  }, [express, capture.phase.kind, capture]);

  function abortExpress() {
    if (expressTimerRef.current) {
      clearInterval(expressTimerRef.current);
      expressTimerRef.current = null;
    }
    setCountdown(null);
    capture.reset();
  }

  return (
    <div className="dm-root">
      <SwitchDesignFab />

      <main className="dm-main">
        <div className="dm-list-head">
          <span className="dm-title">Holepunch · Drivemode</span>
          <label className="dm-toggle">
            <input
              type="checkbox"
              checked={express}
              onChange={(e) => setExpress(e.target.checked)}
            />
            <span>Express</span>
          </label>
        </div>

        {reports.length === 0 ? (
          <p className="dm-empty">
            No reports yet. The big button at the bottom is all you need.
          </p>
        ) : (
          <ul className="dm-list">
            {reports.slice(0, 12).map((r) => (
              <li key={r.id}>
                <Link to={`/reports/${r.id}`} className="dm-row">
                  <span className={`dm-bar sev-${r.severity}`} />
                  <span className="dm-row-text">
                    <span className="dm-row-title">{shortAddress(r)}</span>
                    <span className="dm-row-sub">
                      {severityLabel(r.severity)}
                      {r.roadClass && ` · ${classificationLabel(r.roadClass.classification)}`}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>

      <div className="dm-cta-zone">
        {capture.phase.kind === 'idle' && (
          <button
            type="button"
            className="dm-cta"
            onClick={capture.start}
          >
            <span className="dm-cta-label">Tap to report</span>
            <span className="dm-cta-sub">
              {express ? `auto-saves in ${EXPRESS_DELAY_MS / 1000}s · cancellable` : 'opens confirm sheet'}
            </span>
          </button>
        )}

        {capture.phase.kind === 'locating' && (
          <div className="dm-cta is-busy">
            <span className="dm-cta-label">Locating…</span>
            <span className="dm-cta-sub">getting GPS fix</span>
          </div>
        )}
        {capture.phase.kind === 'enriching' && (
          <div className="dm-cta is-busy">
            <span className="dm-cta-label">Reading street…</span>
            <span className="dm-cta-sub">looking up the road</span>
          </div>
        )}

        {capture.phase.kind === 'confirming' && (
          <button
            type="button"
            className="dm-cta is-confirm"
            onClick={express ? abortExpress : () => capture.save({ severity: 'medium' })}
          >
            <span className="dm-cta-label">
              {express
                ? `Cancel (auto-save in ${countdown ?? 3}s)`
                : 'Tap to save'}
            </span>
            <span className="dm-cta-sub">
              {capture.phase.address.street ?? 'pothole'}
              {capture.phase.roadClass &&
                ` · ${classificationLabel(capture.phase.roadClass.classification)}`}
            </span>
          </button>
        )}

        {capture.phase.kind === 'saving' && (
          <div className="dm-cta is-busy">
            <span className="dm-cta-label">Saving…</span>
          </div>
        )}

        {capture.phase.kind === 'done' && (
          <div className="dm-cta is-done">
            <span className="dm-cta-label">Reported ✓</span>
          </div>
        )}

        {capture.phase.kind === 'error' && (
          <button type="button" className="dm-cta is-error" onClick={capture.reset}>
            <span className="dm-cta-label">Couldn't report</span>
            <span className="dm-cta-sub">{capture.phase.message}</span>
          </button>
        )}
      </div>
    </div>
  );
}
