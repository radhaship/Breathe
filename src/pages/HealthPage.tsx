import React, {useMemo, useState} from 'react';
import {Bike, Cigarette, Footprints, HeartPulse, Scale, School, Sparkles, Wind} from 'lucide-react';
import {HealthPrecautions} from '../components/HealthPrecautions';
import {HighAqiAlertBanner} from '../components/HighAqiAlertBanner';
import {LocationBanner} from '../components/LocationBanner';
import {useAirQuality} from '../context/AirQualityContext';
import {getAqiTier, getBestLowerPollutionWindow, getCigaretteEquivalent} from '../utils/aqi';

export const HealthPage: React.FC = () => {
  const {effectiveData, isLoading, t} = useAirQuality();
  const [activeTab, setActiveTab] = useState<'guidance' | 'benchmarks'>('guidance');

  const tier = effectiveData ? getAqiTier(effectiveData.aqi) : null;
  const pm25Value = effectiveData?.pollutants.find((p) => p.key === 'pm2_5')?.value ?? 0;
  const cigaretteEq = getCigaretteEquivalent(pm25Value);

  const bestWindow = useMemo(
    () => (effectiveData ? getBestLowerPollutionWindow(effectiveData.forecast24h) : null),
    [effectiveData]
  );

  const activities = useMemo(() => {
    if (!tier) return [];
    const k = tier.key;
    return [
      {
        title: t.activities.running,
        icon: Bike,
        verdict: t.activities.verdicts[k],
        toneClass: tier.textClass,
        note: t.activities.notes.running[k],
      },
      {
        title: t.activities.children,
        icon: School,
        verdict: t.activities.verdicts[k],
        toneClass: tier.textClass,
        note: t.activities.notes.children[k],
      },
      {
        title: t.activities.commute,
        icon: Footprints,
        verdict: t.activities.verdicts[k],
        toneClass: tier.textClass,
        note: t.activities.notes.commute[k],
      },
      {
        title: t.activities.ventilation,
        icon: Wind,
        verdict: t.activities.verdicts[k],
        toneClass: tier.textClass,
        note: t.activities.notes.ventilation[k],
      },
    ];
  }, [tier, t.activities]);

  return (
    <div className="space-y-4">
      <LocationBanner
        title={t.precautions.heading}
        subtitle={`${t.precautions.subtitlePrefix} ${effectiveData?.location.name ?? ''}`}
      />

      {isLoading && !effectiveData ? (
        <div className="h-72 rounded-2xl border border-blue-200 bg-white animate-pulse" />
      ) : effectiveData && tier ? (
        <>
          <HighAqiAlertBanner
            aqi={effectiveData.aqi}
            cityName={effectiveData.location.name}
            pollutants={effectiveData.pollutants}
          />

          {/* Compact 2-Column Top Summary Strip */}
          <section
            aria-label="Daily inhalation estimate and cleanest outdoor hours"
            className="grid grid-cols-1 lg:grid-cols-2 gap-3.5"
          >
            <div className="rounded-2xl border border-yellow-300 bg-gradient-to-br from-yellow-50/90 via-white to-white p-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-950">
                  <Cigarette className="h-4 w-4 text-yellow-700" aria-hidden="true" />
                  <span>{t.cigaretteMetric.title}</span>
                </div>
                <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                  {cigaretteEq <= 0.4 ? t.cigaretteMetric.lowNote : t.cigaretteMetric.note}
                </p>
              </div>
              <div className="text-right shrink-0">
                <div className="font-mono text-2xl sm:text-3xl font-bold text-blue-950 tabular-nums">
                  ~{cigaretteEq}
                </div>
                <div className="text-[11px] font-mono text-blue-800">
                  {t.cigaretteMetric.perDayUnit}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50/90 via-white to-white p-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-950">
                  <Sparkles className="h-4 w-4 text-blue-700" aria-hidden="true" />
                  <span>{t.bestHours.title}</span>
                </div>
                <p className="mt-1 text-xs text-slate-600 line-clamp-2">{t.bestHours.windowTip}</p>
              </div>
              {bestWindow && (
                <div className="text-right shrink-0">
                  <div className="font-mono text-xl sm:text-2xl font-bold text-blue-950 tabular-nums">
                    {bestWindow.start}–{bestWindow.end}
                  </div>
                  <div className="text-[11px] font-mono text-blue-800">
                    {t.bestHours.avgLabel} {bestWindow.avgAqi} AQI
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Tab Switcher between Guidance/Activities and WHO/Scale Reference */}
          <div
            role="tablist"
            aria-label="Health page sections"
            className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-white p-1 shadow-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'guidance'}
              onClick={() => setActiveTab('guidance')}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                activeTab === 'guidance'
                  ? 'bg-blue-700 text-yellow-300 shadow-xs'
                  : 'text-blue-900 hover:bg-blue-50'
              }`}
            >
              <HeartPulse className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.tabs.guidance}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'benchmarks'}
              onClick={() => setActiveTab('benchmarks')}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                activeTab === 'benchmarks'
                  ? 'bg-blue-700 text-yellow-300 shadow-xs'
                  : 'text-blue-900 hover:bg-blue-50'
              }`}
            >
              <Scale className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.tabs.benchmarks}</span>
            </button>
          </div>

          {activeTab === 'guidance' ? (
            <div className="space-y-4">
              <section
                aria-label={t.activities.heading}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
              >
                {activities.map((item) => {
                  const Icon = item.icon;
                  return (
                    <article
                      key={item.title}
                      className="rounded-2xl border border-blue-200/90 bg-white p-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-yellow-300 flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <span className={`text-xs font-semibold ${item.toneClass}`}>
                          {item.verdict}
                        </span>
                      </div>
                      <h2 className="text-xs sm:text-sm font-semibold text-blue-950">{item.title}</h2>
                      <p className="text-xs text-slate-600 leading-snug">{item.note}</p>
                    </article>
                  );
                })}
              </section>

              <HealthPrecautions data={effectiveData} showScale={false} />
            </div>
          ) : (
            <div className="space-y-4">
              <section
                aria-label="WHO pollutant benchmark comparison"
                className="rounded-2xl border border-blue-200/90 bg-white p-4 sm:p-5 shadow-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                  <h2 className="text-base font-semibold text-blue-950">
                    {t.pollutants.heading} · {t.pollutants.whoRef}
                  </h2>
                  <span className="text-xs font-mono text-blue-800">
                    {t.statusLabels[tier.key]} ({effectiveData.aqi} US AQI)
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 lg:grid-cols-4 gap-4 pt-3 border-t border-blue-100">
                  {effectiveData.pollutants.map((p) => {
                    const multiplier = (p.value / p.safeLimit).toFixed(1);
                    return (
                      <div key={p.key} className="space-y-0.5">
                        <div className="flex items-baseline justify-between">
                          <span className="font-mono text-xs sm:text-sm font-semibold text-blue-950">
                            {p.code}
                          </span>
                          <span className="font-mono text-[11px] text-blue-800 tabular-nums">
                            {multiplier}× {t.pollutants.whoRef}
                          </span>
                        </div>
                        <div className="font-mono text-lg sm:text-xl font-bold text-blue-950 tabular-nums">
                          {p.value.toFixed(1)}{' '}
                          <span className="text-xs font-normal text-slate-500">
                            / {p.safeLimit} {p.unit}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <HealthPrecautions data={effectiveData} showScale />
            </div>
          )}
        </>
      ) : null}
    </div>
  );
};
