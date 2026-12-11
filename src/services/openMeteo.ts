import type {
  AirQualityData,
  CityLocation,
  HourlyForecastPoint,
  PollutantReading,
} from '../types/airQuality';
import {getPollutantStatus} from '../utils/aqi';

export const DEFAULT_CITY: CityLocation = {
  id: 'delhi-in',
  name: 'Delhi',
  region: 'National Capital Territory',
  country: 'India',
  latitude: 28.6139,
  longitude: 77.209,
  timezone: 'Asia/Kolkata',
};

export const COMPARATIVE_CITIES: Array<CityLocation & {colorHex: string}> = [
  {
    ...DEFAULT_CITY,
    colorHex: '#2563EB', // Cobalt Blue
  },
  {
    id: 'beijing-cn',
    name: 'Beijing',
    region: 'Beijing',
    country: 'China',
    latitude: 39.9042,
    longitude: 116.4074,
    timezone: 'Asia/Shanghai',
    colorHex: '#D97706', // Warm Amber Terracotta
  },
  {
    id: 'london-gb',
    name: 'London',
    region: 'England',
    country: 'United Kingdom',
    latitude: 51.5074,
    longitude: -0.1278,
    timezone: 'Europe/London',
    colorHex: '#059669', // Emerald Teal
  },
  {
    id: 'newyork-us',
    name: 'New York',
    region: 'New York',
    country: 'United States',
    latitude: 40.7128,
    longitude: -74.006,
    timezone: 'America/New_York',
    colorHex: '#7C3AED', // Royal Plum
  },
];

export const FEATURED_CITIES: CityLocation[] = [
  DEFAULT_CITY,
  {
    id: 'beijing-cn',
    name: 'Beijing',
    region: 'Beijing',
    country: 'China',
    latitude: 39.9042,
    longitude: 116.4074,
    timezone: 'Asia/Shanghai',
  },
  {
    id: 'london-gb',
    name: 'London',
    region: 'England',
    country: 'United Kingdom',
    latitude: 51.5074,
    longitude: -0.1278,
    timezone: 'Europe/London',
  },
  {
    id: 'newyork-us',
    name: 'New York',
    region: 'New York',
    country: 'United States',
    latitude: 40.7128,
    longitude: -74.006,
    timezone: 'America/New_York',
  },
];

export interface MultiCityTrendSeries {
  city: CityLocation & {colorHex: string};
  currentAqi: number;
  currentPm25: number;
  points: Array<{
    offsetHour: number;
    offsetLabel: string;
    localTimeLabel: string;
    aqi: number;
  }>;
}

export interface CityQuickSnapshot {
  location: CityLocation;
  aqi: number;
  pm25: number;
  pm10: number;
  updatedAt: string;
}

interface OpenMeteoGeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
  timezone?: string;
}

export async function searchCities(query: string, signal?: AbortSignal): Promise<CityLocation[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    trimmed
  )}&count=6&language=en&format=json`;

  const response = await fetch(url, {signal});
  if (!response.ok) {
    throw new Error('Failed to search cities from Open-Meteo Geocoding API');
  }

  const data = (await response.json()) as {results?: OpenMeteoGeocodingResult[]};
  if (!data.results || !Array.isArray(data.results)) {
    return [];
  }

  return data.results.map((item) => ({
    id: String(item.id),
    name: item.name,
    region: item.admin1,
    country: item.country ?? '',
    latitude: item.latitude,
    longitude: item.longitude,
    timezone: item.timezone,
  }));
}

export async function reverseGeocode(latitude: number, longitude: number): Promise<CityLocation> {
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
      latitude
    )}&longitude=${encodeURIComponent(longitude)}&localityLanguage=en`;
    const res = await fetch(url);
    if (res.ok) {
      const data = (await res.json()) as {
        city?: string;
        locality?: string;
        principalSubdivision?: string;
        countryName?: string;
      };
      const cityName = data.city || data.locality || 'Current Location';
      return {
        id: `gps-${latitude.toFixed(3)}-${longitude.toFixed(3)}`,
        name: cityName,
        region: data.principalSubdivision,
        country: data.countryName ?? 'GPS Coordinates',
        latitude,
        longitude,
        isCurrentLocation: true,
      };
    }
  } catch {
    // Fallback cleanly to coordinate label below
  }

  return {
    id: `gps-${latitude.toFixed(3)}-${longitude.toFixed(3)}`,
    name: 'Current Location',
    country: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
    latitude,
    longitude,
    isCurrentLocation: true,
  };
}

interface OpenMeteoAirQualityResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  current: {
    time: string;
    us_aqi: number | null;
    european_aqi: number | null;
    pm2_5: number | null;
    pm10: number | null;
    nitrogen_dioxide: number | null;
    ozone: number | null;
  };
  hourly: {
    time: string[];
    us_aqi: (number | null)[];
    pm2_5: (number | null)[];
    pm10: (number | null)[];
    nitrogen_dioxide: (number | null)[];
    ozone: (number | null)[];
  };
}

function formatHourLabel(isoTime: string): string {
  const parts = isoTime.split('T');
  return parts[1] ? parts[1].slice(0, 5) : isoTime;
}

export async function fetchAirQuality(
  location: CityLocation,
  signal?: AbortSignal
): Promise<AirQualityData> {
  const params = new URLSearchParams({
    latitude: location.latitude.toString(),
    longitude: location.longitude.toString(),
    current: 'us_aqi,european_aqi,pm2_5,pm10,nitrogen_dioxide,ozone',
    hourly: 'us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone',
    timezone: 'auto',
    forecast_days: '2',
  });

  const url = `https://air-quality-api.open-meteo.com/v1/air-quality?${params.toString()}`;
  const response = await fetch(url, {signal});

  if (!response.ok) {
    throw new Error('Unable to reach Open-Meteo Air Quality API');
  }

  const raw = (await response.json()) as OpenMeteoAirQualityResponse;
  const current = raw.current;
  const hourly = raw.hourly;

  const pm25Val = Number((current.pm2_5 ?? 0).toFixed(1));
  const pm10Val = Number((current.pm10 ?? 0).toFixed(1));
  const no2Val = Number((current.nitrogen_dioxide ?? 0).toFixed(1));
  const o3Val = Number((current.ozone ?? 0).toFixed(1));

  const pollutants: PollutantReading[] = [
    {
      key: 'pm2_5',
      code: 'PM2.5',
      name: 'Fine Particulate Matter',
      value: pm25Val,
      unit: 'µg/m³',
      safeLimit: 15,
      status: getPollutantStatus('pm2_5', pm25Val),
      description: 'Inhalable particles ≤ 2.5 µm that penetrate deep into lung tissue.',
    },
    {
      key: 'pm10',
      code: 'PM10',
      name: 'Coarse Particulate Matter',
      value: pm10Val,
      unit: 'µg/m³',
      safeLimit: 45,
      status: getPollutantStatus('pm10', pm10Val),
      description: 'Dust, pollen, and suspended particles ≤ 10 µm in diameter.',
    },
    {
      key: 'no2',
      code: 'NO₂',
      name: 'Nitrogen Dioxide',
      value: no2Val,
      unit: 'µg/m³',
      safeLimit: 40,
      status: getPollutantStatus('no2', no2Val),
      description: 'Traffic and combustion gas associated with airway inflammation.',
    },
    {
      key: 'o3',
      code: 'O₃',
      name: 'Ground-Level Ozone',
      value: o3Val,
      unit: 'µg/m³',
      safeLimit: 60,
      status: getPollutantStatus('o3', o3Val),
      description: 'Photochemical oxidant formed when sunlight reacts with emissions.',
    },
  ];

  const currentHourPrefix = current.time.slice(0, 13);
  let startIndex = hourly.time.findIndex((t) => t.startsWith(currentHourPrefix));
  if (startIndex < 0) startIndex = 0;

  const forecast24h: HourlyForecastPoint[] = [];
  for (let i = startIndex; i < Math.min(startIndex + 24, hourly.time.length); i++) {
    const aqiVal = Math.round(hourly.us_aqi[i] ?? current.us_aqi ?? 0);
    forecast24h.push({
      time: hourly.time[i],
      label: formatHourLabel(hourly.time[i]),
      aqi: aqiVal,
      pm2_5: Number((hourly.pm2_5[i] ?? 0).toFixed(1)),
      pm10: Number((hourly.pm10[i] ?? 0).toFixed(1)),
      no2: Number((hourly.nitrogen_dioxide[i] ?? 0).toFixed(1)),
      o3: Number((hourly.ozone[i] ?? 0).toFixed(1)),
    });
  }

  let peakForecast = {aqi: 0, label: '--:--'};
  let lowForecast = {aqi: 9999, label: '--:--'};
  for (const pt of forecast24h) {
    if (pt.aqi >= peakForecast.aqi) {
      peakForecast = {aqi: pt.aqi, label: pt.label};
    }
    if (pt.aqi <= lowForecast.aqi) {
      lowForecast = {aqi: pt.aqi, label: pt.label};
    }
  }
  if (forecast24h.length === 0) {
    lowForecast = {aqi: Math.round(current.us_aqi ?? 0), label: formatHourLabel(current.time)};
  }

  return {
    location: {
      ...location,
      timezone: raw.timezone || location.timezone,
    },
    aqi: Math.round(current.us_aqi ?? 0),
    europeanAqi: Math.round(current.european_aqi ?? 0),
    updatedAt: formatHourLabel(current.time),
    fetchedAtIso: new Date().toISOString(),
    pollutants,
    forecast24h,
    peakForecast,
    lowForecast,
  };
}

