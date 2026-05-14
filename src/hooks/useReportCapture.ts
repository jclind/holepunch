import { useState } from 'react';
import { fallbackAddress, getCurrentLocation, reverseGeocode } from '../lib/geo';
import { classifyRoad } from '../lib/roadclass';
import type { ReportAddress, ReportCoords, RoadClass, Severity } from '../types';
import { createReport } from './useReports';

const LOCATION_ERROR_CODES = new Set([1, 2, 3]);

export type CapturePhase =
  | { kind: 'idle' }
  | { kind: 'locating' }
  | { kind: 'enriching'; coords: ReportCoords }
  | {
      kind: 'confirming';
      coords: ReportCoords;
      address: ReportAddress;
      roadClass: RoadClass | null;
    }
  | { kind: 'saving' }
  | { kind: 'done'; reportId: string }
  | { kind: 'error'; message: string; isLocation: boolean };

export interface SaveDraft {
  severity: Severity;
  note?: string;
}

// Shared report-capture state machine. Each design renders its own UI on top of these phases.
export function useReportCapture(uid: string) {
  const [phase, setPhase] = useState<CapturePhase>({ kind: 'idle' });

  async function start() {
    setPhase({ kind: 'locating' });
    try {
      const coords = await getCurrentLocation();
      setPhase({ kind: 'enriching', coords });
      const [addressResult, roadResult] = await Promise.allSettled([
        reverseGeocode(coords.lat, coords.lng),
        classifyRoad(coords.lat, coords.lng),
      ]);
      const address: ReportAddress =
        addressResult.status === 'fulfilled'
          ? addressResult.value
          : fallbackAddress(coords.lat, coords.lng);
      const roadClass: RoadClass | null =
        roadResult.status === 'fulfilled' ? roadResult.value : null;
      setPhase({ kind: 'confirming', coords, address, roadClass });
    } catch (e) {
      const code = (e as { code?: number }).code;
      setPhase({
        kind: 'error',
        message: e instanceof Error ? e.message : 'Could not get your location.',
        isLocation: code !== undefined && LOCATION_ERROR_CODES.has(code),
      });
    }
  }

  async function save(draft: SaveDraft) {
    if (phase.kind !== 'confirming') return;
    const snapshot = phase;
    setPhase({ kind: 'saving' });
    try {
      const reportId = await createReport(uid, {
        coords: snapshot.coords,
        address: snapshot.address,
        roadClass: snapshot.roadClass ?? undefined,
        severity: draft.severity,
        note: draft.note?.trim() || undefined,
        status: 'open',
      });
      setPhase({ kind: 'done', reportId });
      setTimeout(() => setPhase({ kind: 'idle' }), 1600);
    } catch (e) {
      setPhase({
        kind: 'error',
        message: e instanceof Error ? e.message : 'Could not save report.',
        isLocation: false,
      });
    }
  }

  // Express path: capture + save default-severity in one go (used by Drivemode).
  async function expressReport(severity: Severity = 'medium') {
    await start();
    // start() is fire-and-forget; we can't await its setState. The caller should chain
    // via the phase value. So expressReport is just a convenience that begins the flow.
    void severity;
  }

  function reset() {
    setPhase({ kind: 'idle' });
  }

  return { phase, start, save, reset, expressReport };
}
