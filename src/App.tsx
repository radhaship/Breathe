import React from 'react';
import {MotionConfig} from 'motion/react';
import {BrowserRouter, Navigate, Route, Routes, useNavigate, useSearchParams} from 'react-router-dom';
import {AppShell} from './components/AppShell';
import {StandaloneWidgetView} from './components/HomeScreenWidget';
import {AirQualityProvider, useAirQuality} from './context/AirQualityContext';
import {ForecastPage} from './pages/ForecastPage';
import {HealthPage} from './pages/HealthPage';
import {OverviewPage} from './pages/OverviewPage';
import {StationsPage} from './pages/StationsPage';
import {WidgetPage} from './pages/WidgetPage';

const AppRoutes: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    effectiveData,
    selectedLocation,
    isRefreshing,
    error,
    refresh,
    secondsToNextSync,
  } = useAirQuality();

  const isStandalone =
    searchParams.get('standalone') === '1' || searchParams.get('mode') === 'widget';

  if (isStandalone) {
    if (effectiveData) {
      return (
        <StandaloneWidgetView
          data={effectiveData}
          isRefreshing={isRefreshing}
          onRefresh={() => refresh(true)}
          secondsToNextSync={secondsToNextSync}
          onExitStandaloneWidget={() => navigate('/')}
        />
      );
    }

    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-7 text-center space-y-4">
          {error ? (
            <>
              <p className="text-sm text-rose-400">{error}</p>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => refresh(false)}
                  className="min-h-[44px] rounded-xl bg-white px-4 py-2 text-xs font-semibold text-slate-900 cursor-pointer"
                >
                  Retry
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="min-h-[44px] rounded-xl border border-slate-700 px-4 py-2 text-xs font-medium text-slate-200 cursor-pointer"
                >
                  Full Dashboard
                </button>
              </div>
            </>
          ) : (
            <p className="text-sm font-mono text-slate-400">Syncing {selectedLocation.name} AQI…</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<OverviewPage />} />
        <Route path="forecast" element={<ForecastPage />} />
        <Route path="stations" element={<StationsPage />} />
        <Route path="health" element={<HealthPage />} />
        <Route path="widget" element={<WidgetPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AirQualityProvider>
          <AppRoutes />
        </AirQualityProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
