import React from 'react';
import {Activity, HeartHandshake, Home, ShieldCheck} from 'lucide-react';
import {useAirQuality} from '../context/AirQualityContext';
import type {AirQualityData, AqiStatusKey} from '../types/airQuality';
import {getAqiTier} from '../utils/aqi';

interface HealthPrecautionsProps {
  data: AirQualityData;
  showScale?: boolean;
}

const SCALE_KEYS: Array<{
  key: AqiStatusKey;
  range: string;
  textClass: string;
  dotClass: string;
}> = [
  {key: 'good', range: '0–50', textClass: 'text-emerald-700', dotClass: 'bg-emerald-500'},
  {key: 'moderate', range: '51–100', textClass: 'text-amber-700', dotClass: 'bg-yellow-400'},
  {key: 'poor', range: '101–200', textClass: 'text-orange-700', dotClass: 'bg-orange-500'},
  {key: 'severe', range: '201+', textClass: 'text-rose-700', dotClass: 'bg-rose-600'},
];

export const HealthPrecautions: React.FC<HealthPrecautionsProps> = ({
  data,
  showScale = true,
}) => {
  const {t} = useAirQuality();
  const tier = getAqiTier(data.aqi);
  const items = t.precautions.itemsByTier[tier.key];

  const getCategoryIcon = (category: 'outdoor' | 'indoor' | 'mask' | 'sensitive') => {
    switch (category) {
      case 'outdoor':
        return Activity;
      case 'indoor':
        return Home;
      case 'mask':
        return ShieldCheck;
      case 'sensitive':
        return HeartHandshake;
    }
  };

  return (
    <section
      id="precautions"
      aria-label={t.precautions.heading}
      className={showScale ? 'grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch' : ''}
    >
      <div
        className={`${
          showScale ? 'lg:col-span-7' : ''
        } rounded-2xl border border-blue-200/90 bg-white p-4 sm:p-5 shadow-xs flex flex-col justify-between`}
      >
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-base font-semibold text-blue-950">{t.precautions.heading}</h2>
            <span className={`text-xs font-semibold ${tier.textClass}`}>
              {t.statusLabels[tier.key]} ({data.aqi} AQI)
            </span>
          </div>
          <p className="mt-0.5 text-xs text-blue-900/65">
            {t.precautions.subtitlePrefix} {data.location.name}
          </p>

          <ul className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {items.map((item) => {
              const Icon = getCategoryIcon(item.category);
              return (
                <li
                  key={item.title}
                  className="rounded-xl border border-blue-100 bg-blue-50/40 p-3 flex items-start gap-3"
                >
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-700 text-yellow-300">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs sm:text-sm font-semibold text-blue-950">{item.title}</h3>
                    <p className="mt-0.5 text-xs text-slate-600 leading-snug">{item.detail}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {showScale && (
        <div className="lg:col-span-5 rounded-2xl border border-blue-200/90 bg-white p-4 sm:p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-blue-950">{t.precautions.scaleHeading}</h2>
            <p className="mt-0.5 text-xs text-blue-900/65">{t.precautions.scaleSubtitle}</p>

            <div className="mt-3.5 divide-y divide-blue-100">
              {SCALE_KEYS.map((row) => {
                const isCurrent = row.key === tier.key;
                return (
                  <div
                    key={row.key}
                    className={`py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-4 ${
                      isCurrent ? 'opacity-100' : 'opacity-80'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`h-2.5 w-2.5 rounded-full ${row.dotClass}`} aria-hidden="true" />
                        <span className={`text-xs sm:text-sm font-semibold ${row.textClass}`}>
                          {t.statusLabels[row.key]}
                        </span>
                        {isCurrent && (
                          <span className="text-[11px] font-mono text-blue-950 bg-yellow-300 rounded px-1.5 py-0.5 font-semibold">
                            {t.precautions.currentMarker}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600 leading-snug">
                        {t.precautions.scaleGuidance[row.key]}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-blue-950 tabular-nums shrink-0">
                      {row.range}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
