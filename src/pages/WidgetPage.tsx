import React from 'react';
import {useNavigate} from 'react-router-dom';
import {HomeScreenWidget} from '../components/HomeScreenWidget';
import {LocationBanner} from '../components/LocationBanner';
import {useAirQuality} from '../context/AirQualityContext';

export const WidgetPage: React.FC = () => {
  const {
    effectiveData,
    isLoading,
    isRefreshing,
    refresh,
    refreshIntervalMin,
    setRefreshIntervalMin,
    secondsToNextSync,
    t,
  } = useAirQuality();
  const navigate = useNavigate();

  return (
    <div className="space-y-4">
      <LocationBanner
        title={t.nav.widget}
        subtitle="Configure your auto-syncing AQI tile, preview compact or wide layouts, and pin it to your home screen."
      />

      {isLoading && !effectiveData ? (
        <div className="h-72 rounded-2xl border border-blue-200 bg-white animate-pulse" />
      ) : effectiveData ? (
        <HomeScreenWidget
          data={effectiveData}
          isRefreshing={isRefreshing}
          onRefresh={() => refresh(true)}
          refreshIntervalMin={refreshIntervalMin}
          onChangeRefreshInterval={setRefreshIntervalMin}
          secondsToNextSync={secondsToNextSync}
          onEnterStandaloneWidget={() => navigate('/widget?standalone=1')}
        />
      ) : null}
    </div>
  );
};
