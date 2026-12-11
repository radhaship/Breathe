import React, {useMemo, useState} from 'react';
import {BarChart3, Cigarette, Clock, Sparkles, Table2} from 'lucide-react';
import {ForecastChart} from '../components/ForecastChart';
import {HighAqiAlertBanner} from '../components/HighAqiAlertBanner';
import {LocationBanner} from '../components/LocationBanner';
import {useAirQuality} from '../context/AirQualityContext';
import {getAqiTier, getBestLowerPollutionWindow, getCigaretteEquivalent} from '../utils/aqi';

export const ForecastPage: React.FC = () => {
  const {effectiveData, isLoading, t} = useAirQuality();
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');

  const bestWindow = useMemo(
    () => (effectiveData ? getBestLowerPollutionWindow(effectiveData.forecast24h) : null),
    [effectiveData]
  );

  const pm25Value =
    effectiveData?.pollutants.find((p) => p.key === 'pm2_5')?.value ?? 0;
  const cigaretteEq = getCigaretteEquivalent(pm25Value);

  return (
    <div className="space-y-4">
      <LocationBanner title={t.nav.forecast} subtitle={t.hero.subtitle} />

      {isLoading && !effectiveData ? (
        <div className="h-72 rounded-2xl border border-blue-200 bg-white animate-pulse" />
      ) : effectiveData ? (
        <>
          <HighAqiAlertBanner
            aqi={effectiveData.aqi}
            cityName={effectiveData.location.name}
            pollutants={effectiveData.pollutants}
          />

          {/* Compact 4-Column Summary Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-2xl border border-blue-200 bg-blue-50/80 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-900">
                <Sparkles className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                <span className="truncate">{t.bestHours.title}</span>
              </div>
              {bestWindow ? (
                <>
                  <div className="mt-1 font-mono text-lg sm:text-xl font-bold text-blue-950 tabular-nums">
                    {bestWindow.start} – {bestWindow.end}
                  </div>
                  <div className="mt-0.5 text-[11px] font-mono text-blue-800">
                    {t.bestHours.avgLabel} {bestWindow.avgAqi} AQI
                  </div>
                </>
              ) : (
                <div className="mt-1 text-sm text-slate-600">—</div>
              )}
            </div>

            <div className="rounded-2xl border border-yellow-300 bg-yellow-50/75 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-950">
                <Cigarette className="h-3.5 w-3.5 text-yellow-700" aria-hidden="true" />
                <span className="truncate">{t.cigaretteMetric.title}</span>
              </div>
              <div className="mt-1 font-mono text-lg sm:text-xl font-bold text-blue-950 tabular-nums">
                {cigaretteEq}{' '}
                <span className="text-xs font-normal text-slate-600">
                  {t.cigaretteMetric.perDayUnit}
                </span>
              </div>
              <div className="mt-0.5 text-[11px] font-mono text-slate-600">
                PM2.5 {pm25Value.toFixed(1)} µg/m³
              </div>
            </div>

            <div className="rounded-2xl border border-blue-200 bg-white p-3.5">
              <div className="text-xs text-blue-900/70">{t.hero.lowest24h}</div>
              <div className="mt-1 font-mono text-lg sm:text-xl font-bold text-blue-950 tabular-nums">
                {effectiveData.lowForecast.aqi} AQI
              </div>
              <div className="mt-0.5 text-[11px] font-mono text-slate-500">
                {t.hero.at} {effectiveData.lowForecast.label}
              </div>
            </div>

            <div className="rounded-2xl border border-blue-200 bg-white p-3.5">
              <div className="text-xs text-blue-900/70">{t.hero.peak24h}</div>
              <div className="mt-1 font-mono text-lg sm:text-xl font-bold text-blue-950 tabular-nums">
                {effectiveData.peakForecast.aqi} AQI
              </div>
              <div className="mt-0.5 text-[11px] font-mono text-slate-500">
                {t.hero.at} {effectiveData.peakForecast.label}
              </div>
            </div>
          </div>

          {/* Segmented Switcher: Curve Chart OR Scroll-Bounded 24h Table */}
          <div className="flex items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Forecast display mode"
              className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-white p-1 shadow-xs"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'chart'}
                onClick={() => setViewMode('chart')}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                  viewMode === 'chart'
                    ? 'bg-blue-700 text-yellow-300 shadow-xs'
                    : 'text-blue-900 hover:bg-blue-50'
                }`}
              >
                <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.tabs.chart}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'table'}
                onClick={() => setViewMode('table')}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-blue-700 text-yellow-300 shadow-xs'
                    : 'text-blue-900 hover:bg-blue-50'
                }`}
              >
                <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.tabs.table}</span>
              </button>
            </div>
          </div>

          {viewMode === 'chart' ? (
            <ForecastChart forecast={effectiveData.forecast24h} />
          ) : (
            <section
              aria-label="Hourly air quality breakdown"
              className="rounded-2xl border border-blue-200/90 bg-white shadow-xs overflow-hidden"
            >
              <div className="px-5 py-3 border-b border-blue-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-blue-700" aria-hidden="true" />
                  <h2 className="text-base font-semibold text-blue-950">{t.tabs.table}</h2>
                </div>
                <span className="text-xs font-mono text-blue-800">24h · Local time</span>
              </div>

              <div className="overflow-x-auto max-h-[330px] overflow-y-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 z-10 bg-blue-50 border-b border-blue-100 text-[11px] font-mono text-blue-900">
                    <tr>
                      <th className="py-2.5 px-5 font-semibold">Time</th>
                      <th className="py-2.5 px-4 font-semibold">US AQI</th>
                      <th className="py-2.5 px-4 font-semibold">Status</th>
                      <th className="py-2.5 px-4 font-semibold text-right">PM2.5</th>
                      <th className="py-2.5 px-4 font-semibold text-right">PM10</th>
                      <th className="py-2.5 px-4 font-semibold text-right">NO₂</th>
                      <th className="py-2.5 px-5 font-semibold text-right">O₃</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-blue-50 text-xs sm:text-sm">
                    {effectiveData.forecast24h.map((row) => {
                      const tier = getAqiTier(row.aqi);
                      return (
                        <tr key={row.time} className="hover:bg-blue-50/50">
                          <td className="py-2 px-5 font-mono font-medium text-blue-950 tabular-nums">
                            {row.label}
                          </td>
                          <td className="py-2 px-4 font-mono font-bold text-blue-950 tabular-nums">
                            {row.aqi}
                          </td>
                          <td className={`py-2 px-4 font-semibold ${tier.textClass}`}>
                            {t.statusLabels[tier.key]}
                          </td>
                          <td className="py-2 px-4 font-mono text-slate-700 text-right tabular-nums">
                            {row.pm2_5.toFixed(1)}
                          </td>
                          <td className="py-2 px-4 font-mono text-slate-700 text-right tabular-nums">
                            {row.pm10.toFixed(1)}
                          </td>
                          <td className="py-2 px-4 font-mono text-slate-700 text-right tabular-nums">
                            {row.no2.toFixed(1)}
                          </td>
                          <td className="py-2 px-5 font-mono text-slate-700 text-right tabular-nums">
                            {row.o3.toFixed(1)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      ) : null}
    </div>
  );
};
