import React, {useState} from 'react';
import {motion} from 'motion/react';
import {AlertTriangle, CheckCircle2, MapPin, RefreshCw, Share2, ShieldAlert, Wind} from 'lucide-react';
import {useAirQuality} from '../context/AirQualityContext';
import type {AirQualityData} from '../types/airQuality';
import {formatCoords, getAqiTier} from '../utils/aqi';
import {ShareAqiModal} from './ShareAqiModal';

interface AqiHeroCardProps {
  data: AirQualityData;
  isRefreshing: boolean;
  onRefresh: () => void;
  sourceLabel?: string;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 0 ${end.x.toFixed(
    2
  )} ${end.y.toFixed(2)}`;
}

export const AqiHeroCard: React.FC<AqiHeroCardProps> = ({
  data,
  isRefreshing,
  onRefresh,
  sourceLabel,
}) => {
  const {t} = useAirQuality();
  const [isShareOpen, setIsShareOpen] = useState(false);

  const tier = getAqiTier(data.aqi);
  const clampedAqi = Math.min(300, Math.max(0, data.aqi));
  const clampedPercent = Math.min(100, Math.max(2, (data.aqi / 300) * 100));
  const needleAngle = -90 + (clampedAqi / 300) * 180;

  const StatusIcon =
    tier.key === 'good'
      ? CheckCircle2
      : tier.key === 'moderate'
        ? Wind
        : tier.key === 'poor'
          ? AlertTriangle
          : ShieldAlert;

  const cx = 110;
  const cy = 108;
  const r = 82;

  return (
    <>
      <section
        id="overview"
        aria-label="Current Air Quality Overview"
        className="rounded-2xl border border-blue-200/90 bg-white p-5 sm:p-6 shadow-xs transition-shadow duration-200 hover:shadow-md"
        style={{
          backgroundImage:
            'radial-gradient(circle at 92% 14%, rgba(250, 204, 21, 0.16), rgba(29, 78, 216, 0.04) 45%, rgba(255, 255, 255, 0) 75%)',
        }}
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-blue-900/70 font-mono">
              <span className="inline-flex items-center gap-1.5 font-sans text-sm font-semibold text-blue-950">
                <MapPin className="h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
                {data.location.name}
                {data.location.region ? `, ${data.location.region}` : ''}
                {data.location.country ? `, ${data.location.country}` : ''}
              </span>
              <span aria-hidden="true">·</span>
              <span>{formatCoords(data.location.latitude, data.location.longitude)}</span>
              <span aria-hidden="true">·</span>
              <span>
                {t.hero.updated} {data.updatedAt}
              </span>
              {sourceLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-blue-700 font-medium">{sourceLabel}</span>
                </>
              )}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-5 sm:gap-7">
              {/* Animated Semicircular AQI Gauge with Sweeping Needle */}
              <div className="shrink-0">
                <svg
                  viewBox="0 0 220 124"
                  className="w-40 sm:w-44 h-auto overflow-visible select-none"
                  role="img"
                  aria-label={`Animated AQI gauge needle pointing to ${data.aqi}`}
                >
                  <path
                    d={describeArc(cx, cy, r, -90, -60)}
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                  <path
                    d={describeArc(cx, cy, r, -57, -30)}
                    fill="none"
                    stroke="#FACC15"
                    strokeWidth="12"
                  />
                  <path
                    d={describeArc(cx, cy, r, -27, 30)}
                    fill="none"
                    stroke="#EA580C"
                    strokeWidth="12"
                  />
                  <path
                    d={describeArc(cx, cy, r, 33, 90)}
                    fill="none"
                    stroke="#E11D48"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />

                  <text x="16" y="120" className="fill-blue-900/50 font-mono text-[10px]">
                    0
                  </text>
                  <text x="102" y="14" className="fill-blue-900/50 font-mono text-[10px]">
                    150
                  </text>
                  <text x="188" y="120" className="fill-blue-900/50 font-mono text-[10px]">
                    300+
                  </text>

                  <motion.g
                    initial={{rotate: -90}}
                    animate={{rotate: needleAngle}}
                    transition={{type: 'spring', stiffness: 70, damping: 14, mass: 0.9}}
                    style={{transformOrigin: `${cx}px ${cy}px`}}
                  >
                    <polygon
                      points={`${cx - 3.5},${cy} ${cx},${cy - 68} ${cx + 3.5},${cy}`}
                      fill="#0B2249"
                    />
                  </motion.g>

                  <circle cx={cx} cy={cy} r="9" fill="#0B2249" />
                  <circle cx={cx} cy={cy} r="4" fill="#FACC15" />
                </svg>
              </div>

              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex items-baseline gap-3.5">
                  <div className="font-mono text-5xl sm:text-6xl font-bold tracking-tight text-blue-950 tabular-nums">
                    {data.aqi}
                  </div>
                  <div className="space-y-0.5">
                    <div
                      className={`inline-flex items-center gap-1.5 text-base sm:text-lg font-semibold ${tier.textClass}`}
                    >
                      <StatusIcon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                      <span>{t.statusLabels[tier.key]}</span>
                    </div>
                    <p className="text-xs font-mono text-blue-900/60">
                      {tier.rangeText} · EAQI {data.europeanAqi}
                    </p>
                  </div>
                </div>
                <p className="max-w-lg text-xs sm:text-sm text-slate-600 leading-snug pt-0.5">
                  {t.statusSummaries[tier.key]}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 lg:items-end lg:text-right shrink-0">
            <div className="flex flex-wrap items-center gap-2 self-start lg:self-end">
              <button
                type="button"
                onClick={() => setIsShareOpen(true)}
                className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-yellow-400 px-3.5 py-1.5 text-xs font-semibold text-blue-950 hover:bg-yellow-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 transition whitespace-nowrap cursor-pointer shadow-xs"
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.shareCard.buttonLabel}</span>
              </button>

              <button
                type="button"
                onClick={onRefresh}
                disabled={isRefreshing}
                className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-1.5 text-xs font-semibold text-blue-900 hover:bg-blue-100/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 disabled:opacity-60 transition whitespace-nowrap cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 text-blue-700 ${isRefreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span>{isRefreshing ? t.hero.syncing : t.hero.refresh}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-5 pt-2 border-t border-blue-100 lg:border-t-0 lg:pt-2">
              <div>
                <div className="text-[11px] text-blue-900/60">{t.hero.lowest24h}</div>
                <div className="mt-0.5 font-mono text-base font-semibold text-blue-950 tabular-nums">
                  {data.lowForecast.aqi}{' '}
                  <span className="text-xs font-normal text-slate-500">
                    {t.hero.at} {data.lowForecast.label}
                  </span>
                </div>
              </div>
              <div>
                <div className="text-[11px] text-blue-900/60">{t.hero.peak24h}</div>
                <div className="mt-0.5 font-mono text-base font-semibold text-blue-950 tabular-nums">
                  {data.peakForecast.aqi}{' '}
                  <span className="text-xs font-normal text-slate-500">
                    {t.hero.at} {data.peakForecast.label}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Compact spectrum bar */}
        <div className="mt-4 pt-3.5 border-t border-blue-100">
          <div className="relative h-2 w-full rounded-full overflow-hidden flex bg-blue-50">
            <div className="h-full bg-emerald-500" style={{width: '16.66%'}} />
            <div className="h-full bg-yellow-400" style={{width: '16.66%'}} />
            <div className="h-full bg-orange-500" style={{width: '33.33%'}} />
            <div className="h-full bg-rose-600" style={{width: '33.35%'}} />
          </div>
          <div className="relative h-2.5">
            <div
              className="absolute -top-3 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-yellow-300 bg-blue-950 shadow-sm transition-all duration-500"
              style={{left: `${clampedPercent}%`}}
              aria-label={`Current AQI marker at ${data.aqi}`}
            />
          </div>
          <div className="mt-0.5 grid grid-cols-4 text-[11px] font-mono text-blue-900/65">
            <span>0 · {t.statusLabels.good}</span>
            <span>51 · {t.statusLabels.moderate}</span>
            <span>101 · {t.statusLabels.poor}</span>
            <span className="text-right">201+ · {t.statusLabels.severe}</span>
          </div>
        </div>
      </section>

      <ShareAqiModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        data={data}
        sourceLabel={sourceLabel ?? t.hero.openMeteoPrimary}
      />
    </>
  );
};
