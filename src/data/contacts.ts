import type { RoadClassification } from '../types';

export type ContactMethod =
  | { kind: 'web'; url: string; label: string }
  | { kind: 'email'; address: string; label: string }
  | { kind: 'phone'; number: string; label: string };

export interface RoadAuthority {
  name: string;
  jurisdiction: string;
  methods: ContactMethod[];
  notes?: string;
}

// Pennsylvania directory.
// PennDOT maintains all interstates, US routes, and PA state routes (incl. SR-#### roads).
// Local/municipal roads are maintained by the township, borough, or city — there are
// 2,500+ municipalities in PA, so we don't enumerate them. We tell the user to check
// their municipality and offer 1-800-FIX-ROAD as a generic fallback.

const PENNDOT: RoadAuthority = {
  name: 'PennDOT',
  jurisdiction: 'Pennsylvania state-maintained roads',
  methods: [
    {
      kind: 'web',
      url: 'https://customercare.penndot.pa.gov/',
      label: 'PennDOT Customer Care portal (preferred)',
    },
    {
      kind: 'phone',
      number: '1-800-349-7623',
      label: '1-800-FIX-ROAD',
    },
  ],
  notes:
    "PennDOT prefers reports through their portal — it routes to the right county maintenance office automatically. Have the location, road, and severity ready (or paste from the report).",
};

const PA_LOCAL: RoadAuthority = {
  name: 'Local municipality',
  jurisdiction: 'Pennsylvania municipal roads (township / borough / city)',
  methods: [
    {
      kind: 'phone',
      number: '1-800-349-7623',
      label: '1-800-FIX-ROAD (PennDOT will redirect to the right municipality)',
    },
  ],
  notes:
    "PA has 2,500+ municipalities and each maintains its own local roads. If you know yours (e.g. Philadelphia uses 311, Pittsburgh uses 311), use their channel directly. Otherwise PennDOT's hotline can redirect.",
};

const PHILADELPHIA: RoadAuthority = {
  name: 'Philadelphia 311',
  jurisdiction: 'City of Philadelphia streets',
  methods: [
    { kind: 'web', url: 'https://www.phila.gov/311/', label: 'Submit a 311 request' },
    { kind: 'phone', number: '311', label: 'Call 311 (215-686-8686 from outside Philly)' },
  ],
};

const PITTSBURGH: RoadAuthority = {
  name: 'Pittsburgh 311',
  jurisdiction: 'City of Pittsburgh streets',
  methods: [
    {
      kind: 'web',
      url: 'https://pittsburghpa.gov/311',
      label: 'Submit a 311 request',
    },
    { kind: 'phone', number: '3-1-1', label: 'Call 311 (412-255-2621 from outside)' },
  ],
};

interface ContactLookup {
  // by classification → authority for state-maintained roads
  state: Partial<Record<RoadClassification, RoadAuthority>>;
  // local fallback by city name (matched case-insensitively against address.city)
  cities?: Record<string, RoadAuthority>;
  // anything not state-maintained and not in cities map
  localFallback: RoadAuthority;
}

const PA_CONTACTS: ContactLookup = {
  state: {
    interstate: PENNDOT,
    us_highway: PENNDOT,
    state: PENNDOT,
  },
  cities: {
    philadelphia: PHILADELPHIA,
    pittsburgh: PITTSBURGH,
  },
  localFallback: PA_LOCAL,
};

const DIRECTORY: Record<string, ContactLookup> = {
  PA: PA_CONTACTS,
  Pennsylvania: PA_CONTACTS,
};

export function lookupAuthority(
  state: string | undefined,
  city: string | undefined,
  classification: RoadClassification | undefined,
): RoadAuthority | null {
  if (!state) return null;
  const dir = DIRECTORY[state];
  if (!dir) return null;

  if (classification && dir.state[classification]) {
    return dir.state[classification]!;
  }
  if (city && dir.cities) {
    const cityKey = city.trim().toLowerCase();
    if (dir.cities[cityKey]) return dir.cities[cityKey];
  }
  return dir.localFallback;
}
