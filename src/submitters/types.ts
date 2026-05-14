import type { Report } from '../types';

export type SubmitResult =
  | { ok: true; reference?: string }
  | { ok: false; error: string };

export interface Submitter {
  id: string;
  label: string;
  available: boolean;
  submit(report: Report): Promise<SubmitResult>;
}
