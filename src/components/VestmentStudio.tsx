import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Shirt } from 'lucide-react';
import { LiturgicalColor, VESTMENTS } from '../data/vestments';

interface VestmentStudioProps {
  activeColor: LiturgicalColor;
  prescribedColor: LiturgicalColor;
  availableColors: LiturgicalColor[];
  celebrationTitle: string;
  onSelectColor: (color: LiturgicalColor) => void;
  onResetToPrescribed: () => void;
}

export const VestmentStudio: React.FC<VestmentStudioProps> = ({
  activeColor,
  prescribedColor,
  availableColors,
  celebrationTitle,
  onSelectColor,
  onResetToPrescribed,
}) => {
  const activeVestment = VESTMENTS[activeColor];
  const prescribedVestment = VESTMENTS[prescribedColor];
  const isPrescribedAvailable = availableColors.includes(prescribedColor);
  const isOverridden = activeColor !== prescribedColor;

  const [prevColor, setPrevColor] = useState<LiturgicalColor>(activeColor);
  const [scanKey, setScanKey] = useState<number>(0);
  const [isSweeping, setIsSweeping] = useState<boolean>(false);
  const [imgError, setImgError] = useState<boolean>(false);
  const lastColorRef = useRef<LiturgicalColor>(activeColor);

  useEffect(() => {
    if (lastColorRef.current !== activeColor) {
      setPrevColor(lastColorRef.current);
      lastColorRef.current = activeColor;
      setImgError(false);
      setScanKey((k) => k + 1);
      setIsSweeping(true);
      const timer = window.setTimeout(() => {
        setIsSweeping(false);
      }, 820);
      return () => window.clearTimeout(timer);
    }
  }, [activeColor]);

  const prevVestment = VESTMENTS[prevColor];

  return (
    <section
      aria-label="Sacristy Vestment Selector"
      className="bg-[#F4EFE6] border border-[#E3DBCE] rounded-xl p-4"
    >
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E3DBCE]">
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-medium">
            Sacristy Vestments
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#1C1917] leading-tight">
            {activeVestment.name} ({activeVestment.latinName})
          </h2>
        </div>
        {isOverridden && isPrescribedAvailable && (
          <button
            type="button"
            onClick={onResetToPrescribed}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#E3DBCE] bg-[#FBF9F5] text-[#1C1917] hover:bg-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1917]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restore {prescribedVestment.name}</span>
          </button>
        )}
      </div>

      {/* Priest Portrait Frame with Horizontal Vesting Reveal */}
      <div className="mt-3 relative aspect-[3/4] w-full overflow-hidden rounded-lg border border-[#E3DBCE] bg-[#E8E1D5]">
        {/* Base previous vestment layer during transition */}
        {isSweeping && prevColor !== activeColor && (
          <img
            src={prevVestment.imageUrl}
            alt={`Priest vested in ${prevVestment.name} chasuble`}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-top"
          />
        )}

        {/* Active vestment portrait */}
        {!imgError ? (
          <img
            key={`vestment-${activeColor}-${scanKey}`}
            src={activeVestment.imageUrl}
            alt={`Catholic priest in ${activeVestment.name} chasuble and white alb for ${celebrationTitle}`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={`absolute inset-0 w-full h-full object-cover object-top ${
              isSweeping ? 'vestment-reveal' : ''
            }`}
          />
        ) : (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center"
            style={{ backgroundColor: activeVestment.softBg }}
          >
            <Shirt
              className="w-12 h-12 mb-3"
              style={{ color: activeVestment.swatchHex }}
            />
            <p className="font-display text-2xl font-semibold text-[#1C1917]">
              {activeVestment.garmentTitle}
            </p>
            <p className="mt-1 text-xs text-[#57534E] max-w-xs">
              {activeVestment.fabricNote}
            </p>
          </div>
        )}

        {/* Subtle luminous scan line during vestment swap */}
        {isSweeping && (
          <div
            key={`scan-${scanKey}`}
            aria-hidden="true"
            className="vestment-scanline pointer-events-none absolute left-0 right-0 h-0.5 z-10"
            style={{
              backgroundColor: activeVestment.swatchHex,
              boxShadow: `0 0 14px 3px ${activeVestment.swatchHex}`,
            }}
          />
        )}

        {/* Measured bottom scrim for legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/35 to-transparent"
        />

        <div className="absolute inset-x-0 bottom-0 p-3.5 text-[#FBF9F5]">
          <p className="text-[11px] uppercase tracking-[0.12em] text-stone-200">
            {!isPrescribedAvailable
              ? `Sacristy Substitution · Ordo: ${prescribedVestment.name}`
              : isOverridden
              ? `Manual Override · Prescribed: ${prescribedVestment.name}`
              : `Prescribed by Roman Ordo · ${activeVestment.name}`}
          </p>
          <p className="font-display text-lg font-medium leading-snug text-white">
            {activeVestment.garmentTitle}
          </p>
        </div>
      </div>

      {/* Available Parish Vestment Selector */}
      <div className="mt-3">
        <div className="flex items-center justify-between gap-2 mb-2">
          <p className="text-xs font-medium text-[#57534E]">
            Change Vestment for Today
          </p>
          {!isPrescribedAvailable && (
            <span className="text-[11px] text-[#991B1B] font-medium">
              {prescribedVestment.name} not in inventory
            </span>
          )}
        </div>
        <div
          role="radiogroup"
          aria-label="Liturgical vestment color"
          className="grid gap-1.5"
          style={{
            gridTemplateColumns: `repeat(${Math.max(1, availableColors.length)}, minmax(0, 1fr))`,
          }}
        >
          {availableColors.map((colorKey) => {
            const v = VESTMENTS[colorKey];
            const isSelected = colorKey === activeColor;
            const isPrescribed = colorKey === prescribedColor;

            return (
              <button
                key={colorKey}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectColor(colorKey)}
                className={`min-h-[44px] min-w-0 flex flex-col items-center justify-center py-2 px-0.5 sm:px-1 rounded-lg border text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1C1917] ${
                  isSelected
                    ? 'bg-[#1C1917] text-[#FBF9F5] border-[#1C1917]'
                    : 'bg-[#FBF9F5] text-[#1C1917] border-[#E3DBCE] hover:bg-white'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full border mb-1 shrink-0 ${
                    isSelected ? 'border-white/80' : 'border-black/15'
                  }`}
                  style={{ backgroundColor: v.swatchHex }}
                  aria-hidden="true"
                />
                <span className="text-[10px] sm:text-[11px] font-medium leading-tight truncate max-w-full px-0.5">
                  {colorKey === 'white' ? 'White' : v.name}
                </span>
                <span
                  className={`text-[9px] sm:text-[10px] leading-tight mt-0.5 ${
                    isSelected ? 'text-stone-300' : 'text-[#57534E]'
                  }`}
                >
                  {isPrescribed ? 'Ordo' : '\u00A0'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Liturgical Symbolism */}
      <div className="mt-3 pt-3 border-t border-[#E3DBCE] text-xs text-[#44403C] leading-relaxed">
        <p>
          <span className="font-semibold text-[#1C1917]">Liturgical use:</span>{' '}
          {activeVestment.occasions}.
        </p>
        <p className="mt-1 text-[#57534E]">{activeVestment.symbolism}</p>
      </div>
    </section>
  );
};
