import type { ReportAddress, ReportCoords } from '../types';

export class GeolocationError extends Error {
  code?: number;
  constructor(message: string, code?: number) {
    super(message);
    this.name = 'GeolocationError';
    this.code = code;
  }
}

function getPosition(opts: PositionOptions): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, opts);
  });
}

export async function getCurrentLocation(timeoutMs = 12_000): Promise<ReportCoords> {
  if (!('geolocation' in navigator)) {
    throw new GeolocationError('Geolocation is not supported by this browser.');
  }

  const attempts: PositionOptions[] = [
    { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 0 },
    // Fallback: relax accuracy and accept a recent cached fix. Helps on desktops
    // (no GPS hardware) where the first high-accuracy call returns POSITION_UNAVAILABLE.
    { enableHighAccuracy: false, timeout: timeoutMs, maximumAge: 60_000 },
  ];

  let lastErr: GeolocationPositionError | null = null;
  for (const opts of attempts) {
    try {
      const pos = await getPosition(opts);
      return {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
      };
    } catch (err) {
      lastErr = err as GeolocationPositionError;
      // Only retry on POSITION_UNAVAILABLE (2) or TIMEOUT (3); a denial (1) won't fix itself.
      if (lastErr.code === 1) break;
    }
  }

  const map: Record<number, string> = {
    1: 'Location permission denied. Enable it in your browser settings.',
    2: 'Location unavailable. Make sure macOS Location Services is on for your browser, then try again.',
    3: 'Location request timed out. Try again.',
  };
  throw new GeolocationError(
    map[lastErr?.code ?? 0] ?? lastErr?.message ?? 'Could not get location.',
    lastErr?.code,
  );
}

// Throttle to comply with Nominatim's 1 req/sec usage policy.
let lastCallAt = 0;
async function throttle() {
  const now = Date.now();
  const wait = Math.max(0, 1100 - (now - lastCallAt));
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastCallAt = Date.now();
}

interface NominatimResponse {
  display_name?: string;
  address?: {
    road?: string;
    pedestrian?: string;
    cycleway?: string;
    footway?: string;
    house_number?: string;
    neighbourhood?: string;
    suburb?: string;
    city?: string;
    town?: string;
    village?: string;
    state?: string;
    postcode?: string;
    country?: string;
  };
}

export async function reverseGeocode(
  lat: number,
  lng: number,
): Promise<ReportAddress> {
  await throttle();
  const url = new URL('https://nominatim.openstreetmap.org/reverse');
  url.searchParams.set('lat', String(lat));
  url.searchParams.set('lon', String(lng));
  url.searchParams.set('format', 'json');
  url.searchParams.set('addressdetails', '1');
  url.searchParams.set('zoom', '18');

  const res = await fetch(url.toString(), {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`Reverse geocode failed (${res.status})`);
  const data: NominatimResponse = await res.json();
  const a = data.address ?? {};
  const street =
    [a.house_number, a.road ?? a.pedestrian ?? a.cycleway ?? a.footway]
      .filter(Boolean)
      .join(' ') || undefined;
  return {
    street,
    city: a.city ?? a.town ?? a.village ?? a.suburb ?? a.neighbourhood,
    state: a.state,
    postcode: a.postcode,
    country: a.country,
    displayName: data.display_name ?? `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
  };
}

export function fallbackAddress(lat: number, lng: number): ReportAddress {
  return { displayName: `${lat.toFixed(6)}, ${lng.toFixed(6)}` };
}
