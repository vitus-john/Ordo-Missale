import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { FeastIconType, getFeastBiographyForDay } from '../data/feastBiographies';
import { LiturgicalDay, parseIsoDate } from '../data/liturgicalCalendar';
import { LiturgicalColor, VESTMENTS } from '../data/vestments';

interface FeastSaintModalProps {
  isOpen: boolean;
  day: LiturgicalDay;
  activeColor: LiturgicalColor;
  onClose: () => void;
}

const SacredIconographySvg: React.FC<{
  iconType: FeastIconType;
  accentHex: string;
}> = ({ iconType, accentHex }) => {
  return (
    <svg
      viewBox="0 0 180 180"
      className="w-36 h-36 sm:w-40 sm:h-40 mx-auto block"
      role="img"
      aria-label="Liturgical sacred emblem"
    >
      {/* Archival Medallion Frame */}
      <circle cx="90" cy="90" r="82" fill="#1C1917" stroke={accentHex} strokeWidth="2.5" />
      <circle
        cx="90"
        cy="90"
        r="73"
        fill="none"
        stroke="#D6CEBE"
        strokeOpacity="0.35"
        strokeWidth="1"
        strokeDasharray="3 4"
      />
      <circle cx="90" cy="90" r="56" fill={accentHex} fillOpacity="0.16" />

      {iconType === 'saltire' && (
        <g stroke="#FDE68A" strokeLinecap="round">
          <line x1="52" y1="52" x2="128" y2="128" strokeWidth="8" />
          <line x1="128" y1="52" x2="52" y2="128" strokeWidth="8" />
          <circle cx="90" cy="90" r="10" fill={accentHex} stroke="#FDE68A" strokeWidth="2" />
        </g>
      )}

      {iconType === 'marian' && (
        <g>
          {/* Crown of 12 stars */}
          <path
            d="M 66 56 L 73 42 L 82 50 L 90 36 L 98 50 L 107 42 L 114 56 Z"
            fill="#FDE68A"
          />
          <text
            x="90"
            y="118"
            textAnchor="middle"
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontSize="56"
            fontWeight="600"
            fill="#FBF9F5"
          >
            M
          </text>
          <line x1="90" y1="62" x2="90" y2="132" stroke="#FDE68A" strokeWidth="2" />
        </g>
      )}

      {iconType === 'martyr_palm' && (
        <g fill="none" stroke="#FDE68A" strokeLinecap="round">
          <path d="M 90 138 Q 92 92 98 44" strokeWidth="3.5" />
          <path d="M 93 114 Q 68 104 60 88" strokeWidth="2.2" />
          <path d="M 94 96 Q 66 84 62 68" strokeWidth="2.2" />
          <path d="M 96 76 Q 74 64 70 50" strokeWidth="2.2" />
          <path d="M 94 110 Q 118 100 124 84" strokeWidth="2.2" />
          <path d="M 95 92 Q 120 80 124 64" strokeWidth="2.2" />
          <path d="M 97 72 Q 116 60 118 46" strokeWidth="2.2" />
          <ellipse cx="90" cy="138" rx="22" ry="6" strokeWidth="2" />
        </g>
      )}

      {iconType === 'chi_rho' && (
        <g stroke="#FDE68A" strokeLinecap="round" fill="none">
          <line x1="64" y1="54" x2="116" y2="126" strokeWidth="5" />
          <line x1="116" y1="54" x2="64" y2="126" strokeWidth="5" />
          <line x1="90" y1="38" x2="90" y2="142" strokeWidth="5" />
          <path d="M 90 40 A 16 16 0 1 1 90 72" strokeWidth="4.5" />
        </g>
      )}

      {iconType === 'chalice' && (
        <g fill="none" stroke="#FDE68A" strokeWidth="2.5" strokeLinecap="round">
          <circle cx="90" cy="56" r="16" fill="#FBF9F5" stroke="#FDE68A" strokeWidth="2" />
          <line x1="90" y1="45" x2="90" y2="67" stroke={accentHex} strokeWidth="1.5" />
          <line x1="80" y1="56" x2="100" y2="56" stroke={accentHex} strokeWidth="1.5" />
          <path d="M 66 82 L 114 82 Q 110 108 90 112 Q 70 108 66 82 Z" fill="#FDE68A" fillOpacity="0.22" />
          <line x1="90" y1="112" x2="90" y2="134" strokeWidth="4" />
          <ellipse cx="90" cy="136" rx="20" ry="5" fill="#FDE68A" fillOpacity="0.35" />
        </g>
      )}

      {iconType === 'advent_crown' && (
        <g>
          <ellipse cx="90" cy="118" rx="44" ry="14" fill="none" stroke="#4D7C0F" strokeWidth="7" />
          {[60, 80, 100, 120].map((x, idx) => (
            <g key={x}>
              <rect
                x={x - 3}
                y={idx === 2 ? 78 : 74}
                width="6"
                height={idx === 2 ? 32 : 36}
                rx="1.5"
                fill={idx === 2 ? '#DB2777' : '#7C3AED'}
              />
              <ellipse cx={x} cy={idx === 2 ? 72 : 68} rx="3" ry="5" fill="#FDE047" />
            </g>
          ))}
        </g>
      )}

      {iconType === 'dove' && (
        <g fill="none" stroke="#FDE68A" strokeWidth="2.2">
          <circle cx="90" cy="90" r="38" strokeOpacity="0.45" />
          <path
            d="M 60 92 Q 76 68 90 86 Q 104 68 120 92 Q 102 104 90 98 Q 78 104 60 92 Z"
            fill="#FBF9F5"
            stroke="#FDE68A"
          />
          <line x1="90" y1="42" x2="90" y2="62" />
          <line x1="72" y1="48" x2="80" y2="66" />
          <line x1="108" y1="48" x2="100" y2="66" />
        </g>
      )}

      {iconType === 'keys_sword' && (
        <g stroke="#FDE68A" strokeWidth="3" fill="none" strokeLinecap="round">
          <circle cx="72" cy="118" r="10" />
          <line x1="79" y1="111" x2="114" y2="56" />
          <line x1="108" y1="65" x2="118" y2="71" />
          <line x1="114" y1="56" x2="124" y2="62" />
          <line x1="108" y1="118" x2="66" y2="56" />
          <line x1="94" y1="114" x2="112" y2="104" />
        </g>
      )}

      {iconType === 'cross' && (
        <g fill="#FDE68A">
          <rect x="84" y="42" width="12" height="96" rx="2" />
          <rect x="56" y="68" width="68" height="12" rx="2" />
          <circle cx="90" cy="74" r="18" fill="none" stroke="#FBF9F5" strokeWidth="1.5" />
        </g>
      )}

      {iconType === 'lily' && (
        <g fill="none" stroke="#FDE68A" strokeWidth="2.2" strokeLinecap="round">
          <line x1="90" y1="138" x2="90" y2="66" strokeWidth="3" />
          <ellipse cx="78" cy="68" rx="7" ry="16" transform="rotate(-28 78 68)" fill="#FBF9F5" />
          <ellipse cx="102" cy="68" rx="7" ry="16" transform="rotate(28 102 68)" fill="#FBF9F5" />
          <ellipse cx="90" cy="60" rx="6" ry="18" fill="#FEFCE8" />
        </g>
      )}
    </svg>
  );
};

