import type {WaqiStationDetail, WaqiStationsResponse} from '../types/airQuality';

export async function fetchWaqiStations(
  latitude: number,
  longitude: number,
  signal?: AbortSignal
): Promise<WaqiStationsResponse> {
  const params = new URLSearchParams({
    lat: latitude.toString(),
    lon: longitude.toString(),
  });

  const response = await fetch(`/api/waqi/stations?${params.toString()}`, {signal});
  if (!response.ok) {
    throw new Error('Failed to fetch WAQI ground stations');
  }
  return (await response.json()) as WaqiStationsResponse;
}

export async function fetchWaqiStationDetail(
  uid: number,
  latitude?: number,
  longitude?: number,
  signal?: AbortSignal
): Promise<WaqiStationDetail | null> {
  const params = new URLSearchParams();
  if (typeof latitude === 'number' && typeof longitude === 'number') {
    params.set('lat', latitude.toString());
    params.set('lon', longitude.toString());
  }

  const query = params.toString();
  const url = `/api/waqi/station/${encodeURIComponent(String(uid))}${query ? `?${query}` : ''}`;
  const response = await fetch(url, {signal});
  if (!response.ok) {
    return null;
  }
  const data = (await response.json()) as {station?: WaqiStationDetail};
  return data.station ?? null;
}
