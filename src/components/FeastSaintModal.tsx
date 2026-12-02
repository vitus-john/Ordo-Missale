import React, { useEffect } from 'react';
import { Compass, X } from 'lucide-react';
import { getFeastBiographyForDay } from '../data/feastBiographies';
import { LiturgicalDay, parseIsoDate } from '../data/liturgicalCalendar';
import { LiturgicalColor, VESTMENTS } from '../data/vestments';
import { SacredIconographySvg, SaintPortrait } from './SaintPortrait';

interface FeastSaintModalProps {
  isOpen: boolean;
  day: LiturgicalDay;
  activeColor: LiturgicalColor;
  onClose: () => void;
  onBrowseAllSaints?: () => void;
}

export const FeastSaintModal: React.FC<FeastSaintModalProps> = ({
  isOpen,
  day,
  activeColor,
  onClose,
  onBrowseAllSaints,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const bio = getFeastBiographyForDay(day);
  const vestment = VESTMENTS[activeColor];
  const dateLabel = parseIsoDate(day.isoDate).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-black/55 backdrop-blur-[2px]"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="feast-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl border border-[#E3DBCE] bg-[#FBF9F5] text-[#1C1917] shadow-2xl overflow-hidden flex flex-col max-h-[86dvh]"
      >
        {/* Header Bar */}
        <div className="px-4 sm:px-6 py-4 bg-[#F4EFE6] border-b border-[#E3DBCE] flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-medium tabular-nums">
              {dateLabel} · {day.rank}
            </p>
            <h2
              id="feast-modal-title"
              className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#1C1917] leading-tight text-balance"
            >
              {bio.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close biography modal"
            className="min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center p-2 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] text-[#1C1917] hover:bg-white transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 space-y-5 overflow-y-auto flex-1">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 pb-5 border-b border-[#E3DBCE]">
            <div className="shrink-0 text-center w-44 sm:w-44">
              {bio.portraitCategory ? (
                <div className="rounded-xl overflow-hidden border border-[#E3DBCE]">
                  <SaintPortrait
                    portraitCategory={bio.portraitCategory}
                    iconType={bio.iconType}
                    accentHex={vestment.swatchHex}
                    alt={`Sacred portrait for ${bio.title}`}
                    aspectClass="aspect-[3/4]"
                  />
                </div>
              ) : (
                <SacredIconographySvg
                  iconType={bio.iconType}
                  accentHex={vestment.swatchHex}
                />
              )}
              <p className="mt-2 font-missal italic text-[11px] text-[#57534E] leading-relaxed">
                {bio.portraitCaption ?? bio.iconCaption}
              </p>
            </div>

            <div className="space-y-2.5 text-sm flex-1">
              <p className="font-semibold text-[#991B1B]">{bio.subtitle}</p>
              <p className="text-xs text-[#57534E]">
                <strong className="text-[#1C1917]">Context:</strong> {bio.eraOrContext}
              </p>
              <p className="text-xs text-[#57534E]">
                <strong className="text-[#1C1917]">Theme &amp; Patronage:</strong>{' '}
                {bio.patronageOrTheme}
              </p>
              <p className="text-xs text-[#57534E]">
                <strong className="text-[#1C1917]">Liturgical Color:</strong>{' '}
                {vestment.name}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs uppercase tracking-[0.14em] text-[#57534E] font-semibold">
              Biography &amp; Sacred Tradition
            </h3>
            <p className="font-missal text-[16px] leading-[1.75] text-[#1C1917]">
              {bio.biography}
            </p>
            <p className="font-missal italic text-sm text-[#57534E] pt-2 border-t border-[#E3DBCE]/70">
              {bio.liturgicalNote}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#F4EFE6] border-t border-[#E3DBCE] flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 shrink-0">
          {onBrowseAllSaints ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onBrowseAllSaints();
              }}
              className="min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] text-[#1C1917] text-xs font-medium hover:bg-white transition-colors whitespace-nowrap"
            >
              <Compass className="w-3.5 h-3.5 text-[#991B1B]" />
              <span>Browse All 12 Months of Saints →</span>
            </button>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded-lg bg-[#1C1917] text-[#FBF9F5] text-xs font-medium hover:bg-[#292524] transition-colors whitespace-nowrap"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
