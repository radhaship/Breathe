import React from 'react';
import {ArrowUpRight, Bookmark, Trash2} from 'lucide-react';
import {useAirQuality} from '../context/AirQualityContext';
import {getAqiTier, getCigaretteEquivalent} from '../utils/aqi';

export const PinnedComparisonCard: React.FC = () => {
  const {
    pinnedSnapshots,
    isPinnedSnapshotsLoading,
    selectedLocation,
    selectLocation,
    togglePinCity,
    pinnedCities,
    t,
  } = useAirQuality();

  if (pinnedCities.length === 0) return null;

  return (
    <section
      aria-label={t.pinnedComparison.heading}
      className="rounded-2xl border border-blue-200/90 bg-white p-4 sm:p-5 shadow-xs"
    >
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
        <div className="flex items-center gap-2">
          <Bookmark className="h-4 w-4 text-blue-700" aria-hidden="true" />
          <h2 className="text-base font-semibold text-blue-950">{t.pinnedComparison.heading}</h2>
        </div>
        <p className="text-xs text-blue-900/65">{t.pinnedComparison.subheading}</p>
      </div>

      {isPinnedSnapshotsLoading && pinnedSnapshots.length === 0 ? (
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {pinnedCities.map((c) => (
            <div key={c.id} className="h-28 rounded-xl bg-blue-50/70 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {pinnedSnapshots.map((snap) => {
            const tier = getAqiTier(snap.aqi);
            const cigEq = getCigaretteEquivalent(snap.pm25);
            const isActive =
              !selectedLocation.isCurrentLocation &&
              Math.abs(selectedLocation.latitude - snap.location.latitude) < 0.05 &&
              Math.abs(selectedLocation.longitude - snap.location.longitude) < 0.05;

            return (
              <div
                key={`${snap.location.name}-${snap.location.latitude.toFixed(2)}`}
                className={`rounded-xl border p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md flex flex-col justify-between gap-2.5 ${
                  isActive
                    ? 'border-blue-600 bg-blue-50/70'
                    : `border-blue-100 ${tier.surfaceClass}`
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-blue-950 truncate">
                      {snap.location.name}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {snap.location.country}
                    </div>
                  </div>
                  {pinnedCities.length > 1 && (
                    <button
                      type="button"
                      onClick={() => togglePinCity(snap.location)}
                      aria-label={`${t.pinnedComparison.unpin} ${snap.location.name}`}
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-white/80 hover:text-rose-600 transition cursor-pointer shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-2xl font-bold text-blue-950 tabular-nums">
                    {snap.aqi}
                  </span>
                  <span className={`text-xs font-semibold ${tier.textClass}`}>
                    {t.statusLabels[tier.key]}
                  </span>
                </div>

                <div className="pt-2 border-t border-blue-200/50 flex items-center justify-between text-[11px] font-mono text-slate-600 tabular-nums">
                  <span>PM2.5: {snap.pm25}</span>
                  <span>
                    ~{cigEq} {t.pinnedComparison.cigaretteEqUnit}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => selectLocation(snap.location)}
                  className={`inline-flex min-h-[34px] items-center justify-center gap-1 rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                    isActive
                      ? 'bg-blue-700 text-yellow-300'
                      : 'bg-white border border-blue-200 text-blue-900 hover:bg-yellow-50 hover:border-yellow-300'
                  }`}
                >
                  <span>{t.pinnedComparison.switchCity}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
