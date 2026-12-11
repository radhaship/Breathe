import React, {useMemo, useState} from 'react';
import type {HourlyForecastPoint} from '../types/airQuality';
import {getAqiTier} from '../utils/aqi';

interface ForecastChartProps {
  forecast: HourlyForecastPoint[];
}

type ChartMetric = 'aqi' | 'pm2_5' | 'pm10' | 'no2' | 'o3';

const METRIC_LABELS: Record<ChartMetric, {label: string; unit: string}> = {
  aqi: {label: 'US AQI', unit: 'AQI'},
  pm2_5: {label: 'PM2.5', unit: 'µg/m³'},
  pm10: {label: 'PM10', unit: 'µg/m³'},
  no2: {label: 'NO₂', unit: 'µg/m³'},
  o3: {label: 'O₃', unit: 'µg/m³'},
};

export const ForecastChart: React.FC<ForecastChartProps> = ({forecast}) => {
  const [metric, setMetric] = useState<ChartMetric>('aqi');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const width = 760;
  const height = 215;
  const padLeft = 42;
  const padRight = 16;
  const padTop = 14;
  const padBottom = 30;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const getValue = (pt: HourlyForecastPoint, m: ChartMetric) => {
    switch (m) {
      case 'aqi':
        return pt.aqi;
      case 'pm2_5':
        return pt.pm2_5;
      case 'pm10':
        return pt.pm10;
      case 'no2':
        return pt.no2;
      case 'o3':
        return pt.o3;
    }
  };

  const values = useMemo(() => forecast.map((pt) => getValue(pt, metric)), [forecast, metric]);

  const maxVal = useMemo(() => {
    const rawMax = Math.max(...values, metric === 'aqi' ? 100 : 40);
    return Math.ceil((rawMax * 1.15) / 10) * 10;
  }, [values, metric]);

  const points = useMemo(() => {
    if (forecast.length === 0) return [];
    const stepX = forecast.length > 1 ? plotW / (forecast.length - 1) : plotW;
    return forecast.map((pt, idx) => {
      const val = getValue(pt, metric);
      const x = padLeft + idx * stepX;
      const y = padTop + plotH - (val / maxVal) * plotH;
      return {x, y, val, pt};
    });
  }, [forecast, metric, maxVal, plotW, plotH]);

  const linePath = useMemo(() => {
    if (points.length === 0) return '';
    return points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  }, [points]);

  const areaPath = useMemo(() => {
    if (points.length === 0) return '';
    const baseY = padTop + plotH;
    const first = points[0];
    const last = points[points.length - 1];
    return `${linePath} L ${last.x.toFixed(1)} ${baseY} L ${first.x.toFixed(1)} ${baseY} Z`;
  }, [linePath, points, plotH]);

  const activePoint =
    hoveredIndex !== null && points[hoveredIndex]
      ? points[hoveredIndex]
      : points[0] ?? null;

  const activeTier = activePoint ? getAqiTier(activePoint.pt.aqi) : null;
  const yTicks = [0, Math.round(maxVal * 0.33), Math.round(maxVal * 0.66), maxVal];

  return (
    <section
      id="forecast"
      aria-label="24-Hour Air Quality Forecast"
      className="rounded-2xl border border-blue-200/90 bg-white p-4 sm:p-5 shadow-xs"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-blue-950">24-Hour Forecast Curve</h2>
          <p className="text-xs text-blue-900/65">
            Hourly atmospheric trajectory · Hover or tap points to inspect
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-blue-50/80 p-1 self-start overflow-x-auto max-w-full">
          {(Object.keys(METRIC_LABELS) as ChartMetric[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMetric(m)}
              className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                metric === m
                  ? 'bg-blue-700 text-yellow-300 shadow-xs'
                  : 'text-blue-900 hover:bg-blue-100/70'
              }`}
            >
              {METRIC_LABELS[m].label}
            </button>
          ))}
        </div>
      </div>

      {activePoint && activeTier && (
        <div className="mt-3 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs font-mono text-blue-900/75 border-b border-blue-100 pb-2.5">
          <span className="font-semibold text-blue-950">{activePoint.pt.label}</span>
          <span aria-hidden="true">·</span>
          <span>
            {METRIC_LABELS[metric].label}: {activePoint.val} {METRIC_LABELS[metric].unit}
          </span>
          <span aria-hidden="true">·</span>
          <span className={`font-sans font-semibold ${activeTier.textClass}`}>
            {activeTier.label}
          </span>
          <span aria-hidden="true">·</span>
          <span>PM2.5 {activePoint.pt.pm2_5} µg/m³</span>
          <span aria-hidden="true">·</span>
          <span>O₃ {activePoint.pt.o3} µg/m³</span>
        </div>
      )}

      <div className="mt-3 w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[540px] h-auto select-none"
          role="img"
          aria-label="24-hour AQI forecast line chart"
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <defs>
            <linearGradient id="aqiAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1D4ED8" stopOpacity="0.22" />
              <stop offset="70%" stopColor="#FACC15" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.01" />
            </linearGradient>
          </defs>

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

          {areaPath && <path d={areaPath} fill="url(#aqiAreaGrad)" />}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke="#1D4ED8"
              strokeWidth="2.5"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )}

          {activePoint && (
            <line
              x1={activePoint.x}
              y1={padTop}
              x2={activePoint.x}
              y2={padTop + plotH}
              stroke="#EAB308"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
          )}

          {points.map((p, idx) => {
            const ptTier = getAqiTier(p.pt.aqi);
            const isSelected = hoveredIndex === idx || (hoveredIndex === null && idx === 0);
            const showLabel = idx % 3 === 0 || idx === points.length - 1;

            return (
              <g key={p.pt.time}>
                {showLabel && (
                  <text
                    x={p.x}
                    y={height - 8}
                    textAnchor="middle"
                    className="fill-blue-900/60 font-mono text-[10px]"
                  >
                    {p.pt.label}
                  </text>
                )}

                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isSelected ? 5.5 : 3.2}
                  fill={isSelected ? '#FACC15' : ptTier.chartStrokeHex}
                  stroke={isSelected ? '#1D4ED8' : '#FFFFFF'}
                  strokeWidth={isSelected ? 2 : 1.5}
                />

                <rect
                  x={p.x - plotW / (points.length * 2)}
                  y={padTop}
                  width={Math.max(12, plotW / points.length)}
                  height={plotH + 14}
                  fill="transparent"
                  className="cursor-crosshair"
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onClick={() => setHoveredIndex(idx)}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
};
