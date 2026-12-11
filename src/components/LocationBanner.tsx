import React from 'react';
import {LocateFixed, MapPin, RefreshCw} from 'lucide-react';
import {useAirQuality} from '../context/AirQualityContext';
import {getAqiTier} from '../utils/aqi';
import {LanguageToggle} from './LanguageToggle';

interface LocationBannerProps {
  title: string;
  subtitle?: string;
}

export const LocationBanner: React.FC<LocationBannerProps> = ({title, subtitle}) => {
  const {
    selectedLocation,
    pinnedCities,
    selectLocation,
    effectiveData,
    isRefreshing,
    refresh,
    useCurrentLocation,
    isLocating,
    t,
  } = useAirQuality();

  const tier = effectiveData ? getAqiTier(effectiveData.aqi) : null;

  return (
    <div className="rounded-2xl border border-blue-200/80 bg-white/95 px-4 py-3 sm:px-5 sm:py-3.5 shadow-xs space-y-2.5">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-blue-950 text-balance">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-0.5 text-xs text-slate-600 line-clamp-1">{subtitle}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <LanguageToggle />

          {effectiveData && tier && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-3 py-1.5 text-xs">
              <MapPin className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
              <span className="font-semibold text-blue-950">{effectiveData.location.name}</span>
              <span aria-hidden="true" className="text-blue-300">·</span>
              <span className="font-mono font-bold text-blue-950 tabular-nums">
                {effectiveData.aqi} AQI
              </span>
              <span className={`font-semibold ${tier.textClass}`}>{t.statusLabels[tier.key]}</span>
            </div>
          )}

          <button
            type="button"
            onClick={useCurrentLocation}
            disabled={isLocating}
            aria-label="Use current GPS location"
            className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3 py-1.5 text-xs font-medium text-blue-900 hover:bg-blue-50 transition whitespace-nowrap cursor-pointer"
          >
            <LocateFixed className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
            <span>{isLocating ? t.search.locating : 'GPS'}</span>
          </button>

          <button
            type="button"
            onClick={() => refresh(true)}
            disabled={isRefreshing}
            aria-label="Refresh air quality data"
            className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3 py-1.5 text-xs font-medium text-blue-900 hover:bg-blue-50 transition whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-blue-700 ${isRefreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Sync</span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pt-1 border-t border-blue-100/80">
        {pinnedCities.map((city) => {
          const isActive =
            !selectedLocation.isCurrentLocation &&
            Math.abs(selectedLocation.latitude - city.latitude) < 0.05 &&
            Math.abs(selectedLocation.longitude - city.longitude) < 0.05;
          return (
            <button
              key={`${city.name}-${city.latitude.toFixed(2)}`}
              type="button"
              onClick={() => selectLocation(city)}
              className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-yellow-400 text-blue-950 font-semibold shadow-xs'
                  : 'bg-blue-50/70 border border-blue-100 text-blue-900 hover:bg-blue-100'
              }`}
            >
              {city.name}
            </button>
          );
        })}
      </div>
    </div>
  );
};
