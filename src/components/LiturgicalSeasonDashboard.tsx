import React, { useMemo, useState } from 'react';
import { ArrowRight, CalendarDays } from 'lucide-react';
import {
  getSeasonOutlook,
  OutlookDayEntry,
  parseIsoDate,
} from '../data/liturgicalCalendar';
import { LiturgicalColor, VESTMENTS } from '../data/vestments';
import { LiturgicalYearWheel } from './LiturgicalYearWheel';

type OutlookFilter = 'all' | 'shifts' | 'feasts' | 'fasting';

interface LiturgicalSeasonDashboardProps {
  selectedDate: Date;
  overrides: Record<string, LiturgicalColor>;
  inventory: Record<LiturgicalColor, boolean>;
  onSelectDate: (date: Date) => void;
}

export const LiturgicalSeasonDashboard: React.FC<LiturgicalSeasonDashboardProps> = ({
  selectedDate,
  overrides,
  inventory,
  onSelectDate,
}) => {
  const [filter, setFilter] = useState<OutlookFilter>('all');

  const outlook = useMemo(() => getSeasonOutlook(selectedDate, 30), [selectedDate]);

  const filteredEntries = useMemo(() => {
    return outlook.upcomingDays.filter((entry) => {
      if (filter === 'shifts') {
        return entry.isSeasonShift || entry.isColorShift;
      }
      if (filter === 'feasts') {
        return (
          entry.day.rank === 'Solemnity' ||
          entry.day.rank === 'Feast' ||
          entry.day.rank === 'Sunday' ||
          entry.day.rank === 'Memorial'
        );
      }
      if (filter === 'fasting') {
        return entry.fastingRule !== 'none';
      }
      return true;
    });
  }, [outlook.upcomingDays, filter]);

  const nextSeasonDateLabel = parseIsoDate(outlook.nextSeasonIso).toLocaleDateString(
    'en-US',
    { month: 'short', day: 'numeric', year: 'numeric' }
  );

  const handleJump = (entry: OutlookDayEntry) => {
    onSelectDate(parseIsoDate(entry.isoDate));
  };

  return (
    <div className="pt-2 sm:pt-4 space-y-6 sm:space-y-8">
      <div className="pb-5 border-b border-[#E3DBCE] flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-medium">
            30-Day Parish Planning
          </p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-[#1C1917]">
            Liturgical Season Summary
          </h2>
          <p className="mt-1 text-sm text-[#57534E]">
            Active lectionary cycles, fasting observances, solemnities, and vestment transitions for the next 30 days.
          </p>
        </div>
        <CalendarDays className="w-5 h-5 text-[#57534E] shrink-0 mt-1" aria-hidden="true" />
      </div>

      {/* Summary Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-[#F4EFE6] border border-[#E3DBCE] rounded-xl p-4">
          <p className="text-[11px] uppercase tracking-[0.12em] text-[#57534E] font-medium">
            Lectionary Cycles
          </p>
          <p className="mt-1.5 font-display text-2xl font-semibold text-[#1C1917] tabular-nums">
            {outlook.sundayCycle} · {outlook.weekdayCycle}
          </p>
          <p className="mt-1 text-xs text-[#57534E]">
            Season: {outlook.currentSeason}
          </p>
        </div>

        <div className="bg-[#F4EFE6] border border-[#E3DBCE] rounded-xl p-4">
          <p className="text-[11px] uppercase tracking-[0.12em] text-[#57534E] font-medium">
            Next Season Shift
          </p>
          <p className="mt-1.5 font-display text-2xl font-semibold text-[#1C1917] tabular-nums">
            In {outlook.daysUntilNextSeason}{' '}
            {outlook.daysUntilNextSeason === 1 ? 'day' : 'days'}
          </p>
          <p className="mt-1 text-xs text-[#57534E] truncate" title={outlook.nextSeasonTitle}>
            {outlook.nextSeason} · {nextSeasonDateLabel}
          </p>
        </div>

        <div className="bg-[#F4EFE6] border border-[#E3DBCE] rounded-xl p-4">
          <p className="text-[11px] uppercase tracking-[0.12em] text-[#57534E] font-medium">
            Feasts &amp; Memorials
          </p>
          <p className="mt-1.5 font-display text-2xl font-semibold text-[#1C1917] tabular-nums">
            {outlook.solemnityAndFeastCount} days
          </p>
          <p className="mt-1 text-xs text-[#57534E]">
            Next 30 days · {outlook.shiftCount} vestment shifts
          </p>
        </div>

        <div className="bg-[#F4EFE6] border border-[#E3DBCE] rounded-xl p-4">
          <p className="text-[11px] uppercase tracking-[0.12em] text-[#57534E] font-medium">
            Fasting &amp; Penance
          </p>
          <p className="mt-1.5 font-display text-2xl font-semibold text-[#1C1917] tabular-nums">
            {outlook.fastingAndPenanceCount}{' '}
            {outlook.fastingAndPenanceCount === 1 ? 'day' : 'days'}
          </p>
          <p className="mt-1 text-xs text-[#57534E]">
            Fridays &amp; canonical fast days
          </p>
        </div>
      </div>

      {/* D3 Annual Liturgical Year Cycle Progression Wheel */}
      <LiturgicalYearWheel
        selectedDate={selectedDate}
        onSelectDate={onSelectDate}
      />

      {/* Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Filter 30-day liturgical outlook"
          className="w-full sm:w-auto flex flex-nowrap overflow-x-auto no-scrollbar sm:inline-flex sm:flex-wrap items-center gap-1 p-1 bg-[#F4EFE6] border border-[#E3DBCE] rounded-lg"
        >
          {(
            [
              { id: 'all', label: `All 30 Days (${outlook.upcomingDays.length})` },
              { id: 'shifts', label: `Liturgical Shifts (${outlook.shiftCount})` },
              { id: 'feasts', label: 'Sundays & Feasts' },
              { id: 'fasting', label: `Fasting & Penance (${outlook.fastingAndPenanceCount})` },
            ] as Array<{ id: OutlookFilter; label: string }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              aria-pressed={filter === item.id}
              className={`min-h-[38px] sm:min-h-0 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1C1917] ${
                filter === item.id
                  ? 'bg-[#1C1917] text-[#FBF9F5]'
                  : 'text-[#44403C] hover:text-[#1C1917]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <p className="text-xs text-[#57534E]">
          Select any row to open that day&apos;s Missal &amp; vestments.
        </p>
      </div>

      {/* 30-Day Ledger */}
      <div className="border border-[#E3DBCE] rounded-xl overflow-hidden bg-[#FBF9F5]">
        {filteredEntries.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#57534E]">
            No liturgical entries match this filter in the next 30 days.
          </div>
        ) : (
          <div className="divide-y divide-[#E3DBCE]">
            {filteredEntries.map((entry) => {
              const prescribedV = VESTMENTS[entry.day.prescribedColor];
              const overrideColor = overrides[entry.isoDate];
              const effectiveColor = overrideColor ?? entry.day.prescribedColor;
              const effectiveV = VESTMENTS[effectiveColor];
              const inStock = inventory[effectiveColor];
              const isSelected = entry.isoDate === outlook.startDateIso;

              return (
                <button
                  key={entry.isoDate}
                  type="button"
                  onClick={() => handleJump(entry)}
                  className={`w-full text-left px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1C1917] ${
                    isSelected
                      ? 'bg-[#F4EFE6]'
                      : 'hover:bg-[#F4EFE6]/60'
                  }`}
                >
                  <div className="flex items-start gap-3 sm:gap-4 min-w-0">
                    {/* Date column */}
                    <div className="w-16 sm:w-20 shrink-0 tabular-nums">
                      <p className="text-xs font-semibold text-[#1C1917]">
                        {entry.monthDayLabel}
                      </p>
                      <p className="text-[11px] text-[#57534E]">
                        {entry.dayOfWeekShort}
                      </p>
                    </div>

                    {/* Celebration & shifts */}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] uppercase tracking-[0.1em] text-[#57534E]">
                        <span>{entry.day.rank}</span>
                        <span aria-hidden="true">·</span>
                        <span>{entry.day.season}</span>
                        {entry.isSeasonShift && entry.previousSeason && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-[#991B1B]">
                              Season Shift: {entry.previousSeason} → {entry.day.season}
                            </span>
                          </>
                        )}
                      </div>

                      <p className="mt-0.5 font-display text-lg sm:text-xl font-semibold text-[#1C1917] leading-snug">
                        {entry.day.title}
                      </p>

                      {entry.fastingRule !== 'none' && (
                        <p className="mt-1 text-xs font-medium text-[#991B1B]">
                          {entry.fastingLabel}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Vestment & Transition Indicator */}
                  <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 shrink-0 pl-0 sm:pl-0">
                    <div className="text-left sm:text-right">
                      <div className="inline-flex flex-wrap items-center gap-2 text-xs font-medium text-[#1C1917]">
                        <span
                          className="w-3 h-3 rounded-sm border border-black/15 inline-block shrink-0"
                          style={{ backgroundColor: effectiveV.swatchHex }}
                          aria-hidden="true"
                        />
                        {entry.isColorShift && entry.previousColor ? (
                          <span className="inline-flex items-center gap-1 whitespace-nowrap">
                            <span className="text-[#57534E]">
                              {VESTMENTS[entry.previousColor].name}
                            </span>
                            <ArrowRight className="w-3 h-3 text-[#57534E]" aria-hidden="true" />
                            <span>{prescribedV.name}</span>
                          </span>
                        ) : (
                          <span>{effectiveV.name}</span>
                        )}
                      </div>

                      <p className="text-[11px] text-[#57534E]">
                        {overrideColor
                          ? 'Custom override'
                          : !inStock
                          ? 'Not in parish stock'
                          : entry.day.gloria
                          ? 'Gloria · Creed'
                          : 'Ordinary feria'}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
