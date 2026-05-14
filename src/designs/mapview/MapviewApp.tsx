import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useReportCapture } from '../../hooks/useReportCapture';
import { useReports } from '../../hooks/useReports';
import { classificationLabel } from '../../lib/roadclass';
import { severityLabel, shortAddress } from '../../lib/format';
import { SeverityPicker } from '../../components/SeverityPicker';
import type { Report } from '../../types';
import type { DesignProps } from '../registry';
import { SwitchDesignFab } from '../SwitchDesignFab';
import './mapview.css';

type Filter = 'all' | 'open' | 'submitted';

const SEVERITY_COLORS: Record<string, string> = {
  small: '#38bdf8',
  medium: '#fbbf24',
  large: '#ef4444',
};

export function MapviewApp({ uid }: DesignProps) {
  const { reports } = useReports(uid);
  const capture = useReportCapture(uid);
  const [filter, setFilter] = useState<Filter>('all');

  const visible = useMemo(
    () => reports.filter((r) => filter === 'all' || r.status === filter),
    [reports, filter],
  );

  const center = useMemo<[number, number]>(() => {
    if (reports[0]) return [reports[0].coords.lat, reports[0].coords.lng];
    return [40.4406, -79.9959]; // Pittsburgh fallback
  }, [reports]);

  const sheetOpen =
    capture.phase.kind !== 'idle' && capture.phase.kind !== 'done';

  return (
    <div className="mv-root">
      <SwitchDesignFab />

      <div className="mv-chips">
        {(['all', 'open', 'submitted'] as Filter[]).map((k) => (
          <button
            key={k}
            type="button"
            className={`mv-chip ${filter === k ? 'is-active' : ''}`}
            onClick={() => setFilter(k)}
          >
            {k === 'all' ? 'All' : k === 'open' ? 'Open' : 'Submitted'}
            <span className="mv-chip-count">
              {k === 'all' ? reports.length : reports.filter((r) => r.status === k).length}
            </span>
          </button>
        ))}
      </div>

      <MapContainer
        center={center}
        zoom={14}
        scrollWheelZoom
        className="mv-map"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitToReports reports={visible} />
        {visible.map((r) => (
          <CircleMarker
            key={r.id}
            center={[r.coords.lat, r.coords.lng]}
            radius={9}
            pathOptions={{
              color: SEVERITY_COLORS[r.severity] ?? '#94a3b8',
              weight: 2,
              fillColor: SEVERITY_COLORS[r.severity] ?? '#94a3b8',
              fillOpacity: r.status === 'submitted' ? 0.3 : 0.85,
            }}
          >
            <Popup>
              <ReportPopup report={r} />
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>

      <button
        type="button"
        className="mv-fab"
        onClick={capture.start}
        aria-label="Report a pothole"
      >
        +
      </button>

      <div className="mv-legend">
        <span className="mv-legend-dot" style={{ background: SEVERITY_COLORS.small }} />
        Small
        <span className="mv-legend-dot" style={{ background: SEVERITY_COLORS.medium }} />
        Medium
        <span className="mv-legend-dot" style={{ background: SEVERITY_COLORS.large }} />
        Large
      </div>

      {sheetOpen && <CaptureSheet capture={capture} />}
      {capture.phase.kind === 'done' && <div className="mv-toast">Reported ✓</div>}
    </div>
  );
}

function FitToReports({ reports }: { reports: Report[] }) {
  const map = useMap();
  useEffect(() => {
    if (reports.length === 0) return;
    if (reports.length === 1) {
      map.setView([reports[0].coords.lat, reports[0].coords.lng], 15);
      return;
    }
    const bounds = reports.map((r) => [r.coords.lat, r.coords.lng]) as [number, number][];
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 16 });
  }, [reports, map]);
  return null;
}

function ReportPopup({ report }: { report: Report }) {
  return (
    <div className="mv-popup">
      <strong>{shortAddress(report)}</strong>
      <div className="mv-popup-sub">
        {severityLabel(report.severity)}
        {report.roadClass && ` · ${classificationLabel(report.roadClass.classification)}`}
        {report.status === 'submitted' && ' · sent'}
      </div>
      <Link to={`/reports/${report.id}`} className="mv-popup-link">
        Open →
      </Link>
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
    <div className="mv-sheet-backdrop" onClick={() => capture.reset()}>
      <div className="mv-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="mv-sheet-handle" />
        {phase.kind === 'locating' && <p className="mv-sheet-status">Getting location…</p>}
        {phase.kind === 'enriching' && <p className="mv-sheet-status">Reading street data…</p>}
        {phase.kind === 'saving' && <p className="mv-sheet-status">Saving…</p>}
        {phase.kind === 'error' && (
          <>
            <p className="mv-sheet-status error">{phase.message}</p>
            <button type="button" className="mv-secondary" onClick={capture.reset}>
              Close
            </button>
          </>
        )}
        {phase.kind === 'confirming' && (
          <>
            <h2 className="mv-sheet-title">{phase.address.street ?? 'Pothole'}</h2>
            <p className="mv-sheet-sub">{phase.address.displayName}</p>
            {phase.roadClass && (
              <p className="mv-sheet-meta">
                {classificationLabel(phase.roadClass.classification)}
                {phase.roadClass.ref ? ` · ${phase.roadClass.ref}` : ''}
              </p>
            )}
            <SeverityPicker value={severity} onChange={setSeverity} />
            <textarea
              className="mv-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional note"
              rows={2}
            />
            <div className="mv-sheet-actions">
              <button type="button" className="mv-secondary" onClick={capture.reset}>
                Cancel
              </button>
              <button
                type="button"
                className="mv-primary"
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
