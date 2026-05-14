// OpenStreetMap road classifier via Overpass API.
// Free, no key. Used to infer who maintains a road (interstate / US / state / county / local).

import type { RoadClass, RoadClassification } from '../types';

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';

// Higher = more important (i.e. more likely to be state-maintained)
const HIGHWAY_RANK: Record<string, number> = {
  motorway: 8,
  trunk: 7,
  primary: 6,
  secondary: 5,
  tertiary: 4,
  unclassified: 3,
  residential: 2,
  living_street: 1,
  service: 0,
};

interface OverpassWay {
  tags?: Record<string, string>;
}

export async function classifyRoad(
  lat: number,
  lng: number,
  radiusMeters = 30,
): Promise<RoadClass | null> {
  const query = `[out:json][timeout:10];
way(around:${radiusMeters},${lat},${lng})[highway];
out tags;`;

  let res: Response;
  try {
    res = await fetch(OVERPASS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: query,
    });
  } catch {
    return null;
  }
  if (!res.ok) return null;

  const data = (await res.json()) as { elements?: OverpassWay[] };
  const ways = (data.elements ?? []).filter((w) => w.tags?.highway);
  if (ways.length === 0) return null;

  // Pick the most "important" highway nearby. At intersections this favors the bigger road,
  // which is usually what a pothole report should be filed against.
  ways.sort(
    (a, b) =>
      (HIGHWAY_RANK[b.tags!.highway!] ?? -1) -
      (HIGHWAY_RANK[a.tags!.highway!] ?? -1),
  );
  const tags = ways[0].tags!;

  return {
    classification: classify(tags),
    highway: tags.highway,
    ref: tags.ref,
    name: tags.name,
  };
}

function classify(tags: Record<string, string>): RoadClassification {
  const highway = tags.highway ?? '';
  const ref = tags.ref ?? '';

  if (highway === 'motorway' || /\bI[-\s]?\d/i.test(ref)) return 'interstate';
  if (/\bUS[-\s]?\d/i.test(ref)) return 'us_highway';

  // PA-specific: PennDOT state routes show up as "PA 27", "SR 27", "SR 0027".
  // Generic fallback: any "<2-letter-state-code> <number>" on a primary/secondary/tertiary road.
  if (/\b(PA|SR)[-\s]?\d/i.test(ref)) return 'state';
  if (
    /\b[A-Z]{2}[-\s]?\d/.test(ref) &&
    ['trunk', 'primary', 'secondary', 'tertiary'].includes(highway)
  ) {
    return 'state';
  }

  // County route refs ("CR 39", "CR-12")
  if (/\bCR[-\s]?\d/i.test(ref)) return 'county';

  // No ref — fall back to the OSM highway class. These are rough guesses.
  if (['trunk', 'primary'].includes(highway)) return 'state';
  if (['secondary'].includes(highway)) return 'county';
  if (['tertiary', 'unclassified', 'residential', 'living_street', 'service'].includes(highway)) {
    return 'local';
  }
  return 'unknown';
}

export function classificationLabel(c: RoadClassification): string {
  return {
    interstate: 'Interstate',
    us_highway: 'US Highway',
    state: 'State route',
    county: 'County road',
    local: 'Local street',
    unknown: 'Unknown',
  }[c];
}
