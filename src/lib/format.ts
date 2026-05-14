import type { Report, Severity } from '../types';

export function severityLabel(s: Severity): string {
  return { small: 'Small', medium: 'Medium', large: 'Large' }[s];
}

export function googleMapsLink(lat: number, lng: number): string {
  return `https://www.google.com/maps?q=${lat},${lng}`;
}

export function formatReportForEmail(report: Report): { subject: string; body: string } {
  const a = report.address;
  const street = a.street ?? 'Unknown street';
  const subject = `Pothole report — ${street}`;
  const body = [
    'Hello,',
    '',
    'I would like to report a pothole at the following location:',
    '',
    `Address: ${a.displayName}`,
    `Closest street: ${street}`,
    `City/area: ${a.city ?? 'unknown'}`,
    `Severity: ${severityLabel(report.severity)}`,
    `Coordinates: ${report.coords.lat.toFixed(6)}, ${report.coords.lng.toFixed(6)} (±${Math.round(report.coords.accuracy)} m)`,
    `Map: ${googleMapsLink(report.coords.lat, report.coords.lng)}`,
    '',
    report.note ? `Notes: ${report.note}` : null,
    '',
    `Reported: ${report.createdAt?.toDate().toLocaleString() ?? 'just now'}`,
    '',
    'Could you please pass this along to the appropriate public works team?',
    '',
    'Thank you.',
  ]
    .filter((line): line is string => line !== null)
    .join('\n');
  return { subject, body };
}

export function shortAddress(report: Report): string {
  const a = report.address;
  if (a.street) return a.street;
  const parts = [a.city, a.state].filter(Boolean);
  if (parts.length) return parts.join(', ');
  return a.displayName;
}

export function citySubtitle(report: Report): string | null {
  const a = report.address;
  const cityState = [a.city, a.state].filter(Boolean).join(', ');
  if (cityState && a.postcode) return `${cityState} ${a.postcode}`;
  return cityState || a.postcode || null;
}

export function relativeTime(d: Date | null | undefined): string {
  if (!d) return 'just now';
  const ms = Date.now() - d.getTime();
  const m = Math.floor(ms / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hour${h === 1 ? '' : 's'} ago`;
  const days = Math.floor(h / 24);
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 14) return 'last week';
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months === 1 ? '' : 's'} ago`;
  const years = Math.floor(days / 365);
  return `${years} year${years === 1 ? '' : 's'} ago`;
}
