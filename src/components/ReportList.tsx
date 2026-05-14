import { Link } from 'react-router-dom';
import {
  citySubtitle,
  relativeTime,
  severityLabel,
  shortAddress,
} from '../lib/format';
import { classificationLabel } from '../lib/roadclass';
import type { Report } from '../types';

export function ReportList({ reports }: { reports: Report[] }) {
  if (reports.length === 0) {
    return (
      <p className="empty">No reports yet. Tap the button when you spot a pothole.</p>
    );
  }
  return (
    <ul className="report-list">
      {reports.map((r) => {
        const subtitle = citySubtitle(r);
        const created = r.createdAt?.toDate() ?? null;
        return (
          <li key={r.id} className={`report-row status-${r.status}`}>
            <Link to={`/reports/${r.id}`}>
              <div className="report-addr">{shortAddress(r)}</div>
              {subtitle && <div className="report-city">{subtitle}</div>}
              <div className="report-rail">
                <span className={`report-chip sev-${r.severity}`}>
                  <span className="report-chip-dot" aria-hidden />
                  {severityLabel(r.severity).toUpperCase()}
                </span>
                {r.roadClass && (
                  <span className={`report-chip road-${r.roadClass.classification}`}>
                    {classificationLabel(r.roadClass.classification).toUpperCase()}
                    {r.roadClass.ref ? ` · ${r.roadClass.ref}` : ''}
                  </span>
                )}
                <span className={`report-chip status-${r.status}`}>
                  {r.status.toUpperCase()}
                </span>
                <span className="report-time">{relativeTime(created)}</span>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
