import { Link } from 'react-router-dom';
import { severityLabel, shortAddress } from '../lib/format';
import type { Report } from '../types';

export function ReportList({ reports }: { reports: Report[] }) {
  if (reports.length === 0) {
    return (
      <p className="empty">No reports yet. Tap the button when you spot a pothole.</p>
    );
  }
  return (
    <ul className="report-list">
      {reports.map((r) => (
        <li key={r.id} className={`report-row status-${r.status}`}>
          <Link to={`/reports/${r.id}`}>
            <div className="row-main">
              <span className="row-address">{shortAddress(r)}</span>
              <span className={`tag severity-${r.severity}`}>
                {severityLabel(r.severity)}
              </span>
            </div>
            <div className="row-sub">
              <span>{r.createdAt?.toDate().toLocaleString() ?? 'just now'}</span>
              {r.status === 'submitted' && <span className="submitted">submitted</span>}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
