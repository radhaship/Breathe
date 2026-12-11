import React, {useState} from 'react';
import {Link} from 'react-router-dom';
import {AlertCircle, ArrowRight, BarChart3, Bookmark, Globe2, HeartPulse, Layers, Radio, RefreshCw} from 'lucide-react';
import {AqiHeroCard} from '../components/AqiHeroCard';
import {CitySearchBar} from '../components/CitySearchBar';
import {ComparativeTrendsChart} from '../components/ComparativeTrendsChart';
import {HighAqiAlertBanner} from '../components/HighAqiAlertBanner';
import {LanguageToggle} from '../components/LanguageToggle';
import {PinnedComparisonCard} from '../components/PinnedComparisonCard';
import {PollutantGrid} from '../components/PollutantGrid';
import {useAirQuality} from '../context/AirQualityContext';
import {getAqiTier} from '../utils/aqi';

type OverviewTab = 'pollutants' | 'trends' | 'pinned';

export const OverviewPage: React.FC = () => {
  const {
    selectedLocation,
    selectLocation,
    pinnedCities,
    isPinned,
    togglePinCity,
    effectiveData,
    isLoading,
    isRefreshing,
    error,
    refresh,
    useCurrentLocation,
    isLocating,
    locationError,
    activeSourceLabel,
    waqiConfigured,
    waqiStations,
    activeStation,
    sourceMode,
    setSourceMode,
    t,
  } = useAirQuality();

  const [activeTab, setActiveTab] = useState<OverviewTab>('pollutants');
  const tier = effectiveData ? getAqiTier(effectiveData.aqi) : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-blue-950 text-balance">
            {t.hero.title}
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-blue-900/70 line-clamp-1">{t.hero.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <LanguageToggle />

          {waqiConfigured && activeStation && (
            <div className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-blue-50/90 p-1 self-start">
              <button
                type="button"
                onClick={() => setSourceMode('open-meteo')}
                className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                  sourceMode === 'open-meteo'
                    ? 'bg-blue-700 text-yellow-300 shadow-xs'
                    : 'text-blue-900 hover:bg-blue-100/70'
                }`}
              >
                {t.hero.openMeteoPrimary}
              </button>
              <button
                type="button"
                onClick={() => setSourceMode('waqi')}
                className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                  sourceMode === 'waqi'
                    ? 'bg-blue-700 text-yellow-300 shadow-xs'
                    : 'text-blue-900 hover:bg-blue-100/70'
                }`}
              >
                {t.hero.waqiStationLive}
              </button>
            </div>
          )}
        </div>
      </div>

      <CitySearchBar
        selectedLocation={selectedLocation}
        pinnedCities={pinnedCities}
        isPinned={isPinned(selectedLocation)}
        onTogglePin={() => togglePinCity(selectedLocation)}
        onSelectLocation={selectLocation}
        onUseCurrentLocation={useCurrentLocation}
        isLocating={isLocating}
        locationError={locationError}
      />

      {error && !effectiveData && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold text-rose-900">Unable to load air quality data</h2>
              <p className="mt-0.5 text-xs sm:text-sm text-rose-700">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => refresh(false)}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-rose-700 px-4 py-2 text-xs font-medium text-white hover:bg-rose-800 transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {isLoading && !effectiveData ? (
        <div className="space-y-4" aria-busy="true" aria-label="Loading air quality data">
          <div className="h-52 rounded-2xl border border-blue-200 bg-white animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-36 rounded-2xl border border-blue-200 bg-white animate-pulse" />
            ))}
          </div>
        </div>
      ) : effectiveData && tier ? (
        <>
          {error && (
            <div
              role="status"
              className="rounded-xl border border-yellow-300 bg-yellow-50 px-4 py-2 text-xs text-blue-950 flex items-center justify-between gap-3"
            >
              <span>Showing cached reading — latest sync failed: {error}</span>
              <button
                type="button"
                onClick={() => refresh(true)}
                className="font-semibold underline cursor-pointer shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          <HighAqiAlertBanner
            aqi={effectiveData.aqi}
            cityName={effectiveData.location.name}
            pollutants={effectiveData.pollutants}
          />

          <AqiHeroCard
            data={effectiveData}
            isRefreshing={isRefreshing}
            onRefresh={() => refresh(true)}
            sourceLabel={activeSourceLabel}
          />

          {/* Tabbed Sub-View Switcher keeps Overview compact & scannable */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div
                role="tablist"
                aria-label="Overview data views"
                className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-white p-1 shadow-xs overflow-x-auto max-w-full"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'pollutants'}
                  onClick={() => setActiveTab('pollutants')}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                    activeTab === 'pollutants'
                      ? 'bg-blue-700 text-yellow-300 shadow-xs'
                      : 'text-blue-900 hover:bg-blue-50'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.tabs.pollutants}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'trends'}
                  onClick={() => setActiveTab('trends')}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                    activeTab === 'trends'
                      ? 'bg-blue-700 text-yellow-300 shadow-xs'
                      : 'text-blue-900 hover:bg-blue-50'
                  }`}
                >
                  <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.tabs.trends}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'pinned'}
                  onClick={() => setActiveTab('pinned')}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                    activeTab === 'pinned'
                      ? 'bg-blue-700 text-yellow-300 shadow-xs'
                      : 'text-blue-900 hover:bg-blue-50'
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.tabs.pinned} ({pinnedCities.length})</span>
                </button>
              </div>

              {/* Compact Cross-Page Quick Links Strip */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Link
                  to="/forecast"
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3 py-1 font-semibold text-blue-900 hover:bg-yellow-50 hover:border-yellow-300 transition whitespace-nowrap"
                >
                  <BarChart3 className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                  <span>{t.nav.forecast}</span>
                  <ArrowRight className="h-3 w-3 text-blue-600" aria-hidden="true" />
                </Link>
                <Link
                  to="/stations"
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3 py-1 font-semibold text-blue-900 hover:bg-yellow-50 hover:border-yellow-300 transition whitespace-nowrap"
                >
                  <Radio className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                  <span>{t.nav.stations} ({waqiStations.length})</span>
                  <ArrowRight className="h-3 w-3 text-blue-600" aria-hidden="true" />
                </Link>
                <Link
                  to="/health"
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3 py-1 font-semibold text-blue-900 hover:bg-yellow-50 hover:border-yellow-300 transition whitespace-nowrap"
                >
                  <HeartPulse className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                  <span>{t.nav.health}</span>
                  <ArrowRight className="h-3 w-3 text-blue-600" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {activeTab === 'pollutants' && <PollutantGrid pollutants={effectiveData.pollutants} />}
            {activeTab === 'trends' && <ComparativeTrendsChart />}
            {activeTab === 'pinned' && <PinnedComparisonCard />}
          </div>
        </>
      ) : null}
    </div>
  );
};
