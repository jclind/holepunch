import { useState } from 'react';
import { createReport } from '../hooks/useReports';
import { fallbackAddress, getCurrentLocation, reverseGeocode } from '../lib/geo';
import { classificationLabel, classifyRoad } from '../lib/roadclass';
import type { ReportAddress, ReportCoords, RoadClass, Severity } from '../types';
import { LocationHelp } from './LocationHelp';
import { SeverityPicker } from './SeverityPicker';

const LOCATION_ERROR_CODES = new Set([1, 2, 3]);

function roadClassHint(rc: RoadClass | null): string | null {
  if (!rc) return null;
  const label = classificationLabel(rc.classification);
  return rc.ref ? `${label} · ${rc.ref}` : label;
}

type Phase =
  | { kind: 'idle' }
  | { kind: 'locating' }
  | { kind: 'geocoding'; coords: ReportCoords }
  | {
      kind: 'confirming';
      coords: ReportCoords;
      address: ReportAddress;
      roadClass: RoadClass | null;
    }
  | { kind: 'saving' }
  | { kind: 'done' }
  | { kind: 'error'; message: string; isLocation: boolean };

export function ReportButton({ uid }: { uid: string }) {
  const [phase, setPhase] = useState<Phase>({ kind: 'idle' });
  const [severity, setSeverity] = useState<Severity>('medium');
  const [note, setNote] = useState('');
  const [helpOpen, setHelpOpen] = useState(false);

  async function start() {
    setPhase({ kind: 'locating' });
    try {
      const coords = await getCurrentLocation();
      setPhase({ kind: 'geocoding', coords });
      const [addressResult, roadResult] = await Promise.allSettled([
        reverseGeocode(coords.lat, coords.lng),
        classifyRoad(coords.lat, coords.lng),
      ]);
      const address: ReportAddress =
        addressResult.status === 'fulfilled'
          ? addressResult.value
          : fallbackAddress(coords.lat, coords.lng);
      const roadClass: RoadClass | null =
        roadResult.status === 'fulfilled' ? roadResult.value : null;
      setPhase({ kind: 'confirming', coords, address, roadClass });
    } catch (e) {
      const code = (e as { code?: number }).code;
      setPhase({
        kind: 'error',
        message: e instanceof Error ? e.message : 'Could not get your location.',
        isLocation: code !== undefined && LOCATION_ERROR_CODES.has(code),
      });
    }
  }

  async function save() {
    if (phase.kind !== 'confirming') return;
    setPhase({ kind: 'saving' });
    try {
      await createReport(uid, {
        coords: phase.coords,
        address: phase.address,
        roadClass: phase.roadClass ?? undefined,
        severity,
        note: note.trim() || undefined,
        status: 'open',
      });
      setPhase({ kind: 'done' });
      setNote('');
      setSeverity('medium');
      setTimeout(() => setPhase({ kind: 'idle' }), 1600);
    } catch (e) {
      setPhase({
        kind: 'error',
        message: e instanceof Error ? e.message : 'Could not save report.',
        isLocation: false,
      });
    }
  }

  function cancel() {
    setPhase({ kind: 'idle' });
    setNote('');
    setSeverity('medium');
  }

  if (phase.kind === 'idle' || phase.kind === 'error') {
    return (
      <div className="report-cta">
        <button className="big-button" type="button" onClick={start}>
          Report Pothole
        </button>
        {phase.kind === 'error' && (
          <div className="error-block">
            <p className="error">{phase.message}</p>
            {phase.isLocation && (
              <button
                type="button"
                className="link help-link"
                onClick={() => setHelpOpen(true)}
              >
                How do I enable location?
              </button>
            )}
          </div>
        )}
        <LocationHelp open={helpOpen} onClose={() => setHelpOpen(false)} />
      </div>
    );
  }

  if (phase.kind === 'locating' || phase.kind === 'geocoding') {
    return (
      <div className="report-cta">
        <button className="big-button is-busy" type="button" disabled>
          {phase.kind === 'locating' ? 'Getting location…' : 'Looking up street…'}
        </button>
      </div>
    );
  }

  if (phase.kind === 'saving') {
    return (
      <div className="report-cta">
        <button className="big-button is-busy" type="button" disabled>
          Saving…
        </button>
      </div>
    );
  }

  if (phase.kind === 'done') {
    return (
      <div className="report-cta">
        <button className="big-button is-success" type="button" disabled>
          Reported ✓
        </button>
      </div>
    );
  }

  // confirming
  const roadHint = roadClassHint(phase.roadClass);
  return (
    <div className="confirm-panel">
      <h2>Confirm report</h2>
      <p className="address">{phase.address.displayName}</p>
      <p className="coords">
        {phase.coords.lat.toFixed(6)}, {phase.coords.lng.toFixed(6)}{' '}
        <span className="muted">±{Math.round(phase.coords.accuracy)} m</span>
      </p>
      {roadHint && <p className="muted small">{roadHint}</p>}

      <label className="field-label">Severity</label>
      <SeverityPicker value={severity} onChange={setSeverity} />

      <label className="field-label" htmlFor="note">
        Note (optional)
      </label>
      <textarea
        id="note"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="e.g. right lane, near the bus stop"
        rows={3}
      />

      <div className="confirm-actions">
        <button type="button" className="secondary" onClick={cancel}>
          Cancel
        </button>
        <button type="button" className="primary" onClick={save}>
          Save report
        </button>
      </div>
    </div>
  );
}
