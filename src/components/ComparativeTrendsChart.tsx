import React, {useMemo, useState} from 'react';
import {Globe2} from 'lucide-react';
import {useAirQuality} from '../context/AirQualityContext';
import {getAqiTier} from '../utils/aqi';

export const ComparativeTrendsChart: React.FC = () => {
  const {multiCityTrends, isMultiCityLoading, selectLocation, t} = useAirQuality();
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const visibleSeries = useMemo(
    () => multiCityTrends.filter((s) => !hiddenIds.includes(s.city.id)),
    [multiCityTrends, hiddenIds]
  );

  const toggleCity = (id: string) => {
    setHiddenIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (multiCityTrends.length - prev.length <= 1) {
        return prev;
      }
      return [...prev, id];
    });
  };

  const width = 760;
  const height = 200;
  const padLeft = 40;
  const padRight = 16;
  const padTop = 14;
  const padBottom = 28;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxVal = useMemo(() => {
    const allVals = visibleSeries.flatMap((s) => s.points.map((p) => p.aqi));
    const peak = Math.max(...allVals, 100);
    return Math.ceil((peak * 1.15) / 20) * 20;
  }, [visibleSeries]);

  const pointCount = visibleSeries[0]?.points.length ?? 24;
  const stepX = pointCount > 1 ? plotW / (pointCount - 1) : plotW;
  const activeHourIdx = hoveredIdx !== null ? hoveredIdx : 0;

  const yTicks = [0, Math.round(maxVal * 0.33), Math.round(maxVal * 0.66), maxVal];

  return (
    <section
      aria-label={t.comparative.heading}
      className="rounded-2xl border border-blue-200/90 bg-white p-4 sm:p-5 shadow-xs"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Globe2 className="h-4 w-4 text-blue-700" aria-hidden="true" />
            <h2 className="text-base font-semibold text-blue-950">{t.comparative.heading}</h2>
          </div>
          <p className="mt-0.5 text-xs text-blue-900/65">{t.comparative.subheading}</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {multiCityTrends.map((series) => {
            const isHidden = hiddenIds.includes(series.city.id);
            return (
              <button
                key={series.city.id}
                type="button"
                onClick={() => toggleCity(series.city.id)}
                className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                  isHidden
                    ? 'border-blue-100 bg-blue-50/40 text-slate-400'
                    : 'border-blue-200 bg-blue-50/60 text-blue-950 hover:border-blue-300'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: isHidden ? '#CBD5E1' : series.city.colorHex,
                  }}
                  aria-hidden="true"
                />
                <span>{series.city.name}</span>
                <span className="font-mono font-bold tabular-nums">{series.currentAqi}</span>
              </button>
            );
          })}
        </div>
      </div>

      {isMultiCityLoading && multiCityTrends.length === 0 ? (
        <div className="mt-4 h-48 rounded-xl bg-blue-50/60 animate-pulse" />
      ) : (
        <>
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-blue-100">
            {multiCityTrends.map((series) => {
              const pt = series.points[activeHourIdx] ?? series.points[0];
              const ptTier = pt ? getAqiTier(pt.aqi) : getAqiTier(series.currentAqi);
              return (
                <button
                  key={series.city.id}
                  type="button"
                  onClick={() => selectLocation(series.city)}
                  className="rounded-xl bg-blue-50/60 hover:bg-yellow-50 border border-blue-100 hover:border-yellow-300 px-3 py-2 text-left transition cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-950">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{backgroundColor: series.city.colorHex}}
                        aria-hidden="true"
                      />
                      {series.city.name}
                    </span>
                    <span className="text-[11px] font-mono text-blue-900/60">
                      {pt ? `${pt.offsetLabel} · ${pt.localTimeLabel}` : t.comparative.liveNow}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-baseline justify-between">
                    <span className="font-mono text-base font-bold text-blue-950 tabular-nums">
                      {pt?.aqi ?? series.currentAqi}
                    </span>
                    <span className={`text-[11px] font-semibold ${ptTier.textClass}`}>
                      {t.statusLabels[ptTier.key]}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-3 w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full min-w-[540px] h-auto select-none"
              role="img"
              aria-label={t.comparative.heading}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              {yTicks.map((tick) => {
                const y = padTop + plotH - (tick / maxVal) * plotH;
                return (
                  <g key={tick}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={width - padRight}
                      y2={y}
                      stroke="#DBEAFE"
                      strokeDasharray={tick === 0 ? undefined : '3 3'}
                    />
                    <text
                      x={padLeft - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-blue-900/50 font-mono text-[10px]"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              <line
                x1={padLeft + activeHourIdx * stepX}
                y1={padTop}
                x2={padLeft + activeHourIdx * stepX}
                y2={padTop + plotH}
                stroke="#1D4ED8"
                strokeOpacity="0.45"
                strokeDasharray="3 3"
              />

              {visibleSeries.map((series) => {
                const pathD = series.points
                  .map((pt, idx) => {
                    const x = padLeft + idx * stepX;
                    const y = padTop + plotH - (pt.aqi / maxVal) * plotH;
                    return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                  })
                  .join(' ');

                const activePt = series.points[activeHourIdx];
                const activeX = padLeft + activeHourIdx * stepX;
                const activeY = activePt ? padTop + plotH - (activePt.aqi / maxVal) * plotH : 0;

                return (
                  <g key={series.city.id}>
                    <path
                      d={pathD}
                      fill="none"
                      stroke={series.city.colorHex}
                      strokeWidth="2.4"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                    {activePt && (
                      <circle
                        cx={activeX}
                        cy={activeY}
                        r={4.5}
                        fill={series.city.colorHex}
                        stroke="#FFFFFF"
                        strokeWidth={2}
                      />
                    )}
                  </g>
                );
              })}

              {Array.from({length: pointCount}).map((_, idx) => {
                const x = padLeft + idx * stepX;
                const showLabel = idx % 3 === 0 || idx === pointCount - 1;
                const label = idx === 0 ? t.comparative.liveNow : `+${idx}h`;
                return (
                  <g key={idx}>
                    {showLabel && (
                      <text
                        x={x}
                        y={height - 8}
                        textAnchor="middle"
                        className="fill-blue-900/60 font-mono text-[10px]"
                      >
                        {label}
                      </text>
                    )}
                    <rect
                      x={x - stepX / 2}
                      y={padTop}
                      width={Math.max(12, stepX)}
                      height={plotH + 14}
                      fill="transparent"
                      className="cursor-crosshair"
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onClick={() => setHoveredIdx(idx)}
                    />
                  </g>
                );
              })}
            </svg>
          </div>
        </>
      )}
    </section>
  );
};
