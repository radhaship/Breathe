import React, {useState} from 'react';
import {ExternalLink, Loader2, Radio, Thermometer, Droplets, Wind} from 'lucide-react';
import {useAirQuality} from '../context/AirQualityContext';
import type {
  AqiSourceMode,
  WaqiStationDetail,
  WaqiStationSummary,
} from '../types/airQuality';
import {getAqiTier} from '../utils/aqi';

interface WaqiStationsPanelProps {
  cityName: string;
  configured: boolean;
  isLoading: boolean;
  isLoadingDetail: boolean;
  error: string | null;
  stations: WaqiStationSummary[];
  activeStation: WaqiStationDetail | null;
  sourceMode: AqiSourceMode;
  onSelectStation: (uid: number) => void;
  onChangeSourceMode: (mode: AqiSourceMode) => void;
  compactMode?: boolean;
}

function formatStationTime(raw: string | null): string {
  if (!raw) return 'Live';
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    return raw.slice(11, 16) || raw;
  }
  return parsed.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
}

export const WaqiStationsPanel: React.FC<WaqiStationsPanelProps> = ({
  cityName,
  configured,
  isLoading,
  isLoadingDetail,
  error,
  stations,
  activeStation,
  sourceMode,
  onSelectStation,
  onChangeSourceMode,
  compactMode = false,
}) => {
  const {t} = useAirQuality();
  const [tab, setTab] = useState<'detail' | 'list'>('detail');

  return (
    <section
      id="stations"
      aria-label="WAQI Live Ground Monitoring Stations"
      className="rounded-2xl border border-blue-200/90 bg-white p-4 sm:p-5 shadow-xs flex flex-col justify-between h-full"
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Radio className="h-4 w-4 text-blue-700" aria-hidden="true" />
            <h2 className="text-base font-semibold text-blue-950">
              {t.nav.stations} (WAQI)
            </h2>
          </div>

          {configured && activeStation && (
            <div className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-blue-50/80 p-1">
              <button
                type="button"
                onClick={() => onChangeSourceMode('open-meteo')}
                className={`min-h-[30px] rounded-lg px-2.5 py-1 text-[11px] font-semibold transition whitespace-nowrap cursor-pointer ${
                  sourceMode === 'open-meteo'
                    ? 'bg-blue-700 text-yellow-300 shadow-xs'
                    : 'text-blue-900 hover:bg-blue-100'
                }`}
              >
                Open-Meteo
              </button>
              <button
                type="button"
                onClick={() => onChangeSourceMode('waqi')}
                className={`min-h-[30px] rounded-lg px-2.5 py-1 text-[11px] font-semibold transition whitespace-nowrap cursor-pointer ${
                  sourceMode === 'waqi'
                    ? 'bg-blue-700 text-yellow-300 shadow-xs'
                    : 'text-blue-900 hover:bg-blue-100'
                }`}
              >
                WAQI Live
              </button>
            </div>
          )}
        </div>

        {compactMode && configured && stations.length > 0 && (
          <div className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-blue-50/70 p-1 w-full">
            <button
              type="button"
              onClick={() => setTab('detail')}
              className={`flex-1 min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                tab === 'detail'
                  ? 'bg-yellow-400 text-blue-950 shadow-xs'
                  : 'text-blue-900 hover:bg-blue-100/70'
              }`}
            >
              {t.tabs.stationInfo}
            </button>
            <button
              type="button"
              onClick={() => setTab('list')}
              className={`flex-1 min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                tab === 'list'
                  ? 'bg-yellow-400 text-blue-950 shadow-xs'
                  : 'text-blue-900 hover:bg-blue-100/70'
              }`}
            >
              {t.tabs.nearbyStations} ({stations.length})
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center gap-2 text-xs text-blue-800 font-mono py-8">
            <Loader2 className="h-4 w-4 animate-spin text-blue-700" aria-hidden="true" />
            <span>Querying nearby WAQI ground sensors…</span>
          </div>
        ) : !configured ? (
          <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4 text-xs sm:text-sm text-slate-600">
            Live WAQI ground station data will appear here once{' '}
            <span className="font-mono font-semibold text-blue-950">WAQI_API_TOKEN</span> is added in
            Settings → Secrets. Open-Meteo continues providing full worldwide AQI and 24-hour forecasts.
          </div>
        ) : error && !activeStation && stations.length === 0 ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs sm:text-sm text-amber-800">
            {error}
          </div>
        ) : stations.length === 0 && !activeStation ? (
          <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4 text-xs sm:text-sm text-slate-600">
            No WAQI ground monitoring stations reported near {cityName}. Showing Open-Meteo worldwide model data.
          </div>
        ) : (
          <div className={compactMode ? 'space-y-3' : 'grid grid-cols-1 lg:grid-cols-12 gap-5 items-start'}>
            {/* Selected Station Telemetry */}
            {(!compactMode || tab === 'detail') && (
              <div className={compactMode ? '' : 'lg:col-span-5'}>
                {activeStation ? (
                  (() => {
                    const stTier = getAqiTier(activeStation.aqi);
                    return (
                      <div className="rounded-xl border border-blue-200 bg-blue-50/55 p-4 space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-[11px] font-mono text-blue-800">
                              Selected WAQI Station
                              {activeStation.distanceKm !== null
                                ? ` · ${activeStation.distanceKm} km`
                                : ''}
                            </div>
                            <h3 className="mt-0.5 text-sm sm:text-base font-semibold text-blue-950 leading-snug">
                              {activeStation.name}
                            </h3>
                            <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[11px] font-mono text-slate-500">
                              <span>Updated {formatStationTime(activeStation.updatedIso)}</span>
                              {activeStation.dominantPollutant && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>{activeStation.dominantPollutant.toUpperCase()}</span>
                                </>
                              )}
                            </div>
                          </div>

                          {isLoadingDetail ? (
                            <Loader2 className="h-5 w-5 animate-spin text-blue-700 shrink-0" />
                          ) : (
                            <div className="text-right shrink-0">
                              <div className="font-mono text-3xl font-bold text-blue-950 tabular-nums">
                                {activeStation.aqi}
                              </div>
                              <div className={`text-xs font-semibold ${stTier.textClass}`}>
                                {t.statusLabels[stTier.key]}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-3 gap-2.5 pt-2.5 border-t border-blue-200/70">
                          <div>
                            <div className="text-[11px] font-mono text-slate-500">PM2.5</div>
                            <div className="font-mono text-sm font-semibold text-blue-950 tabular-nums">
                              {activeStation.pollutants.pm25 ?? '—'}
                            </div>
                          </div>
                          <div>
                            <div className="text-[11px] font-mono text-slate-500">PM10</div>
                            <div className="font-mono text-sm font-semibold text-blue-950 tabular-nums">
                              {activeStation.pollutants.pm10 ?? '—'}
                            </div>
                          </div>
                          <div>
                            <div className="text-[11px] font-mono text-slate-500">NO₂ / O₃</div>
                            <div className="font-mono text-sm font-semibold text-blue-950 tabular-nums">
                              {activeStation.pollutants.no2 ?? '—'} / {activeStation.pollutants.o3 ?? '—'}
                            </div>
                          </div>
                        </div>

                        {(activeStation.weather.tempC !== null ||
                          activeStation.weather.humidityPct !== null ||
                          activeStation.weather.windMs !== null) && (
                          <div className="flex flex-wrap items-center gap-3.5 pt-2.5 border-t border-blue-200/70 text-xs font-mono text-blue-900">
                            {activeStation.weather.tempC !== null && (
                              <span className="inline-flex items-center gap-1">
                                <Thermometer className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                                {activeStation.weather.tempC}°C
                              </span>
                            )}
                            {activeStation.weather.humidityPct !== null && (
                              <span className="inline-flex items-center gap-1">
                                <Droplets className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                                {activeStation.weather.humidityPct}%
                              </span>
                            )}
                            {activeStation.weather.windMs !== null && (
                              <span className="inline-flex items-center gap-1">
                                <Wind className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                                {activeStation.weather.windMs} m/s
                              </span>
                            )}
                          </div>
                        )}

                        {activeStation.attributions.length > 0 && (
                          <div className="pt-2 border-t border-blue-200/70 space-y-1">
                            {activeStation.attributions.slice(0, 2).map((att) => (
                              <div key={att.name} className="text-[11px] text-slate-500 flex items-center gap-1.5">
                                <span className="truncate">{att.name}</span>
                                {att.url && (
                                  <a
                                    href={att.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`Source: ${att.name}`}
                                    className="text-blue-700 hover:text-blue-950 shrink-0"
                                  >
                                    <ExternalLink className="h-3 w-3" />
                                  </a>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })()
                ) : (
                  <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4 text-xs text-slate-500">
                    Select a nearby station to inspect live sensor telemetry.
                  </div>
                )}
              </div>
            )}

            {/* Nearby Stations List */}
            {(!compactMode || tab === 'list') && (
              <div className={compactMode ? '' : 'lg:col-span-7'}>
                <ul className="divide-y divide-blue-100 max-h-[290px] overflow-y-auto pr-1">
                  {stations.map((station) => {
                    const tier = getAqiTier(station.aqi);
                    const isSelected = activeStation?.uid === station.uid;
                    return (
                      <li key={station.uid}>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectStation(station.uid);
                            if (compactMode) setTab('detail');
                          }}
                          className={`w-full min-h-[48px] flex items-center justify-between gap-3 px-3 py-2 text-left transition-colors rounded-xl cursor-pointer ${
                            isSelected
                              ? 'bg-yellow-50 border border-yellow-300'
                              : 'hover:bg-blue-50/70'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-medium text-blue-950 truncate">
                              {station.name}
                            </div>
                            <div className="mt-0.5 text-[11px] font-mono text-slate-500">
                              {station.distanceKm} km · {formatStationTime(station.updatedTime)}
                            </div>
                          </div>

                          <div className="flex items-baseline gap-2 shrink-0">
                            <span className={`text-xs font-semibold ${tier.textClass}`}>
                              {t.statusLabels[tier.key]}
                            </span>
                            <span className="font-mono text-sm font-bold text-blue-950 tabular-nums w-9 text-right">
                              {station.aqi}
                            </span>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
