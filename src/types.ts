import type { Timestamp } from 'firebase/firestore';

export type Severity = 'small' | 'medium' | 'large';

export type ReportStatus = 'open' | 'submitted';

export interface ReportAddress {
  street?: string;
  intersection?: string;
  city?: string;
  state?: string;
  postcode?: string;
  country?: string;
  displayName: string;
}

export interface ReportCoords {
  lat: number;
  lng: number;
  accuracy: number;
}

export interface Report {
  id: string;
  createdAt: Timestamp | null;
  coords: ReportCoords;
  address: ReportAddress;
  severity: Severity;
  note?: string;
  photoPath?: string;
  status: ReportStatus;
  submittedAt?: Timestamp | null;
}

export type NewReport = Omit<Report, 'id' | 'createdAt' | 'submittedAt'>;
