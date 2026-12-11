import React from 'react';
import {motion} from 'motion/react';
import {AlertOctagon, ShieldAlert} from 'lucide-react';
import {useAirQuality} from '../context/AirQualityContext';
import type {PollutantReading} from '../types/airQuality';

interface HighAqiAlertBannerProps {
  aqi: number;
  cityName: string;
  pollutants?: PollutantReading[];
}

export const HighAqiAlertBanner: React.FC<HighAqiAlertBannerProps> = ({
  aqi,
  cityName,
  pollutants = [],
}) => {
  const {t} = useAirQuality();

  const severePollutants = pollutants.filter((p) => p.status === 'severe');
  const hasSeverePollutant = severePollutants.length > 0;

  if (aqi <= 200 && !hasSeverePollutant) {
    return null;
  }

  const isEmergency = aqi >= 300;
  const Icon = isEmergency ? AlertOctagon : ShieldAlert;

  return (
    <div className="relative rounded-2xl">
      {/* Pulsing severe threshold aura (compositor-only opacity + transform) */}
      <motion.div
        aria-hidden="true"
        animate={{opacity: [0.35, 0.85, 0.35], scale: [1, 1.006, 1]}}
        transition={{duration: 2.2, repeat: Infinity, ease: 'easeInOut'}}
        className={`pointer-events-none absolute -inset-0.5 rounded-2xl ${
          isEmergency ? 'bg-rose-500/45' : 'bg-rose-400/35'
        }`}
      />

      <div
        role="alert"
        aria-live="assertive"
        className={`relative rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start gap-3.5 ${
          isEmergency
            ? 'border-rose-300 bg-gradient-to-r from-rose-600 to-red-700 text-white shadow-sm'
            : 'border-rose-300 bg-gradient-to-r from-rose-50 via-orange-50/80 to-white text-rose-950'
        }`}
      >
        <motion.div
          animate={{scale: [1, 1.08, 1]}}
          transition={{duration: 1.8, repeat: Infinity, ease: 'easeInOut'}}
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
            isEmergency ? 'bg-white/15 text-white' : 'bg-rose-100 text-rose-700'
          }`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </motion.div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm sm:text-base font-bold tracking-tight">
              {isEmergency ? t.highAqiAlert.over300Title : t.highAqiAlert.over200Title}
            </h2>
            <span
              className={`font-mono text-xs font-semibold tabular-nums ${
                isEmergency ? 'text-rose-100' : 'text-rose-700'
              }`}
            >
              {cityName} · {aqi} US AQI
              {hasSeverePollutant
                ? ` · ${severePollutants.map((p) => `${p.code} ${p.value}`).join(', ')}`
                : ''}
            </span>
          </div>
          <p
            className={`text-xs sm:text-sm leading-relaxed ${
              isEmergency ? 'text-rose-50' : 'text-rose-900/90'
            }`}
          >
            {isEmergency ? t.highAqiAlert.over300Body : t.highAqiAlert.over200Body}
          </p>
        </div>
      </div>
    </div>
  );
};