export const FeastSaintModal: React.FC<FeastSaintModalProps> = ({
  isOpen,
  day,
  activeColor,
  onClose,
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
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-black/55"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="feast-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-xl border border-[#E3DBCE] bg-[#FBF9F5] text-[#1C1917] shadow-2xl overflow-hidden"
      >
        {/* Header Bar */}
        <div className="px-4 sm:px-6 py-4 bg-[#F4EFE6] border-b border-[#E3DBCE] flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-medium tabular-nums">
              {dateLabel} · {day.rank}
            </p>
            <h2
              id="feast-modal-title"
              className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#1C1917] leading-tight"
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
        <div className="p-4 sm:p-6 space-y-5 max-h-[75dvh] overflow-y-auto">
          <div className="flex flex-col sm:flex-row items-center gap-5 pb-5 border-b border-[#E3DBCE]">
            <div className="shrink-0 text-center">
              <SacredIconographySvg
                iconType={bio.iconType}
                accentHex={vestment.swatchHex}
              />
              <p className="mt-2 font-missal italic text-[11px] text-[#57534E] max-w-[190px]">
                {bio.iconCaption}
              </p>
            </div>

            <div className="space-y-2 text-sm">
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
        <div className="px-4 sm:px-6 py-3.5 bg-[#F4EFE6] border-t border-[#E3DBCE] flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] sm:min-h-0 w-full sm:w-auto px-4 py-2 rounded-lg bg-[#1C1917] text-[#FBF9F5] text-xs font-medium hover:bg-[#292524] transition-colors"
          >
            Return to Calendar
          </button>
        </div>
      </div>
    </div>
  );
};
