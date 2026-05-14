import type { ComponentType } from 'react';
import { CivicApp } from './civic/CivicApp';
import { DrivemodeApp } from './drivemode/DrivemodeApp';
import { MapviewApp } from './mapview/MapviewApp';
import { OutdoorApp } from './outdoor/OutdoorApp';
import { QuickfireApp } from './quickfire/QuickfireApp';

export interface DesignProps {
  uid: string;
}

export interface DesignEntry {
  key: string;
  name: string;
  tagline: string;
  helps: string;        // one-line "why it helps users"
  accent: string;       // CSS color used in picker preview
  Component: ComponentType<DesignProps>;
}

export const DESIGNS: DesignEntry[] = [
  {
    key: 'quickfire',
    name: 'Quickfire',
    tagline: 'One screen. Sheets, not pages.',
    helps:
      'Speed for power users — every interaction stays in place. No page transitions, no waiting.',
    accent: '#fbbf24',
    Component: QuickfireApp,
  },
  {
    key: 'mapview',
    name: 'Mapview',
    tagline: 'See every report on a map.',
    helps:
      "Spatial awareness — spot bad stretches at a glance, avoid double-reporting, see what's already filed nearby.",
    accent: '#34d399',
    Component: MapviewApp,
  },
  {
    key: 'drivemode',
    name: 'Drivemode',
    tagline: 'Bottom thumb zone. One-tap report.',
    helps:
      "Designed for one-handed use as a passenger — express mode reports at default severity with a 3-second cancel window.",
    accent: '#f87171',
    Component: DrivemodeApp,
  },
  {
    key: 'outdoor',
    name: 'Outdoor',
    tagline: 'Light theme, sunlight-readable.',
    helps:
      "When you're outside in the sun, a dark theme is unreadable. Big type, fat tap targets, glove-friendly.",
    accent: '#1d4ed8',
    Component: OutdoorApp,
  },
  {
    key: 'civic',
    name: 'Civic',
    tagline: 'Your impact, in numbers.',
    helps:
      "Frames reporting as civic impact — stat cards and a recent-activity timeline encourage you to keep filing.",
    accent: '#a78bfa',
    Component: CivicApp,
  },
];

export const STORAGE_KEY = 'holepunch.design';

export function getDesign(key: string | null | undefined): DesignEntry | null {
  if (!key) return null;
  return DESIGNS.find((d) => d.key === key) ?? null;
}

export function rememberDesign(key: string) {
  try {
    localStorage.setItem(STORAGE_KEY, key);
  } catch {
    /* ignore */
  }
}

export function recallDesign(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}
