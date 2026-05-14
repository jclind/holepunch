import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReportCapture } from '../../hooks/useReportCapture';
import { useReports } from '../../hooks/useReports';
import { classificationLabel } from '../../lib/roadclass';
import { severityLabel, shortAddress } from '../../lib/format';
import { SeverityPicker } from '../../components/SeverityPicker';
import type { Report } from '../../types';
import type { DesignProps } from '../registry';
import { SwitchDesignFab } from '../SwitchDesignFab';
import './civic.css';

export function CivicApp({ uid }: DesignProps) {
  const { reports } = useReports(uid);
  const capture = useReportCapture(uid);
  const sheetOpen = capture.phase.kind !== 'idle' && capture.phase.kind !== 'done';
  const stats = useMemo(() => computeStats(reports), [reports]);

  return (
    <div className="cv-root">
      <SwitchDesignFab />

      <header className="cv-hero">
        <div className="cv-eyebrow">Holepunch · Your civic impact</div>
        <h1>{greeting()}</h1>
        <p className="cv-hero-sub">{stats.subtitle}</p>
      </header>

      <section className="cv-stats">
        <StatCard label="Filed" value={stats.total} accent="#a78bfa" />
        <StatCard label="Submitted" value={stats.submitted} accent="#34d399" />
        <StatCard label="This week" value={stats.lastWeek} accent="#60a5fa" />
        <StatCard label="Streets covered" value={stats.uniqueStreets} accent="#fbbf24" />
      </section>

      <button type="button" className="cv-cta" onClick={capture.start}>
        Report a pothole →
      </button>

      <section className="cv-timeline">
        <h2>Recent activity</h2>
        {reports.length === 0 ? (
          <p className="cv-empty">
            Your first report will start the timeline. Each pothole reported is one less
            for the next person.
          </p>
        ) : (
          <ol className="cv-events">
            {reports.slice(0, 8).map((r) => (
              <li key={r.id} className="cv-event">
                <span className={`cv-marker sev-${r.severity}`} />
                <div className="cv-event-body">
                  <Link to={`/reports/${r.id}`} className="cv-event-title">
                    {shortAddress(r)}
                  </Link>
                  <div className="cv-event-meta">
                    {severityLabel(r.severity)}
                    {r.roadClass && ` · ${classificationLabel(r.roadClass.classification)}`}
                    {r.status === 'submitted' && ' · sent'}
                  </div>
                </div>
                <span className="cv-event-time">
                  {relativeTime(r.createdAt?.toDate() ?? new Date())}
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="cv-streets">
        <h2>Most-reported streets</h2>
        {stats.topStreets.length === 0 ? (
          <p className="cv-muted">Nothing yet.</p>
        ) : (
          <ul className="cv-street-list">
            {stats.topStreets.map((s) => (
              <li key={s.name}>
                <span className="cv-street-name">{s.name}</span>
                <span className="cv-street-count">{s.count}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {sheetOpen && <CaptureSheet capture={capture} />}
      {capture.phase.kind === 'done' && (
        <div className="cv-toast">+1 report. Nice.</div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: string;
}) {
  return (
    <div className="cv-stat" style={{ borderTopColor: accent }}>
      <div className="cv-stat-value">{value}</div>
      <div className="cv-stat-label">{label}</div>
    </div>
  );
}

interface Stats {
  total: number;
  submitted: number;
  lastWeek: number;
  uniqueStreets: number;
  subtitle: string;
  topStreets: { name: string; count: number }[];
}

function computeStats(reports: Report[]): Stats {
  const total = reports.length;
  const submitted = reports.filter((r) => r.status === 'submitted').length;
  const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const lastWeek = reports.filter((r) => {
    const t = r.createdAt?.toDate().getTime() ?? 0;
    return t >= oneWeekAgo;
  }).length;
  const streetCounts = new Map<string, number>();
  for (const r of reports) {
    const s = r.address.street;
    if (!s) continue;
    streetCounts.set(s, (streetCounts.get(s) ?? 0) + 1);
  }
  const uniqueStreets = streetCounts.size;
  const topStreets = [...streetCounts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  let subtitle: string;
  if (total === 0) {
    subtitle = "Tap below to file your first report — every one counts.";
  } else if (lastWeek > 0) {
    subtitle = `${lastWeek} report${lastWeek === 1 ? '' : 's'} this week. Keep it up.`;
  } else {
    subtitle = `${total} report${total === 1 ? '' : 's'} on the books.`;
  }

  return { total, submitted, lastWeek, uniqueStreets, subtitle, topStreets };
}

function greeting(): string {
  const h = new Date().getHours();
  if (h < 5) return 'Up late.';
  if (h < 12) return 'Good morning.';
  if (h < 17) return 'Good afternoon.';
  if (h < 21) return 'Good evening.';
  return 'Good night.';
}

function relativeTime(date: Date): string {
  const diff = Date.now() - date.getTime();
  const m = Math.floor(diff / 60_000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d`;
  const w = Math.floor(d / 7);
  return `${w}w`;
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
    <div className="cv-sheet-backdrop" onClick={capture.reset}>
      <div className="cv-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="cv-sheet-handle" />
        {phase.kind === 'locating' && <p className="cv-sheet-status">Getting location…</p>}
        {phase.kind === 'enriching' && <p className="cv-sheet-status">Reading street…</p>}
        {phase.kind === 'saving' && <p className="cv-sheet-status">Saving…</p>}
        {phase.kind === 'error' && (
          <>
            <p className="cv-sheet-status error">{phase.message}</p>
            <button type="button" className="cv-secondary" onClick={capture.reset}>
              Close
            </button>
          </>
        )}
        {phase.kind === 'confirming' && (
          <>
            <h2 className="cv-sheet-title">{phase.address.street ?? 'Pothole'}</h2>
            <p className="cv-sheet-sub">{phase.address.displayName}</p>
            {phase.roadClass && (
              <p className="cv-sheet-meta">
                {classificationLabel(phase.roadClass.classification)}
                {phase.roadClass.ref ? ` · ${phase.roadClass.ref}` : ''}
              </p>
            )}
            <SeverityPicker value={severity} onChange={setSeverity} />
            <textarea
              className="cv-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional note"
              rows={2}
            />
            <div className="cv-sheet-actions">
              <button type="button" className="cv-secondary" onClick={capture.reset}>
                Cancel
              </button>
              <button
                type="button"
                className="cv-primary"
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
