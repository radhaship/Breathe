export type AqiStatusKey = 'good' | 'moderate' | 'poor' | 'severe';
export type AqiSourceMode = 'open-meteo' | 'waqi';

export interface CityLocation {
  id: string;
  name: string;
  region?: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone?: string;
  isCurrentLocation?: boolean;
}

export interface HourlyForecastPoint {
  time: string;
  label: string;
  aqi: number;
  pm2_5: number;
  pm10: number;
  no2: number;
  o3: number;
}

export interface PollutantReading {
  key: 'pm2_5' | 'pm10' | 'no2' | 'o3';
  code: string;
  name: string;
  value: number;
  unit: string;
  safeLimit: number;
  status: AqiStatusKey;
  description: string;
}

export interface AirQualityData {
  location: CityLocation;
  aqi: number;
  europeanAqi: number;
  updatedAt: string;
  fetchedAtIso: string;
  pollutants: PollutantReading[];
  forecast24h: HourlyForecastPoint[];
  peakForecast: {
    aqi: number;
    label: string;
  };
  lowForecast: {
    aqi: number;
    label: string;
  };
}

export interface WaqiStationSummary {
  uid: number;
  name: string;
  aqi: number;
  latitude: number;
  longitude: number;
  distanceKm: number;
  updatedTime: string | null;
}

export interface WaqiStationDetail {
  uid: number;
  name: string;
  aqi: number;
  dominantPollutant: string | null;
  latitude: number;
  longitude: number;
  distanceKm: number | null;
  updatedIso: string | null;
  pollutants: {
    pm25: number | null;
    pm10: number | null;
    no2: number | null;
    o3: number | null;
    co: number | null;
    so2: number | null;
  };
  weather: {
    tempC: number | null;
    humidityPct: number | null;
    windMs: number | null;
  };
  attributions: Array<{
    name: string;
    url: string | null;
  }>;
}

export interface WaqiStationsResponse {
  configured: boolean;
  stations: WaqiStationSummary[];
  nearestStation: WaqiStationDetail | null;
  error?: string;
}
