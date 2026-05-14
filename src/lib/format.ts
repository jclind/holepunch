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
