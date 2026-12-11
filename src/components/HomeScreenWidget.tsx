import React, {useEffect, useState} from 'react';
import {ArrowUpRight, CheckCircle2, Maximize2, RefreshCw, Smartphone, Wind, AlertTriangle, ShieldAlert} from 'lucide-react';
import type {AirQualityData} from '../types/airQuality';
import {getAqiTier} from '../utils/aqi';
import {PWAInstallButton} from './PWAInstallButton';

interface HomeScreenWidgetProps {
  data: AirQualityData;
  isRefreshing: boolean;
  onRefresh: () => void;
  refreshIntervalMin: number;
  onChangeRefreshInterval: (minutes: number) => void;
  secondsToNextSync: number;
  onEnterStandaloneWidget: () => void;
}

type WidgetLayout = 'compact' | 'expanded';

export const HomeScreenWidget: React.FC<HomeScreenWidgetProps> = ({
  data,
  isRefreshing,
  onRefresh,
  refreshIntervalMin,
  onChangeRefreshInterval,
  secondsToNextSync,
  onEnterStandaloneWidget,
}) => {
  const [layout, setLayout] = useState<WidgetLayout>('expanded');
  const [widgetTheme, setWidgetTheme] = useState<'dark' | 'light'>('dark');

  const tier = getAqiTier(data.aqi);
  const nextHours = data.forecast24h.slice(0, 6);
  const maxSpark = Math.max(...nextHours.map((h) => h.aqi), 60);
  const pm25 = data.pollutants.find((p) => p.key === 'pm2_5')?.value ?? 0;
  const pm10 = data.pollutants.find((p) => p.key === 'pm10')?.value ?? 0;

  const mins = String(Math.floor(secondsToNextSync / 60)).padStart(2, '0');
  const secs = String(secondsToNextSync % 60).padStart(2, '0');

  const StatusIcon =
    tier.key === 'good'
      ? CheckCircle2
      : tier.key === 'moderate'
        ? Wind
        : tier.key === 'poor'
          ? AlertTriangle
          : ShieldAlert;

  return (
    <section
      id="widget"
      aria-label="Real-time Home Screen Widget"
      className="rounded-2xl border border-blue-200/90 bg-white p-5 sm:p-6 shadow-xs"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-6 space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-blue-950">
              Home Screen Live Widget
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
              Keep real-time air quality updates visible on your phone or desktop home screen.
              Auto-syncs live Open-Meteo telemetry for <strong className="font-semibold text-blue-950">{data.location.name}</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-blue-50/70 p-1">
              <button
                type="button"
                onClick={() => setLayout('compact')}
                className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                  layout === 'compact' ? 'bg-blue-700 text-yellow-300 shadow-xs' : 'text-blue-900 hover:bg-blue-100'
                }`}
              >
                Compact 2×2
              </button>
              <button
                type="button"
                onClick={() => setLayout('expanded')}
                className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                  layout === 'expanded' ? 'bg-blue-700 text-yellow-300 shadow-xs' : 'text-blue-900 hover:bg-blue-100'
                }`}
              >
                Wide 4×2
              </button>
            </div>

            <div className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-blue-50/70 p-1">
              <button
                type="button"
                onClick={() => setWidgetTheme('dark')}
                className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                  widgetTheme === 'dark' ? 'bg-blue-950 text-yellow-300 shadow-xs' : 'text-blue-900 hover:bg-blue-100'
                }`}
              >
                Blue Tile
              </button>
              <button
                type="button"
                onClick={() => setWidgetTheme('light')}
                className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                  widgetTheme === 'light' ? 'bg-yellow-400 text-blue-950 shadow-xs' : 'text-blue-900 hover:bg-blue-100'
                }`}
              >
                Sun Tile
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-blue-900/70">
              <span>Auto-refresh interval</span>
              <span className="font-mono text-blue-800 tabular-nums">
                Next update in {mins}:{secs}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {[1, 5, 15].map((interval) => (
                <button
                  key={interval}
                  type="button"
                  onClick={() => onChangeRefreshInterval(interval)}
                  className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-mono font-semibold transition cursor-pointer ${
                    refreshIntervalMin === interval
                      ? 'bg-blue-700 text-yellow-300'
                      : 'border border-blue-200 bg-white text-blue-900 hover:bg-blue-50'
                  }`}
                >
                  Every {interval}m
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <PWAInstallButton variant="primary" label="Add to Home Screen" />
            <button
              type="button"
              onClick={onEnterStandaloneWidget}
              className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-yellow-400 px-4 py-2 text-xs font-semibold text-blue-950 hover:bg-yellow-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 transition whitespace-nowrap cursor-pointer"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open Standalone Widget</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 flex justify-center">
          <div className="w-full max-w-md rounded-3xl border border-blue-200 bg-blue-50/80 p-4 sm:p-5">
            <div className="flex items-center justify-between text-[11px] font-mono text-blue-900/70 mb-2.5 px-1">
              <span className="inline-flex items-center gap-1.5">
                <Smartphone className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                Home Screen Preview
              </span>
              <span>Live · {data.updatedAt}</span>
            </div>

            <div className={layout === 'compact' ? 'max-w-[230px] mx-auto' : 'w-full'}>
              <div
                className={`rounded-[24px] p-5 transition-colors shadow-sm ${
                  widgetTheme === 'dark'
                    ? 'bg-[#0B2249] text-white border border-yellow-400/35'
                    : 'bg-gradient-to-br from-yellow-50 via-white to-blue-50 text-blue-950 border border-yellow-300'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div
                      className={`text-xs font-medium truncate ${
                        widgetTheme === 'dark' ? 'text-blue-200' : 'text-blue-800'
                      }`}
                    >
                      {data.location.name}
                    </div>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span
                        className={`font-mono text-4xl font-bold tracking-tight tabular-nums ${
                          widgetTheme === 'dark' ? 'text-yellow-400' : 'text-blue-950'
                        }`}
                      >
                        {data.aqi}
                      </span>
                      <span
                        className="text-xs font-semibold inline-flex items-center gap-1"
                        style={{color: widgetTheme === 'dark' ? '#FFFFFF' : tier.accentHex}}
                      >
                        <StatusIcon
                          className="h-3.5 w-3.5"
                          style={{color: tier.chartStrokeHex}}
                          aria-hidden="true"
                        />
                        {tier.label}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onRefresh}
                    disabled={isRefreshing}
                    aria-label="Sync widget reading"
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition cursor-pointer ${
                      widgetTheme === 'dark'
                        ? 'bg-blue-900 text-yellow-300 hover:bg-blue-800'
                        : 'bg-yellow-400 text-blue-950 hover:bg-yellow-300'
                    }`}
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                {layout === 'expanded' ? (
                  <>
                    <div className="mt-4 flex items-end gap-1.5 h-12" aria-label="6-hour AQI trend">
                      {nextHours.map((pt) => {
                        const ptTier = getAqiTier(pt.aqi);
                        const hPct = Math.max(18, Math.round((pt.aqi / maxSpark) * 100));
                        return (
                          <div key={pt.time} className="flex-1 flex flex-col items-center gap-1">
                            <div className="w-full flex items-end h-8">
                              <div
                                className="w-full rounded-sm transition-all"
                                style={{
                                  height: `${hPct}%`,
                                  backgroundColor: ptTier.chartStrokeHex,
                                }}
                                title={`${pt.label}: ${pt.aqi} AQI`}
                              />
                            </div>
                            <span
                              className={`text-[9px] font-mono tabular-nums ${
                                widgetTheme === 'dark' ? 'text-blue-200' : 'text-blue-800'
                              }`}
                            >
                              {pt.label.slice(0, 2)}h
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div
                      className={`mt-4 pt-3 border-t flex items-center justify-between text-[11px] font-mono tabular-nums ${
                        widgetTheme === 'dark'
                          ? 'border-blue-800 text-blue-100'
                          : 'border-blue-200/70 text-blue-900'
                      }`}
                    >
                      <span>PM2.5: {pm25.toFixed(1)} µg/m³</span>
                      <span>PM10: {pm10.toFixed(1)} µg/m³</span>
                    </div>
                  </>
                ) : (
                  <div
                    className={`mt-4 pt-3 border-t flex items-center justify-between text-[11px] font-mono tabular-nums ${
                      widgetTheme === 'dark'
                        ? 'border-blue-800 text-blue-100'
                        : 'border-blue-200/70 text-blue-900'
                    }`}
                  >
                    <span>PM2.5 {pm25.toFixed(1)}</span>
                    <span>{data.updatedAt}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

interface StandaloneWidgetViewProps {
  data: AirQualityData;
  isRefreshing: boolean;
  onRefresh: () => void;
  secondsToNextSync: number;
  onExitStandaloneWidget: () => void;
}

export const StandaloneWidgetView: React.FC<StandaloneWidgetViewProps> = ({
  data,
  isRefreshing,
  onRefresh,
  secondsToNextSync,
  onExitStandaloneWidget,
}) => {
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'}));
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  const tier = getAqiTier(data.aqi);
  const nextHours = data.forecast24h.slice(0, 8);
  const maxSpark = Math.max(...nextHours.map((h) => h.aqi), 60);
  const mins = String(Math.floor(secondsToNextSync / 60)).padStart(2, '0');
  const secs = String(secondsToNextSync % 60).padStart(2, '0');

  return (
    <div className="min-h-screen bg-[#071633] text-white flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md rounded-3xl border border-yellow-400/35 bg-[#0B2249] p-6 sm:p-7 shadow-2xl space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/assets/aistudio/image_526f99a2.png"
              alt="Breathe logo"
              referrerPolicy="no-referrer"
              className="h-10 w-10 rounded-xl object-cover bg-blue-950 ring-1 ring-yellow-400/50 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-mono text-yellow-300">Live AQI Widget · {clock}</p>
              <h1 className="mt-0.5 text-xl font-semibold text-white truncate">{data.location.name}</h1>
            </div>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            aria-label="Refresh live widget"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-700 bg-blue-900 text-yellow-300 hover:bg-blue-800 cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="flex items-baseline justify-between gap-4">
          <div className="font-mono text-6xl font-bold tracking-tight text-yellow-400 tabular-nums">
            {data.aqi}
          </div>
          <div className="text-right">
            <div className="text-lg font-semibold" style={{color: tier.chartStrokeHex}}>
              {tier.label}
            </div>
            <div className="text-xs font-mono text-blue-200">{tier.rangeText}</div>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 pt-2 border-t border-blue-800">
          {data.pollutants.map((p) => (
            <div key={p.key} className="text-center">
              <div className="text-[11px] font-mono text-blue-300">{p.code}</div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-white tabular-nums">
                {p.value.toFixed(0)}
              </div>
            </div>
          ))}
        </div>

        <div>
          <div className="flex items-center justify-between text-[11px] font-mono text-blue-300 mb-2">
            <span>Next 8 Hours</span>
            <span>Auto-sync {mins}:{secs}</span>
          </div>
          <div className="flex items-end gap-1.5 h-14">
            {nextHours.map((pt) => {
              const ptTier = getAqiTier(pt.aqi);
              const hPct = Math.max(15, Math.round((pt.aqi / maxSpark) * 100));
              return (
                <div key={pt.time} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full flex items-end h-10">
                    <div
                      className="w-full rounded-sm"
                      style={{height: `${hPct}%`, backgroundColor: ptTier.chartStrokeHex}}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-blue-200 tabular-nums">
                    {pt.label.slice(0, 2)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between gap-3">
          <PWAInstallButton variant="secondary" label="Pin to Home" />
          <button
            type="button"
            onClick={onExitStandaloneWidget}
            className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-yellow-400 px-4 py-2 text-xs font-semibold text-blue-950 hover:bg-yellow-300 transition cursor-pointer"
          >
            <span>Open Full Dashboard</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
