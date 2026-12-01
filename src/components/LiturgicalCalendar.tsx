import React from 'react';
import { BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatIsoDate, getLiturgicalDay } from '../data/liturgicalCalendar';
import { LiturgicalColor, VESTMENTS } from '../data/vestments';

interface LiturgicalCalendarProps {
  selectedDate: Date;
  todayIso: string;
  viewYear: number;
  viewMonth: number; // 0-indexed
  overrides: Record<string, LiturgicalColor>;
  onSelectDate: (date: Date) => void;
  onChangeMonth: (year: number, month: number) => void;
  onOpenFeastModal: () => void;
}

const WEEKDAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const QUICK_FEASTS: Array<{ label: string; iso: string }> = [
  { label: 'Today (Nov 26)', iso: '2026-11-26' },
  { label: '1st Sun Advent', iso: '2026-11-29' },
  { label: 'St. Andrew', iso: '2026-11-30' },
  { label: 'Gaudete Sun', iso: '2026-12-13' },
  { label: 'Christmas', iso: '2026-12-25' },
  { label: 'Easter 2026', iso: '2026-04-05' },
];

export const LiturgicalCalendar: React.FC<LiturgicalCalendarProps> = ({
  selectedDate,
  todayIso,
  viewYear,
  viewMonth,
  overrides,
  onSelectDate,
  onChangeMonth,
  onOpenFeastModal,
}) => {
  const selectedIso = formatIsoDate(selectedDate);
  const selectedDayInfo = getLiturgicalDay(selectedDate);

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
  const startOffset = firstDayOfMonth.getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const cells: Array<Date | null> = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(viewYear, viewMonth, d));
  while (cells.length % 7 !== 0) cells.push(null);

  const handlePrevMonth = () => {
    if (viewMonth === 0) onChangeMonth(viewYear - 1, 11);
    else onChangeMonth(viewYear, viewMonth - 1);
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) onChangeMonth(viewYear + 1, 0);
    else onChangeMonth(viewYear, viewMonth + 1);
  };

  const handleQuickJump = (iso: string) => {
    const [y, m, d] = iso.split('-').map(Number);
    const target = new Date(y, m - 1, d);
    onChangeMonth(y, m - 1);
    onSelectDate(target);
  };

  return (
    <section
      aria-label="Liturgical Calendar"
      className="bg-[#F4EFE6] border border-[#E3DBCE] rounded-xl p-4"
    >
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E3DBCE]">
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-medium">
            Liturgical Ordo
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#1C1917] leading-tight">
            {MONTH_NAMES[viewMonth]} {viewYear}
          </h2>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Previous month"
            className="w-10 h-10 flex items-center justify-center rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] text-[#1C1917] hover:bg-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1917]"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Next month"
            className="w-10 h-10 flex items-center justify-center rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] text-[#1C1917] hover:bg-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1917]"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Quick Feast Jumps */}
      <div className="flex flex-wrap gap-1.5 py-3 border-b border-[#E3DBCE]">
        {QUICK_FEASTS.map((feast) => {
          const isCurrent = selectedIso === feast.iso;
          return (
            <button
              key={feast.iso}
              type="button"
              onClick={() => handleQuickJump(feast.iso)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1C1917] ${
                isCurrent
                  ? 'bg-[#1C1917] text-[#FBF9F5]'
                  : 'bg-[#FBF9F5] text-[#44403C] border border-[#E3DBCE] hover:bg-white hover:text-[#1C1917]'
              }`}
            >
              {feast.label}
            </button>
          );
        })}
      </div>

      {/* Day-of-week headers */}
      <div className="grid grid-cols-7 gap-1 pt-3 pb-1 text-center">
        {WEEKDAY_HEADERS.map((wd) => (
          <div
            key={wd}
            className="text-[11px] font-medium uppercase tracking-wider text-[#57534E]"
          >
            {wd}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((cellDate, idx) => {
          if (!cellDate) {
            return <div key={`empty-${idx}`} className="h-11" aria-hidden="true" />;
          }
          const iso = formatIsoDate(cellDate);
          const dayInfo = getLiturgicalDay(cellDate);
          const effectiveColor = overrides[iso] ?? dayInfo.prescribedColor;
          const vestment = VESTMENTS[effectiveColor];
          const isSelected = iso === selectedIso;
          const isToday = iso === todayIso;
          const hasOverride = Boolean(overrides[iso] && overrides[iso] !== dayInfo.prescribedColor);

          return (
            <button
              key={iso}
              type="button"
              onClick={() => onSelectDate(cellDate)}
              title={`${dayInfo.title} · ${vestment.name}${hasOverride ? ' (Override)' : ''}`}
              aria-label={`${MONTH_NAMES[viewMonth]} ${cellDate.getDate()}, ${viewYear}: ${dayInfo.title}, ${vestment.name} vestment`}
              aria-pressed={isSelected}
              className={`relative h-11 rounded-lg flex flex-col items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1C1917] ${
                isSelected
                  ? 'bg-[#1C1917] text-[#FBF9F5] shadow-sm'
                  : isToday
                  ? 'bg-[#FBF9F5] text-[#1C1917] border border-[#1C1917]/40 hover:bg-white'
                  : 'text-[#1C1917] hover:bg-[#FBF9F5]'
              }`}
            >
              <span className="text-sm font-medium tabular-nums leading-none">
                {cellDate.getDate()}
              </span>
              <span
                className="mt-1.5 h-1 w-5 rounded-full transition-colors"
                style={{ backgroundColor: vestment.swatchHex }}
              />
              {hasOverride && (
                <span
                  aria-hidden="true"
                  className={`absolute top-1 right-1 text-[9px] leading-none font-bold ${
                    isSelected ? 'text-[#FDE68A]' : 'text-[#78500B]'
                  }`}
                >
                  *
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Date Saint / Feast Biography Trigger */}
      <div className="mt-3 pt-3 border-t border-[#E3DBCE] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-[0.12em] text-[#57534E] font-medium">
            {selectedDayInfo.rank}
          </p>
          <p className="text-xs font-semibold text-[#1C1917] truncate">
            {selectedDayInfo.title}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenFeastModal}
          className="min-h-[40px] sm:min-h-0 w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1C1917] text-[#FBF9F5] text-xs font-medium hover:bg-[#292524] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1C1917]"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Biography &amp; Icon</span>
        </button>
      </div>

      {/* Color Legend */}
      <div className="mt-3 pt-3 border-t border-[#E3DBCE] flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#57534E]">
        {(['green', 'white', 'violet', 'red', 'rose'] as LiturgicalColor[]).map((colorKey) => {
          const v = VESTMENTS[colorKey];
          return (
            <span key={colorKey} className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span
                className="w-2.5 h-2.5 rounded-sm inline-block shrink-0"
                style={{ backgroundColor: v.swatchHex }}
                aria-hidden="true"
              />
              <span>{v.name}</span>
            </span>
          );
        })}
      </div>
    </section>
  );
};
