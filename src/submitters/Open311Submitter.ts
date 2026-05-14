import { formatReportForEmail } from '../lib/format';
import type { Report } from '../types';
import type { Submitter, SubmitResult } from './types';

// Stub. Wire this up per-jurisdiction once you know your city's Open311 endpoint.
// Example endpoints:
//   SF:     https://mobile311.sfgov.org/open311/v2/requests.json
//   Boston: https://311.boston.gov/open311/v2/requests.json
// Many cities require a service_code (e.g. "pothole") and an API key.

export interface Open311Config {
  endpoint: string;          // e.g. https://mobile311.sfgov.org/open311/v2/requests.json
  apiKey?: string;
  serviceCode: string;       // jurisdiction-specific code for "pothole"
  jurisdictionId?: string;
}

export function createOpen311Submitter(config: Open311Config | null): Submitter {
  return {
    id: 'open311',
    label: 'Auto-submit (Open311)',
    available: Boolean(config?.endpoint && config?.serviceCode),

    async submit(report: Report): Promise<SubmitResult> {
      if (!config) return { ok: false, error: 'Open311 is not configured.' };
      const { body } = formatReportForEmail(report);
      const form = new URLSearchParams({
        service_code: config.serviceCode,
        lat: String(report.coords.lat),
        long: String(report.coords.lng),
        description: body,
      });
      if (config.apiKey) form.set('api_key', config.apiKey);
      if (config.jurisdictionId) form.set('jurisdiction_id', config.jurisdictionId);

      try {
        const res = await fetch(config.endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: form.toString(),
        });
        if (!res.ok) return { ok: false, error: `Server returned ${res.status}` };
        const data = (await res.json()) as Array<{ service_request_id?: string; token?: string }>;
        const ref = data[0]?.service_request_id ?? data[0]?.token;
        return { ok: true, reference: ref };
      } catch (e) {
        return { ok: false, error: e instanceof Error ? e.message : 'Submission failed' };
      }
    },
  };
}
