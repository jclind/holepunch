import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getDownloadURL, ref as storageRef, uploadBytes } from 'firebase/storage';
import { storage } from '../firebase';
import { markSubmitted, removeReport, setPhotoPath } from '../hooks/useReports';
import { googleMapsLink, severityLabel } from '../lib/format';
import { EmailSubmitter } from '../submitters/EmailSubmitter';
import type { Report } from '../types';
import { ContactPanel } from './ContactPanel';

export function ReportDetail({
  uid,
  reports,
}: {
  uid: string;
  reports: Report[];
}) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const report = reports.find((r) => r.id === id);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    if (report?.photoPath) {
      getDownloadURL(storageRef(storage, report.photoPath))
        .then((u) => active && setPhotoUrl(u))
        .catch(() => active && setPhotoUrl(null));
    } else {
      setPhotoUrl(null);
    }
    return () => {
      active = false;
    };
  }, [report?.photoPath]);

  if (!report) {
    return (
      <div className="screen">
        <p className="empty">Report not found.</p>
        <Link to="/" className="link">
          Back
        </Link>
      </div>
    );
  }

  async function onEmail() {
    if (!report) return;
    setSubmitting(true);
    const result = await EmailSubmitter.submit(report);
    setSubmitting(false);
    if (!result.ok) alert(result.error);
  }

  async function onMarkSubmitted() {
    if (!report) return;
    await markSubmitted(uid, report.id);
  }

  async function onPickPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !report) return;
    setUploading(true);
    try {
      const ext = file.name.split('.').pop() || 'jpg';
      const path = `users/${uid}/reports/${report.id}/photo.${ext}`;
      await uploadBytes(storageRef(storage, path), file);
      await setPhotoPath(uid, report.id, path);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Photo upload failed');
    } finally {
      setUploading(false);
    }
  }

  async function onDelete() {
    if (!report) return;
    if (!confirm('Delete this report?')) return;
    await removeReport(uid, report.id);
    navigate('/');
  }

  return (
    <div className="screen">
      <Link to="/" className="link back">
        ← All reports
      </Link>
      <h1 className="detail-title">{report.address.street ?? 'Pothole'}</h1>
      <p className="address">{report.address.displayName}</p>

      <dl className="meta">
        <div>
          <dt>Severity</dt>
          <dd className={`tag severity-${report.severity}`}>
            {severityLabel(report.severity)}
          </dd>
        </div>
        <div>
          <dt>Coordinates</dt>
          <dd>
            <a
              href={googleMapsLink(report.coords.lat, report.coords.lng)}
              target="_blank"
              rel="noreferrer"
            >
              {report.coords.lat.toFixed(6)}, {report.coords.lng.toFixed(6)}
            </a>{' '}
            <span className="muted">±{Math.round(report.coords.accuracy)} m</span>
          </dd>
        </div>
        <div>
          <dt>Reported</dt>
          <dd>{report.createdAt?.toDate().toLocaleString() ?? 'just now'}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>
            {report.status === 'submitted'
              ? `submitted ${report.submittedAt?.toDate().toLocaleString() ?? ''}`
              : 'open'}
          </dd>
        </div>
        {report.note && (
          <div>
            <dt>Note</dt>
            <dd>{report.note}</dd>
          </div>
        )}
      </dl>

      <ContactPanel report={report} />

      <section className="photo">
        {photoUrl ? (
          <img src={photoUrl} alt="Pothole" />
        ) : (
          <p className="muted">No photo yet.</p>
        )}
        <label className="secondary file-button">
          {uploading ? 'Uploading…' : photoUrl ? 'Replace photo' : 'Add photo'}
          <input
            type="file"
            accept="image/*"
            capture="environment"
            hidden
            onChange={onPickPhoto}
            disabled={uploading}
          />
        </label>
      </section>

      <div className="detail-actions">
        <button
          type="button"
          className="primary"
          onClick={onEmail}
          disabled={submitting}
        >
          {submitting ? 'Opening mail…' : 'Email report'}
        </button>
        {report.status !== 'submitted' && (
          <button type="button" className="secondary" onClick={onMarkSubmitted}>
            Mark submitted
          </button>
        )}
        <button type="button" className="danger" onClick={onDelete}>
          Delete
        </button>
      </div>
    </div>
  );
}