export async function fetchMultiCityTrends(
  signal?: AbortSignal
): Promise<MultiCityTrendSeries[]> {
  const results = await Promise.all(
    COMPARATIVE_CITIES.map(async (city) => {
      const params = new URLSearchParams({
        latitude: city.latitude.toString(),
        longitude: city.longitude.toString(),
        current: 'us_aqi,pm2_5',
        hourly: 'us_aqi',
        timezone: 'auto',
        forecast_days: '2',
      });
      const res = await fetch(
        `https://air-quality-api.open-meteo.com/v1/air-quality?${params.toString()}`,
        {signal}
      );
      if (!res.ok) {
        throw new Error(`Failed to fetch trend for ${city.name}`);
      }
      const raw = (await res.json()) as OpenMeteoAirQualityResponse;
      const currentPrefix = raw.current.time.slice(0, 13);
      let startIdx = raw.hourly.time.findIndex((t) => t.startsWith(currentPrefix));
      if (startIdx < 0) startIdx = 0;

      const points = [];
      for (let offset = 0; offset < 24 && startIdx + offset < raw.hourly.time.length; offset++) {
        const idx = startIdx + offset;
        points.push({
          offsetHour: offset,
          offsetLabel: offset === 0 ? 'Now' : `+${offset}h`,
          localTimeLabel: formatHourLabel(raw.hourly.time[idx]),
          aqi: Math.round(raw.hourly.us_aqi[idx] ?? raw.current.us_aqi ?? 0),
        });
      }

      return {
        city,
        currentAqi: Math.round(raw.current.us_aqi ?? 0),
        currentPm25: Number((raw.current.pm2_5 ?? 0).toFixed(1)),
        points,
      };
    })
  );

  return results;
}

export async function fetchPinnedCitySnapshots(
  cities: CityLocation[],
  signal?: AbortSignal
): Promise<CityQuickSnapshot[]> {
  const settled = await Promise.allSettled(
    cities.slice(0, 6).map(async (city) => {
      const params = new URLSearchParams({
        latitude: city.latitude.toString(),
        longitude: city.longitude.toString(),
        current: 'us_aqi,pm2_5,pm10',
        timezone: 'auto',
      });
      const res = await fetch(
        `https://air-quality-api.open-meteo.com/v1/air-quality?${params.toString()}`,
        {signal}
      );
      if (!res.ok) throw new Error('Snapshot failed');
      const raw = (await res.json()) as OpenMeteoAirQualityResponse;
      return {
        location: city,
        aqi: Math.round(raw.current.us_aqi ?? 0),
        pm25: Number((raw.current.pm2_5 ?? 0).toFixed(1)),
        pm10: Number((raw.current.pm10 ?? 0).toFixed(1)),
        updatedAt: formatHourLabel(raw.current.time),
      } satisfies CityQuickSnapshot;
    })
  );

  return settled
    .filter((r): r is PromiseFulfilledResult<CityQuickSnapshot> => r.status === 'fulfilled')
    .map((r) => r.value);
}
