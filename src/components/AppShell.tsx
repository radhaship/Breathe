import React from 'react';
import {NavLink, Outlet, useNavigate} from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Gauge,
  HeartPulse,
  Maximize2,
  Radio,
  Smartphone,
  WifiOff,
} from 'lucide-react';
import {useAirQuality} from '../context/AirQualityContext';
import {useOnlineStatus} from '../hooks/useOnlineStatus';
import {usePWAInstall} from '../hooks/usePWAInstall';
import {PWAInstallButton} from './PWAInstallButton';

export const AppShell: React.FC = () => {
  const isOnline = useOnlineStatus();
  const {isInstalled} = usePWAInstall();
  const {t} = useAirQuality();
  const navigate = useNavigate();

  const navItems = [
    {to: '/', label: t.nav.overview, icon: Gauge, end: true},
    {to: '/forecast', label: t.nav.forecast, icon: BarChart3, end: false},
    {to: '/stations', label: t.nav.stations, icon: Radio, end: false},
    {to: '/health', label: t.nav.health, icon: HeartPulse, end: false},
    {to: '/widget', label: t.nav.widget, icon: Smartphone, end: false},
  ];

  return (
    <div
      className="min-h-screen text-blue-950 flex flex-col pb-16 md:pb-0"
      style={{
        background:
          'linear-gradient(180deg, #E4EFFF 0%, #EFF6FF 220px, #F5F9FF 100%)',
      }}
    >
      {/* Three-Zone Top Bar Contract (Blue & Yellow Theme) */}
      <header className="sticky top-0 z-30 h-12 sm:h-14 border-b border-blue-200/80 bg-blue-950 text-white shadow-xs">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          <NavLink
            to="/"
            end
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            <img
              src="/assets/aistudio/image_526f99a2.png"
              alt="Breathe logo"
              referrerPolicy="no-referrer"
              className="h-8 w-8 rounded-lg object-cover bg-blue-900 ring-1 ring-yellow-400/60 shrink-0"
            />
            <span>{t.brandName}</span>
          </NavLink>

          <nav
            aria-label="Primary pages"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({isActive}) =>
                  `py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-yellow-400 text-yellow-300 font-semibold'
                      : 'border-transparent text-blue-100/85 hover:text-yellow-200'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {isInstalled ? (
              <button
                type="button"
                onClick={() => navigate('/widget?standalone=1')}
                className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-xl bg-yellow-400 px-3.5 py-1.5 text-xs font-semibold text-blue-950 hover:bg-yellow-300 transition whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Live Widget</span>
              </button>
            ) : (
              <PWAInstallButton variant="accent" label="Install App" />
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 py-4 sm:py-5">
        <Outlet />
      </main>

      <footer className="border-t border-blue-200/80 bg-white/85 py-3.5 mt-4">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-blue-900/70">
          <span className="inline-flex items-center gap-1.5">
            <Activity className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
            {t.footerText}
          </span>
          <span className="font-mono text-blue-800/80">US EPA AQI &amp; WHO Particulate Benchmarks</span>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile page navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 border-t border-blue-200 bg-blue-950 text-white"
      >
        <div className="grid grid-cols-5 h-full">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({isActive}) =>
                  `flex flex-col items-center justify-center min-h-[44px] gap-0.5 text-[10px] font-medium transition-colors ${
                    isActive ? 'text-yellow-300 font-semibold' : 'text-blue-200/80'
                  }`
                }
              >
                {({isActive}) => (
                  <>
                    <Icon
                      className={`h-5 w-5 ${isActive ? 'stroke-[2.25]' : 'stroke-[1.75]'}`}
                      aria-hidden="true"
                    />
                    <span className="tracking-tight whitespace-nowrap">{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {!isOnline && (
        <div
          role="status"
          className="fixed bottom-16 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-yellow-400 px-3.5 py-2 text-xs font-semibold text-blue-950 shadow-lg"
        >
          <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Offline — Displaying cached air quality data</span>
        </div>
      )}
    </div>
  );
};
