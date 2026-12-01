import React from 'react';
import { Check, Package } from 'lucide-react';
import { LiturgicalColor, VESTMENT_ORDER, VESTMENTS } from '../data/vestments';

interface SacristyInventoryProps {
  inventory: Record<LiturgicalColor, boolean>;
  prescribedColor: LiturgicalColor;
  onToggleColor: (color: LiturgicalColor) => void;
  onEnableAll: () => void;
}

export const SacristyInventory: React.FC<SacristyInventoryProps> = ({
  inventory,
  prescribedColor,
  onToggleColor,
  onEnableAll,
}) => {
  const activeCount = VESTMENT_ORDER.filter((c) => inventory[c]).length;
  const allEnabled = activeCount === VESTMENT_ORDER.length;

  return (
    <section
      aria-label="Sacristy Inventory"
      className="bg-[#F4EFE6] border border-[#E3DBCE] rounded-xl p-4"
    >
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#E3DBCE]">
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-medium">
            Parish Setup
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#1C1917] leading-tight flex items-center gap-2">
            <span>Sacristy Inventory</span>
          </h2>
        </div>
        {!allEnabled && (
          <button
            type="button"
            onClick={onEnableAll}
            className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#E3DBCE] bg-[#FBF9F5] text-[#1C1917] hover:bg-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1C1917]"
          >
            Enable All
          </button>
        )}
      </div>

      <p className="mt-2.5 text-xs text-[#57534E] leading-relaxed">
        Select the vestment colors available in your parish sacristy. Unavailable colors are hidden from the daily vestment selector.
      </p>

      <div className="mt-3 space-y-1.5" role="group" aria-label="Parish vestment colors">
        {VESTMENT_ORDER.map((colorKey) => {
          const v = VESTMENTS[colorKey];
          const isInStock = inventory[colorKey];
          const isLastActive = isInStock && activeCount <= 1;
          const isPrescribedToday = colorKey === prescribedColor;

          return (
            <button
              key={colorKey}
              type="button"
              role="switch"
              aria-checked={isInStock}
              disabled={isLastActive}
              onClick={() => onToggleColor(colorKey)}
              title={
                isLastActive
                  ? 'At least one vestment color must remain in the sacristy inventory.'
                  : `Toggle ${v.name} vestment availability`
              }
              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg border text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1C1917] ${
                isInStock
                  ? 'bg-[#FBF9F5] border-[#D6CEBE] text-[#1C1917] hover:bg-white'
                  : 'bg-[#EFEAE0]/60 border-[#E3DBCE] text-[#78716C] hover:bg-[#FBF9F5]/60'
              } ${isLastActive ? 'cursor-not-allowed' : ''}`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`w-4 h-4 rounded-sm border shrink-0 transition-opacity ${
                    isInStock ? 'border-black/15 opacity-100' : 'border-black/10 opacity-40'
                  }`}
                  style={{ backgroundColor: v.swatchHex }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold truncate">{v.name}</span>
                    {isPrescribedToday && (
                      <span className="text-[10px] uppercase tracking-wider text-[#57534E]">
                        Ordo Today
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#57534E] truncate">
                    {v.garmentTitle}
                  </p>
                </div>
              </div>

              <span
                className={`w-6 h-6 rounded-md flex items-center justify-center border shrink-0 transition-colors ${
                  isInStock
                    ? 'bg-[#1C1917] border-[#1C1917] text-[#FBF9F5]'
                    : 'bg-transparent border-[#D6CEBE] text-transparent'
                }`}
                aria-hidden="true"
              >
                <Check className="w-3.5 h-3.5" />
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 pt-2.5 border-t border-[#E3DBCE] flex items-center justify-between text-[11px] text-[#57534E] tabular-nums">
        <span className="inline-flex items-center gap-1.5">
          <Package className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Parish Stock</span>
        </span>
        <span>
          {activeCount} of {VESTMENT_ORDER.length} colors available
        </span>
      </div>
    </section>
  );
};
