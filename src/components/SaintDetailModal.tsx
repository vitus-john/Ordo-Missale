import React, { useEffect } from 'react';
import { BookMarked, X } from 'lucide-react';
import { SaintEntry } from '../data/saintsCatalog';
import { VESTMENTS } from '../data/vestments';
import { SaintPortrait } from './SaintPortrait';

interface SaintDetailModalProps {
  saint: SaintEntry | null;
  onClose: () => void;
  onOpenFeastInMissal?: (month: number, day: number) => void;
}

export const SaintDetailModal: React.FC<SaintDetailModalProps> = ({
  saint,
  onClose,
  onOpenFeastInMissal,
}) => {
  useEffect(() => {
    if (!saint) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [saint, onClose]);

  if (!saint) return null;

  const vestment = VESTMENTS[saint.liturgicalColor];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-black/60 backdrop-blur-[2px]"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="saint-detail-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl rounded-2xl border border-[#E3DBCE] bg-[#FBF9F5] text-[#1C1917] shadow-2xl overflow-hidden flex flex-col max-h-[88dvh]"
      >
        {/* Top Header */}
        <div className="px-4 sm:px-6 py-4 bg-[#F4EFE6] border-b border-[#E3DBCE] flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-medium tabular-nums flex items-center gap-2">
              <span
                aria-hidden="true"
                className="w-2.5 h-2.5 rounded-sm inline-block shrink-0 border border-[#1C1917]/15"
                style={{ backgroundColor: vestment.swatchHex }}
              />
              <span>
                {saint.feastDate} · {saint.rank} · {vestment.name} Vestments
              </span>
            </p>
            <h2
              id="saint-detail-modal-title"
              className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#1C1917] leading-tight text-balance"
            >
              {saint.name}
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm font-medium text-[#991B1B]">
              {saint.title}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close saint biography"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center p-2 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] text-[#1C1917] hover:bg-white transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Editorial Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            {/* Portrait Plate Column */}
            <div className="md:col-span-5 space-y-2.5">
              <div className="max-w-[260px] mx-auto md:max-w-none rounded-xl overflow-hidden border border-[#E3DBCE]">
                <SaintPortrait
                  portraitCategory={saint.portraitCategory}
                  iconType={saint.iconType}
                  accentHex={vestment.swatchHex}
                  alt={`Sacred portrait honoring ${saint.name}`}
                  aspectClass="aspect-[3/4]"
                />
              </div>
              <p className="font-missal italic text-xs text-[#57534E] text-center md:text-left leading-relaxed">
                Plate · {saint.portraitCaption} ({saint.iconCaption})
              </p>
            </div>

            {/* Archival Biography Column */}
            <div className="md:col-span-7 space-y-5">
              <dl className="divide-y divide-[#E3DBCE] border-y border-[#E3DBCE] text-xs">
                <div className="py-2 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="uppercase tracking-[0.1em] text-[#57534E] font-medium">
                    Historical Era
                  </dt>
                  <dd className="text-[#1C1917] font-medium sm:text-right">{saint.era}</dd>
                </div>
                <div className="py-2 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="uppercase tracking-[0.1em] text-[#57534E] font-medium">
                    Patronage
                  </dt>
                  <dd className="text-[#1C1917] font-medium sm:text-right">
                    {saint.patronage}
                  </dd>
                </div>
                <div className="py-2 flex flex-col sm:flex-row sm:justify-between gap-1">
                  <dt className="uppercase tracking-[0.1em] text-[#57534E] font-medium">
                    Feast Observance
                  </dt>
                  <dd className="text-[#1C1917] font-medium tabular-nums sm:text-right">
                    {saint.feastDate} · {saint.rank}
                  </dd>
                </div>
              </dl>

              <div className="space-y-2.5">
                <h3 className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-semibold">
                  Life &amp; Witness
                </h3>
                <p className="font-missal text-[16px] leading-[1.78] text-[#1C1917] first-letter:text-4xl first-letter:font-display first-letter:font-semibold first-letter:float-left first-letter:mr-2.5 first-letter:mt-1 first-letter:text-[#991B1B] first-letter:leading-none">
                  {saint.biography}
                </p>
              </div>

              <div className="rounded-xl border border-[#E3DBCE] bg-[#F4EFE6]/70 p-4 space-y-1.5">
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#991B1B] font-semibold">
                  Collect &amp; Devotional Prayer
                </p>
                <p className="font-missal italic text-sm sm:text-[15px] leading-relaxed text-[#1C1917]">
                  “{saint.shortPrayer}”
                </p>
              </div>

              <p className="text-xs text-[#57534E] leading-relaxed">
                <strong className="text-[#1C1917]">Liturgical Note:</strong> {saint.liturgicalNote}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#F4EFE6] border-t border-[#E3DBCE] flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] text-[#1C1917] text-xs font-medium hover:bg-white transition-colors whitespace-nowrap"
          >
            Close Biography
          </button>

          {onOpenFeastInMissal && (
            <button
              type="button"
              onClick={() => {
                onOpenFeastInMissal(saint.month, saint.day);
                onClose();
              }}
              className="min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#1C1917] text-[#FBF9F5] text-xs font-medium hover:bg-[#292524] transition-colors whitespace-nowrap"
            >
              <BookMarked className="w-3.5 h-3.5" />
              <span>Open {saint.feastDate} in Daily Missal →</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
