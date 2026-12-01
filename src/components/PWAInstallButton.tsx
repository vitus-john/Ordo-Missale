import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { canInstall, hasNativePrompt, isInstalled, isIOS, promptInstall } =
    usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled || !canInstall) return null;

  const handleClick = async () => {
    if (hasNativePrompt) {
      await promptInstall();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-lg border border-[#E3DBCE] bg-[#F4EFE6] text-xs font-medium text-[#1C1917] hover:bg-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1917]"
        title="Install Ordo Missale app on this device"
        aria-label="Install Ordo Missale app"
      >
        <Download className="w-3.5 h-3.5 text-[#991B1B] shrink-0" />
        <span className="hidden sm:inline">Install App</span>
        <span className="sm:hidden">Install</span>
      </button>

      {showIOSGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-pwa-title"
          className="fixed inset-0 z-50 bg-[#1C1917]/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#E3DBCE] bg-[#FBF9F5] p-5 sm:p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-medium">
                  Install Ordo Missale
                </p>
                <h3
                  id="ios-pwa-title"
                  className="mt-1 font-display text-2xl font-semibold text-[#1C1917]"
                >
                  Add to Home Screen
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Close installation instructions"
                className="p-2 rounded-lg text-[#57534E] hover:bg-[#F4EFE6]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ol className="space-y-2.5 text-sm text-[#44403C]">
              <li className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-[#1C1917] text-[#FBF9F5] text-xs font-semibold flex items-center justify-center shrink-0">
                  1
                </span>
                <span>
                  Tap the <Share className="inline w-4 h-4 mx-0.5 text-[#1C1917]" />{' '}
                  <strong>Share</strong> button in Safari.
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-[#1C1917] text-[#FBF9F5] text-xs font-semibold flex items-center justify-center shrink-0">
                  2
                </span>
                <span>
                  Scroll down and tap <strong>Add to Home Screen</strong>.
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-[#1C1917] text-[#FBF9F5] text-xs font-semibold flex items-center justify-center shrink-0">
                  3
                </span>
                <span>
                  Tap <strong>Add</strong> to use Ordo Missale offline like a native app.
                </span>
              </li>
            </ol>
          </div>
        </div>
      )}
    </>
  );
};
