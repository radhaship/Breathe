import React from 'react';
import {MapPin} from 'lucide-react';
import {HighAqiAlertBanner} from '../components/HighAqiAlertBanner';
import {LocationBanner} from '../components/LocationBanner';
import {StationMap} from '../components/StationMap';
import {WaqiStationsPanel} from '../components/WaqiStationsPanel';
import {useAirQuality} from '../context/AirQualityContext';
import {formatCoords} from '../utils/aqi';

export const StationsPage: React.FC = () => {
  const {
    selectedLocation,
    data,
    effectiveData,
    waqiConfigured,
    isWaqiLoading,
    isWaqiDetailLoading,
    waqiError,
    waqiStations,
    activeStation,
    sourceMode,
    selectWaqiStation,
    setSourceMode,
    t,
  } = useAirQuality();

  return (
    <div className="space-y-4">
      <LocationBanner
        title={`${t.nav.stations} (WAQI)`}
        subtitle={t.hero.subtitle}
      />

      {effectiveData && (
        <HighAqiAlertBanner
          aqi={effectiveData.aqi}
          cityName={effectiveData.location.name}
          pollutants={effectiveData.pollutants}
        />
      )}

      {/* Side-by-side Map + Station Telemetry eliminates vertical scroll */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <section
          aria-label={t.stationMap.heading}
          className="lg:col-span-7 rounded-2xl border border-blue-200/90 bg-white p-4 sm:p-5 shadow-xs space-y-3"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <h2 className="text-base font-semibold text-blue-950">{t.stationMap.heading}</h2>
            </div>
            <span className="font-mono text-xs text-blue-800">
              {formatCoords(selectedLocation.latitude, selectedLocation.longitude)}
            </span>
          </div>

          <StationMap
            centerLocation={selectedLocation}
            openMeteoAqi={data?.aqi ?? 0}
            stations={waqiStations}
            activeStation={activeStation}
            onSelectStation={selectWaqiStation}
          />
        </section>

        <div className="lg:col-span-5">
          <WaqiStationsPanel
            cityName={selectedLocation.name}
            configured={waqiConfigured}
            isLoading={isWaqiLoading}
            isLoadingDetail={isWaqiDetailLoading}
            error={waqiError}
            stations={waqiStations}
            activeStation={activeStation}
            sourceMode={sourceMode}
            onSelectStation={selectWaqiStation}
            onChangeSourceMode={setSourceMode}
            compactMode
          />
        </div>
      </div>
    </div>
  );
};
