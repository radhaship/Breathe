import React, {useState} from 'react';
import {Check, Copy, Download, Share2, X} from 'lucide-react';
import {useAirQuality} from '../context/AirQualityContext';
import type {AirQualityData} from '../types/airQuality';
import {getAqiTier, getCigaretteEquivalent} from '../utils/aqi';

interface ShareAqiModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: AirQualityData;
  sourceLabel: string;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export const ShareAqiModal: React.FC<ShareAqiModalProps> = ({
  isOpen,
  onClose,
  data,
  sourceLabel,
}) => {
  const {t, language} = useAirQuality();
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  if (!isOpen) return null;

  const tier = getAqiTier(data.aqi);
  const pm25 = data.pollutants.find((p) => p.key === 'pm2_5')?.value ?? 0;
  const pm10 = data.pollutants.find((p) => p.key === 'pm10')?.value ?? 0;
  const cigEq = getCigaretteEquivalent(pm25);
  const statusLabel = t.statusLabels[tier.key];
  const locationLine = [data.location.name, data.location.country].filter(Boolean).join(', ');

  const summaryText =
    language === 'hi'
      ? `${locationLine} — ${data.aqi} US AQI (${statusLabel})\nPM2.5: ${pm25.toFixed(1)} µg/m³ · PM10: ${pm10.toFixed(1)} µg/m³\n${t.cigaretteMetric.title}: ~${cigEq} ${t.cigaretteMetric.perDayUnit}\n${t.hero.updated}: ${data.updatedAt} (${sourceLabel})`
      : `${locationLine} — ${data.aqi} US AQI (${statusLabel})\nPM2.5: ${pm25.toFixed(1)} µg/m³ · PM10: ${pm10.toFixed(1)} µg/m³\n${t.cigaretteMetric.title}: ~${cigEq} ${t.cigaretteMetric.perDayUnit}\n${t.hero.updated}: ${data.updatedAt} (${sourceLabel})`;

  const renderCardBlob = async (): Promise<Blob> => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');

    // Deep Royal Blue backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, 1080, 640);
    bgGrad.addColorStop(0, '#0B2249');
    bgGrad.addColorStop(1, '#1E3A8A');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1080, 640);

    // Subtle yellow atmospheric glow
    const glow = ctx.createRadialGradient(880, 140, 20, 880, 140, 460);
    glow.addColorStop(0, 'rgba(250, 204, 21, 0.24)');
    glow.addColorStop(1, 'rgba(11, 34, 73, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1080, 640);

    // Inner card frame with yellow-tinted border
    drawRoundedRect(ctx, 48, 48, 984, 544, 32);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
    ctx.stroke();

    // Brand & Timestamp
    ctx.fillStyle = '#FDE047';
    ctx.font = '600 22px "IBM Plex Sans", sans-serif';
    ctx.fillText('BREATHE · AIR QUALITY INDEX', 96, 114);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#BFDBFE';
    ctx.font = '500 20px "IBM Plex Mono", monospace';
    ctx.fillText(`${t.hero.updated} ${data.updatedAt}`, 984, 114);
    ctx.textAlign = 'left';

    // City name
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 44px "IBM Plex Sans", sans-serif';
    ctx.fillText(locationLine.slice(0, 34), 96, 186);

    // Main AQI Score + Status
    ctx.fillStyle = '#FACC15';
    ctx.font = '700 132px "IBM Plex Mono", monospace';
    ctx.fillText(String(data.aqi), 96, 338);

    const scoreWidth = ctx.measureText(String(data.aqi)).width;
    ctx.fillStyle = tier.chartStrokeHex;
    ctx.font = '700 40px "IBM Plex Sans", sans-serif';
    ctx.fillText(statusLabel, 96 + scoreWidth + 28, 304);

    ctx.fillStyle = '#DBEAFE';
    ctx.font = '500 22px "IBM Plex Mono", monospace';
    ctx.fillText(tier.rangeText, 96 + scoreWidth + 28, 342);

    // Spectrum bar
    const barX = 96;
    const barY = 388;
    const barW = 888;
    const barH = 12;
    const segments = [
      {w: 0.1666, color: '#10B981'},
      {w: 0.1666, color: '#FACC15'},
      {w: 0.3333, color: '#EA580C'},
      {w: 0.3335, color: '#E11D48'},
    ];
    let curX = barX;
    for (const seg of segments) {
      ctx.fillStyle = seg.color;
      ctx.fillRect(curX, barY, barW * seg.w, barH);
      curX += barW * seg.w;
    }

    const markerPct = Math.min(1, Math.max(0.02, data.aqi / 300));
    ctx.beginPath();
    ctx.arc(barX + barW * markerPct, barY + barH / 2, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#FACC15';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#0B2249';
    ctx.stroke();

    // 3 Metric Columns at bottom
    const cols = [
      {label: 'PM2.5', val: `${pm25.toFixed(1)} µg/m³`},
      {label: 'PM10', val: `${pm10.toFixed(1)} µg/m³`},
      {label: t.cigaretteMetric.title, val: `~${cigEq} ${t.cigaretteMetric.perDayUnit}`},
    ];
    cols.forEach((col, i) => {
      const cx = 96 + i * 305;
      ctx.fillStyle = '#93C5FD';
      ctx.font = '500 18px "IBM Plex Sans", sans-serif';
      ctx.fillText(col.label.slice(0, 28), cx, 464);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 28px "IBM Plex Mono", monospace';
      ctx.fillText(col.val, cx, 504);
    });

    // Source footer
    ctx.fillStyle = '#93C5FD';
    ctx.font = '500 18px "IBM Plex Mono", monospace';
    ctx.fillText(`${t.shareCard.sourcePrefix}: ${sourceLabel}`, 96, 558);

    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to export PNG'));
      }, 'image/png');
    });
  };

  const handleDownloadPng = async () => {
    setIsExporting(true);
    try {
      const blob = await renderCardBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `breathe-aqi-${data.location.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsExporting(false);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator.share !== 'function') return;
    setIsExporting(true);
    try {
      const blob = await renderCardBlob();
      const file = new File([blob], 'breathe-aqi.png', {type: 'image/png'});
      if (typeof navigator.canShare === 'function' && navigator.canShare({files: [file]})) {
        await navigator.share({
          title: `${data.location.name} · ${data.aqi} AQI`,
          text: summaryText,
          files: [file],
        });
      } else {
        await navigator.share({
          title: `${data.location.name} · ${data.aqi} AQI`,
          text: summaryText,
        });
      }
    } catch {
      // User cancelled share sheet
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard fallback
    }
  };

  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-aqi-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-blue-950/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-xl rounded-2xl border border-blue-200 bg-white p-5 sm:p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2 id="share-aqi-title" className="text-base sm:text-lg font-semibold text-blue-950">
            {t.shareCard.modalTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share modal"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-blue-500 hover:bg-blue-50 hover:text-blue-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Visual Shareable AQI Card Preview (Royal Blue & Yellow) */}
        <div
          className="rounded-2xl bg-[#0B2249] text-white p-6 space-y-5 border border-yellow-400/40"
          style={{
            backgroundImage:
              'radial-gradient(circle at 88% 18%, rgba(250, 204, 21, 0.22), rgba(11, 34, 73, 0) 60%)',
          }}
        >
          <div className="flex items-center justify-between text-[11px] font-mono text-yellow-300">
            <span className="inline-flex items-center gap-2">
              <img
                src="/assets/aistudio/image_526f99a2.png"
                alt="Breathe logo"
                referrerPolicy="no-referrer"
                className="h-5 w-5 rounded-md object-cover bg-blue-950 shrink-0"
              />
              <span>BREATHE · AQI SNAPSHOT</span>
            </span>
            <span className="text-blue-200">
              {t.hero.updated} {data.updatedAt}
            </span>
          </div>

          <div>
            <div className="text-lg sm:text-xl font-bold text-white">{locationLine}</div>
            <div className="mt-2 flex items-baseline gap-4">
              <span className="font-mono text-5xl sm:text-6xl font-bold tracking-tight text-yellow-400 tabular-nums">
                {data.aqi}
              </span>
              <div>
                <div className="text-lg font-bold" style={{color: tier.chartStrokeHex}}>
                  {statusLabel}
                </div>
                <div className="text-xs font-mono text-blue-200">{tier.rangeText}</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-blue-800 text-xs">
            <div>
              <div className="text-blue-300">PM2.5</div>
              <div className="mt-0.5 font-mono text-sm sm:text-base font-semibold tabular-nums">
                {pm25.toFixed(1)} µg/m³
              </div>
            </div>
            <div>
              <div className="text-blue-300">PM10</div>
              <div className="mt-0.5 font-mono text-sm sm:text-base font-semibold tabular-nums">
                {pm10.toFixed(1)} µg/m³
              </div>
            </div>
            <div>
              <div className="text-blue-300 truncate">{t.cigaretteMetric.title}</div>
              <div className="mt-0.5 font-mono text-sm sm:text-base font-semibold tabular-nums">
                ~{cigEq} {t.pinnedComparison.cigaretteEqUnit}
              </div>
            </div>
          </div>

          <div className="text-[11px] font-mono text-blue-300 truncate">
            {t.shareCard.sourcePrefix}: {sourceLabel}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={isExporting}
            className="inline-flex flex-1 min-h-[42px] items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition cursor-pointer whitespace-nowrap"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{isExporting ? t.shareCard.exporting : t.shareCard.downloadPng}</span>
          </button>

          {canNativeShare && (
            <button
              type="button"
              onClick={handleNativeShare}
              disabled={isExporting}
              className="inline-flex flex-1 min-h-[42px] items-center justify-center gap-2 rounded-xl bg-yellow-400 px-4 py-2 text-xs font-semibold text-blue-950 hover:bg-yellow-300 transition cursor-pointer whitespace-nowrap"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
              <span>{t.shareCard.shareNative}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex flex-1 min-h-[42px] items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-2 text-xs font-semibold text-blue-900 hover:bg-blue-100/70 transition cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                <span className="text-emerald-700">{t.shareCard.copied}</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>{t.shareCard.copySummary}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
