import React, {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {
  type CityQuickSnapshot,
  DEFAULT_CITY,
  FEATURED_CITIES,
  fetchAirQuality,
  fetchMultiCityTrends,
  fetchPinnedCitySnapshots,
  type MultiCityTrendSeries,
  reverseGeocode,
} from '../services/openMeteo';
import {fetchWaqiStationDetail, fetchWaqiStations} from '../services/waqi';
import type {
  AirQualityData,
  AqiSourceMode,
  CityLocation,
  WaqiStationDetail,
  WaqiStationSummary,
} from '../types/airQuality';
import {getAqiTier} from '../utils/aqi';
import {type AppStrings, type Language, STRINGS} from '../utils/i18n';

const STORAGE_CITY_KEY = 'breathe.selectedCity.v1';
const STORAGE_PINNED_KEY = 'breathe.pinnedCities.v1';
const STORAGE_INTERVAL_KEY = 'breathe.refreshIntervalMin.v1';
const STORAGE_LANG_KEY = 'breathe.language.v1';

function getInitialCity(): CityLocation {
  try {
    const raw = localStorage.getItem(STORAGE_CITY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CityLocation;
      if (typeof parsed.latitude === 'number' && typeof parsed.longitude === 'number' && parsed.name) {
        return parsed;
      }
    }
  } catch {
    // Ignore malformed localStorage
  }
  return DEFAULT_CITY;
}

function getInitialPinnedCities(): CityLocation[] {
  try {
    const raw = localStorage.getItem(STORAGE_PINNED_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CityLocation[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore
  }
  return FEATURED_CITIES;
}

function getInitialInterval(): number {
  try {
    const raw = localStorage.getItem(STORAGE_INTERVAL_KEY);
    const num = raw ? Number(raw) : 5;
    if (num === 1 || num === 5 || num === 15) return num;
  } catch {
    // Ignore
  }
  return 5;
}

function getInitialLanguage(): Language {
  try {
    const raw = localStorage.getItem(STORAGE_LANG_KEY);
    if (raw === 'hi' || raw === 'en') return raw;
  } catch {
    // Ignore
  }
  return 'en';
}

interface AirQualityContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: AppStrings;
  selectedLocation: CityLocation;
  selectLocation: (loc: CityLocation) => void;
  pinnedCities: CityLocation[];
  isPinned: (loc: CityLocation) => boolean;
  togglePinCity: (loc: CityLocation) => void;
  pinnedSnapshots: CityQuickSnapshot[];
  isPinnedSnapshotsLoading: boolean;
  multiCityTrends: MultiCityTrendSeries[];
  isMultiCityLoading: boolean;
  data: AirQualityData | null;
  effectiveData: AirQualityData | null;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  refresh: (background?: boolean) => Promise<void>;
  useCurrentLocation: () => void;
  isLocating: boolean;
  locationError: string | null;
  sourceMode: AqiSourceMode;
  setSourceMode: (mode: AqiSourceMode) => void;
  activeSourceLabel: string;
  waqiConfigured: boolean;
  waqiStations: WaqiStationSummary[];
  activeStation: WaqiStationDetail | null;
  isWaqiLoading: boolean;
  isWaqiDetailLoading: boolean;
  waqiError: string | null;
  selectWaqiStation: (uid: number) => Promise<void>;
  refreshIntervalMin: number;
  setRefreshIntervalMin: (minutes: number) => void;
  secondsToNextSync: number;
}

const AirQualityContext = createContext<AirQualityContextValue | null>(null);

export const AirQualityProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [language, setLanguageState] = useState<Language>(getInitialLanguage);
  const [selectedLocation, setSelectedLocation] = useState<CityLocation>(getInitialCity);
  const [pinnedCities, setPinnedCities] = useState<CityLocation[]>(getInitialPinnedCities);
  const [pinnedSnapshots, setPinnedSnapshots] = useState<CityQuickSnapshot[]>([]);
  const [isPinnedSnapshotsLoading, setIsPinnedSnapshotsLoading] = useState<boolean>(false);

  const [multiCityTrends, setMultiCityTrends] = useState<MultiCityTrendSeries[]>([]);
  const [isMultiCityLoading, setIsMultiCityLoading] = useState<boolean>(true);

  const [data, setData] = useState<AirQualityData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const [sourceMode, setSourceMode] = useState<AqiSourceMode>('open-meteo');
  const [waqiConfigured, setWaqiConfigured] = useState<boolean>(true);
  const [waqiStations, setWaqiStations] = useState<WaqiStationSummary[]>([]);
  const [activeStation, setActiveStation] = useState<WaqiStationDetail | null>(null);
  const [isWaqiLoading, setIsWaqiLoading] = useState<boolean>(false);
  const [isWaqiDetailLoading, setIsWaqiDetailLoading] = useState<boolean>(false);
  const [waqiError, setWaqiError] = useState<string | null>(null);

  const [refreshIntervalMin, setRefreshIntervalMinState] = useState<number>(getInitialInterval);
  const [secondsToNextSync, setSecondsToNextSync] = useState<number>(() => getInitialInterval() * 60);

  const t = STRINGS[language];

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // Ignore
    }
  }, []);

  const loadMultiCity = useCallback(async () => {
    setIsMultiCityLoading(true);
    try {
      const series = await fetchMultiCityTrends();
      setMultiCityTrends(series);
    } catch {
      // Keep prior comparative trends if transient failure
    } finally {
      setIsMultiCityLoading(false);
    }
  }, []);

  const loadPinnedSnapshots = useCallback(async (cities: CityLocation[]) => {
    if (cities.length === 0) {
      setPinnedSnapshots([]);
      return;
    }
    setIsPinnedSnapshotsLoading(true);
    try {
      const snaps = await fetchPinnedCitySnapshots(cities);
      setPinnedSnapshots(snaps);
    } finally {
      setIsPinnedSnapshotsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMultiCity();
  }, [loadMultiCity]);

  useEffect(() => {
    loadPinnedSnapshots(pinnedCities);
  }, [pinnedCities, loadPinnedSnapshots]);

  const loadWaqi = useCallback(async (loc: CityLocation) => {
    setIsWaqiLoading(true);
    setWaqiError(null);
    try {
      const res = await fetchWaqiStations(loc.latitude, loc.longitude);
      setWaqiConfigured(res.configured);
      setWaqiStations(res.stations);
      setActiveStation(res.nearestStation);
      if (res.error) {
        setWaqiError(res.error);
      }
      if (!res.configured || (!res.nearestStation && res.stations.length === 0)) {
        setSourceMode('open-meteo');
      }
    } catch {
      setWaqiError('WAQI station feed temporarily unavailable; Open-Meteo remains active.');
      setSourceMode('open-meteo');
    } finally {
      setIsWaqiLoading(false);
    }
  }, []);

  const loadAirQuality = useCallback(
    async (loc: CityLocation, background = false) => {
      if (background && data) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      const waqiPromise = loadWaqi(loc);

      try {
        const result = await fetchAirQuality(loc);
        setData(result);
        setSecondsToNextSync(refreshIntervalMin * 60);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Could not load air quality data.';
        setError(msg);
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }

      if (background) {
        loadMultiCity();
        loadPinnedSnapshots(pinnedCities);
      }

      await waqiPromise;
    },
    [data, loadMultiCity, loadPinnedSnapshots, loadWaqi, pinnedCities, refreshIntervalMin]
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CITY_KEY, JSON.stringify(selectedLocation));
    } catch {
      // Ignore storage quota errors
    }
    loadAirQuality(selectedLocation, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedLocation.latitude, selectedLocation.longitude, selectedLocation.name]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsToNextSync((prev) => {
        if (prev <= 1) {
          loadAirQuality(selectedLocation, true);
          return refreshIntervalMin * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [loadAirQuality, refreshIntervalMin, selectedLocation]);

  const effectiveData = useMemo<AirQualityData | null>(() => {
    if (!data) return null;
    if (sourceMode === 'waqi' && waqiConfigured && activeStation) {
      return {
        ...data,
        aqi: activeStation.aqi,
      };
    }
    return data;
  }, [data, sourceMode, waqiConfigured, activeStation]);

  const activeSourceLabel = useMemo(() => {
    if (sourceMode === 'waqi' && waqiConfigured && activeStation) {
      return `${t.hero.waqiStationLive} · ${activeStation.name}`;
    }
    return t.hero.openMeteoPrimary;
  }, [sourceMode, waqiConfigured, activeStation, t.hero.openMeteoPrimary, t.hero.waqiStationLive]);

  useEffect(() => {
    if (!effectiveData) return;
    const tier = getAqiTier(effectiveData.aqi);
    document.title = `${effectiveData.aqi} AQI (${t.statusLabels[tier.key]}) · ${effectiveData.location.name} — Breathe`;
  }, [effectiveData, t.statusLabels]);

  const selectLocation = useCallback((loc: CityLocation) => {
    setLocationError(null);
    setSelectedLocation(loc);
  }, []);

  const isPinned = useCallback(
    (loc: CityLocation) =>
      pinnedCities.some(
        (c) =>
          Math.abs(c.latitude - loc.latitude) < 0.05 &&
          Math.abs(c.longitude - loc.longitude) < 0.05
      ),
    [pinnedCities]
  );

  const togglePinCity = useCallback((loc: CityLocation) => {
    setPinnedCities((prev) => {
      const exists = prev.some(
        (c) =>
          Math.abs(c.latitude - loc.latitude) < 0.05 &&
          Math.abs(c.longitude - loc.longitude) < 0.05
      );
      const next = exists
        ? prev.filter(
            (c) =>
              !(
                Math.abs(c.latitude - loc.latitude) < 0.05 &&
                Math.abs(c.longitude - loc.longitude) < 0.05
              )
          )
        : [loc, ...prev].slice(0, 6);
      const finalCities = next.length > 0 ? next : [DEFAULT_CITY];
      try {
        localStorage.setItem(STORAGE_PINNED_KEY, JSON.stringify(finalCities));
      } catch {
        // Ignore
      }
      return finalCities;
    });
  }, []);

  const useCurrentLocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setLocationError('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const {latitude, longitude} = pos.coords;
        const resolved = await reverseGeocode(latitude, longitude);
        setSelectedLocation(resolved);
        setIsLocating(false);
      },
      (geoErr) => {
        setIsLocating(false);
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setLocationError('Location permission was denied. Allow location access or search a city manually.');
        } else if (geoErr.code === geoErr.TIMEOUT) {
          setLocationError('GPS request timed out. Please try again or search a city.');
        } else {
          setLocationError('Unable to determine your current GPS coordinates.');
        }
      },
      {enableHighAccuracy: false, timeout: 10000, maximumAge: 300000}
    );
  }, []);

  const selectWaqiStation = useCallback(
    async (uid: number) => {
      setIsWaqiDetailLoading(true);
      try {
        const detail = await fetchWaqiStationDetail(
          uid,
          selectedLocation.latitude,
          selectedLocation.longitude
        );
        if (detail) {
          setActiveStation(detail);
        }
      } finally {
        setIsWaqiDetailLoading(false);
      }
    },
    [selectedLocation.latitude, selectedLocation.longitude]
  );

  const setRefreshIntervalMin = useCallback((minutes: number) => {
    setRefreshIntervalMinState(minutes);
    setSecondsToNextSync(minutes * 60);
    try {
      localStorage.setItem(STORAGE_INTERVAL_KEY, String(minutes));
    } catch {
      // Ignore
    }
  }, []);

  const refresh = useCallback(
    (background = true) => loadAirQuality(selectedLocation, background),
    [loadAirQuality, selectedLocation]
  );

  const value: AirQualityContextValue = {
    language,
    setLanguage,
    t,
    selectedLocation,
    selectLocation,
    pinnedCities,
    isPinned,
    togglePinCity,
    pinnedSnapshots,
    isPinnedSnapshotsLoading,
    multiCityTrends,
    isMultiCityLoading,
    data,
    effectiveData,
    isLoading,
    isRefreshing,
    error,
    refresh,
    useCurrentLocation,
    isLocating,
    locationError,
    sourceMode,
    setSourceMode,
    activeSourceLabel,
    waqiConfigured,
    waqiStations,
    activeStation,
    isWaqiLoading,
    isWaqiDetailLoading,
    waqiError,
    selectWaqiStation,
    refreshIntervalMin,
    setRefreshIntervalMin,
    secondsToNextSync,
  };

  return <AirQualityContext.Provider value={value}>{children}</AirQualityContext.Provider>;
};

export function useAirQuality() {
  const ctx = useContext(AirQualityContext);
  if (!ctx) {
    throw new Error('useAirQuality must be used within AirQualityProvider');
  }
  return ctx;
}
