import React from 'react';
import {useAirQuality} from '../context/AirQualityContext';
import type {PollutantReading} from '../types/airQuality';
import {getStatusClasses} from '../utils/aqi';

interface PollutantGridProps {
  pollutants: PollutantReading[];
}

export const PollutantGrid: React.FC<PollutantGridProps> = ({pollutants}) => {
  const {t} = useAirQuality();

  return (
    <section id="pollutants" aria-label={t.pollutants.heading} className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
        <h2 className="text-base font-semibold text-blue-950">{t.pollutants.heading}</h2>
        <p className="text-xs text-blue-900/65">{t.pollutants.subheading}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {pollutants.map((item) => {
          const styles = getStatusClasses(item.status);
          const ratio = Math.min(100, Math.max(4, (item.value / (item.safeLimit * 2.5)) * 100));

          return (
            <article
              key={item.key}
              className={`flex flex-col justify-between rounded-2xl border p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${styles.border} ${styles.tint}`}
            >
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-sm font-semibold text-blue-950">{item.code}</span>
                  <span className={`text-xs font-semibold ${styles.text}`}>
                    {t.statusLabels[item.status]}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-600">{t.pollutants.names[item.key]}</p>

                <div className="mt-2.5 flex items-baseline">
                  <span className="font-mono text-2xl font-bold text-blue-950 tabular-nums">
                    {item.value.toFixed(1)}
                  </span>
                  <span className="ml-1.5 font-mono text-xs text-slate-500">{item.unit}</span>
                </div>
              </div>

              <div className="mt-3 space-y-1.5">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/80">
                  <div
                    className={`h-full rounded-full ${styles.bar} transition-all duration-300`}
                    style={{width: `${ratio}%`}}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                  <span>{t.pollutants.whoRef}</span>
                  <span>&le; {item.safeLimit} {item.unit}</span>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug pt-1 border-t border-slate-200/60 line-clamp-2">
                  {t.pollutants.descriptions[item.key]}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
