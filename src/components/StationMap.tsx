import React, {useEffect, useRef} from 'react';
import L from 'leaflet';
import {useAirQuality} from '../context/AirQualityContext';
import type {CityLocation, WaqiStationDetail, WaqiStationSummary} from '../types/airQuality';
import {getAqiTier} from '../utils/aqi';

interface StationMapProps {
  centerLocation: CityLocation;
  openMeteoAqi: number;
  stations: WaqiStationSummary[];
  activeStation: WaqiStationDetail | null;
  onSelectStation: (uid: number) => void;
}

export const StationMap: React.FC<StationMapProps> = ({
  centerLocation,
  openMeteoAqi,
  stations,
  activeStation,
  onSelectStation,
}) => {
  const {t} = useAirQuality();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const prevCoordsRef = useRef<string>('');

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [centerLocation.latitude, centerLocation.longitude],
      zoom: 11,
      zoomControl: true,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    const coordKey = `${centerLocation.latitude.toFixed(4)},${centerLocation.longitude.toFixed(4)}`;
    if (prevCoordsRef.current !== coordKey) {
      prevCoordsRef.current = coordKey;
      map.setView(
        [centerLocation.latitude, centerLocation.longitude],
        stations.length > 0 ? 11 : 10,
        {animate: true}
      );
    }

    group.clearLayers();

    // Selected city center pin in royal blue + yellow ring
    const cityTier = getAqiTier(openMeteoAqi);
    const cityEl = document.createElement('div');
    cityEl.style.cssText =
      'width:18px;height:18px;border-radius:9999px;background:#1D4ED8;border:3px solid #FACC15;box-shadow:0 2px 8px rgba(11,34,73,0.5);';

    const cityIcon = L.divIcon({
      html: cityEl,
      className: '',
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });

    const cityTooltip = document.createElement('div');
    const cTitle = document.createElement('div');
    cTitle.style.fontWeight = '600';
    cTitle.textContent = `${centerLocation.name} (${t.stationMap.centerPin})`;
    const cSub = document.createElement('div');
    cSub.style.fontFamily = 'var(--font-mono)';
    cSub.style.fontSize = '11px';
    cSub.style.color = '#FDE047';
    cSub.textContent = `Open-Meteo: ${openMeteoAqi} AQI · ${t.statusLabels[cityTier.key]}`;
    cityTooltip.append(cTitle, cSub);

    L.marker([centerLocation.latitude, centerLocation.longitude], {icon: cityIcon})
      .bindTooltip(cityTooltip, {
        direction: 'top',
        offset: [0, -10],
        className: 'breathe-leaflet-tooltip',
      })
      .addTo(group);

    for (const st of stations) {
      const stTier = getAqiTier(st.aqi);
      const isSelected = activeStation?.uid === st.uid;

      const markerEl = document.createElement('div');
      markerEl.style.cssText = [
        `min-width:${isSelected ? '38px' : '32px'}`,
        `height:${isSelected ? '38px' : '32px'}`,
        'padding:0 6px',
        'border-radius:9999px',
        `background:${stTier.chartStrokeHex}`,
        'color:#FFFFFF',
        'font-family:var(--font-mono)',
        `font-size:${isSelected ? '13px' : '11px'}`,
        'font-weight:700',
        'display:flex',
        'align-items:center',
        'justify-content:center',
        `border:${isSelected ? '3px solid #FACC15' : '2px solid #FFFFFF'}`,
        `box-shadow:${isSelected ? '0 4px 14px rgba(11,34,73,0.45)' : '0 2px 6px rgba(11,34,73,0.28)'}`,
        'cursor:pointer',
        'transition:transform 150ms ease',
      ].join(';');
      markerEl.textContent = String(st.aqi);

      const icon = L.divIcon({
        html: markerEl,
        className: '',
        iconSize: [isSelected ? 38 : 32, isSelected ? 38 : 32],
        iconAnchor: [isSelected ? 19 : 16, isSelected ? 19 : 16],
      });

      const tipEl = document.createElement('div');
      const tipName = document.createElement('div');
      tipName.style.fontWeight = '600';
      tipName.textContent = st.name;

      const tipMeta = document.createElement('div');
      tipMeta.style.fontFamily = 'var(--font-mono)';
      tipMeta.style.fontSize = '11px';
      tipMeta.style.color = '#FDE047';
      tipMeta.textContent = `${st.aqi} US AQI · ${t.statusLabels[stTier.key]} · ${st.distanceKm} km`;

      tipEl.append(tipName, tipMeta);

      const marker = L.marker([st.latitude, st.longitude], {icon})
        .bindTooltip(tipEl, {
          direction: 'top',
          offset: [0, -14],
          className: 'breathe-leaflet-tooltip',
          opacity: 0.98,
        })
        .on('click', () => {
          onSelectStation(st.uid);
        });

      marker.addTo(group);
    }
  }, [centerLocation, openMeteoAqi, stations, activeStation, onSelectStation, t]);

  return (
    <div className="space-y-2.5">
      <div
        ref={containerRef}
        className="w-full h-[280px] sm:h-[340px] rounded-xl border border-blue-200 overflow-hidden bg-blue-50"
        aria-label={t.stationMap.heading}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-blue-900/70">
        <span>
          {stations.length > 0 ? t.stationMap.tapHint : t.stationMap.noStations}
        </span>
        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" aria-hidden="true" />
            {t.statusLabels.good}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" aria-hidden="true" />
            {t.statusLabels.moderate}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-orange-500" aria-hidden="true" />
            {t.statusLabels.poor}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-600" aria-hidden="true" />
            {t.statusLabels.severe}
          </span>
        </div>
      </div>
    </div>
  );
};
