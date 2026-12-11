import React, {useState} from 'react';
import {Download, Share, Smartphone, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'primary' | 'secondary' | 'accent';
  label?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'primary',
  label = 'Add to Home Screen',
}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) return;
    } else {
      setShowGuide(true);
    }
  };

  const buttonClass =
    variant === 'accent'
      ? 'inline-flex min-h-[38px] items-center justify-center gap-2 rounded-xl bg-yellow-400 px-3.5 py-1.5 text-xs font-semibold text-blue-950 hover:bg-yellow-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 transition whitespace-nowrap shrink-0 cursor-pointer'
      : variant === 'primary'
        ? 'inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 transition whitespace-nowrap shrink-0 cursor-pointer'
        : 'inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2 text-xs font-semibold text-blue-900 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 transition whitespace-nowrap shrink-0 cursor-pointer';

  return (
    <>
      <button type="button" onClick={handleClick} className={buttonClass}>
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{label}</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-blue-950/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-blue-200 bg-white p-6 shadow-xl text-blue-950">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-blue-800">
                  <Smartphone className="h-4 w-4" aria-hidden="true" />
                </div>
                <h3 id="install-guide-title" className="text-base font-semibold text-blue-950">
                  Add Breathe to Your Home Screen
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-blue-500 hover:bg-blue-50 hover:text-blue-900 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-3 text-sm text-slate-600">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-blue-800 mt-0.5">1.</span>
                  <span>
                    Tap the <strong className="text-blue-950 inline-flex items-center gap-1">Share <Share className="h-3.5 w-3.5 inline" /></strong> button in the Safari toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-blue-800 mt-0.5">2.</span>
                  <span>
                    Scroll down and tap <strong className="text-blue-950">Add to Home Screen</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-blue-800 mt-0.5">3.</span>
                  <span>
                    Tap <strong className="text-blue-950">Add</strong> — Breathe opens in standalone mode with real-time AQI updates.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-3 text-sm text-slate-600">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-blue-800 mt-0.5">1.</span>
                  <span>
                    Open your browser menu (<strong className="text-blue-950">⋮</strong> in Chrome/Edge on Android or desktop).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-blue-800 mt-0.5">2.</span>
                  <span>
                    Choose <strong className="text-blue-950">Install app</strong> or <strong className="text-blue-950">Add to Home screen</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-blue-800 mt-0.5">3.</span>
                  <span>
                    Long-press the installed app icon anytime to jump straight to <strong className="text-blue-950">Live AQI Widget</strong>.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full min-h-[44px] rounded-xl bg-blue-700 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
