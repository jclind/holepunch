import { formatReportForEmail } from '../lib/format';
import type { Report } from '../types';
import type { Submitter, SubmitResult } from './types';

const DEFAULT_RECIPIENT = import.meta.env.VITE_DEFAULT_REPORT_EMAIL ?? '';

export const EmailSubmitter: Submitter = {
  id: 'email',
  label: 'Email report',
  available: true,

  async submit(report: Report): Promise<SubmitResult> {
    const { subject, body } = formatReportForEmail(report);
    const url = buildMailto(DEFAULT_RECIPIENT, subject, body);
    // Opening mailto in the same tab works most reliably on mobile.
    window.location.href = url;
    return { ok: true };
  },
};

export function buildMailto(recipient: string, subject: string, body: string): string {
  const params = new URLSearchParams({ subject, body });
  return `mailto:${recipient}?${params.toString().replace(/\+/g, '%20')}`;
}
