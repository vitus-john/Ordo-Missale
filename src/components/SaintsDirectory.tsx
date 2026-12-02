import React, { useMemo, useState } from 'react';
import { BookMarked, Calendar, Search, Sparkles, X } from 'lucide-react';
import {
  getSaintCountsByMonth,
  MONTHS_INFO,
  SaintEntry,
  SAINTS_CATALOG,
} from '../data/saintsCatalog';
import { VESTMENTS } from '../data/vestments';
import { SaintDetailModal } from './SaintDetailModal';
import { SaintPortrait } from './SaintPortrait';

interface SaintsDirectoryProps {
  selectedDate: Date;
  onOpenFeastInMissal?: (month: number, day: number) => void;
  compactHeader?: boolean;
}

export const SaintsDirectory: React.FC<SaintsDirectoryProps> = ({
  selectedDate,
  onOpenFeastInMissal,
  compactHeader = false,
}) => {
  const [selectedMonth, setSelectedMonth] = useState<number>(0); // 0 = All Months, 1..12
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeSaint, setActiveSaint] = useState<SaintEntry | null>(null);

  const selectedMonthNum = selectedDate.getMonth() + 1;
  const selectedDayNum = selectedDate.getDate();
  const selectedMonthDay = `${String(selectedMonthNum).padStart(2, '0')}-${String(
    selectedDayNum
  ).padStart(2, '0')}`;
  const selectedMonthInfo =
    MONTHS_INFO.find((m) => m.month === selectedMonthNum) ?? MONTHS_INFO[0];

  const countsByMonth = useMemo(() => getSaintCountsByMonth(), []);

  // Featured saint: exact selected date if present, otherwise next upcoming saint in year order
  const featuredSaint = useMemo(() => {
    const exact = SAINTS_CATALOG.find((s) => s.feastMonthDay === selectedMonthDay);
    if (exact) return { saint: exact, isExactToday: true };

    const upcoming =
      SAINTS_CATALOG.find(
        (s) =>
          s.month > selectedMonthNum ||
          (s.month === selectedMonthNum && s.day >= selectedDayNum)
      ) ?? SAINTS_CATALOG[0];
    return { saint: upcoming, isExactToday: false };
  }, [selectedMonthDay, selectedMonthNum, selectedDayNum]);

  const filteredSaints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SAINTS_CATALOG.filter((saint) => {
      if (selectedMonth !== 0 && saint.month !== selectedMonth) {
        return false;
      }
      if (!q) return true;
      return (
        saint.name.toLowerCase().includes(q) ||
        saint.title.toLowerCase().includes(q) ||
        saint.feastDate.toLowerCase().includes(q) ||
        saint.patronage.toLowerCase().includes(q) ||
        saint.era.toLowerCase().includes(q) ||
        saint.rank.toLowerCase().includes(q) ||
        saint.biography.toLowerCase().includes(q) ||
        (saint.searchAliases && saint.searchAliases.toLowerCase().includes(q))
      );
    });
  }, [selectedMonth, searchQuery]);

  const activeMonthMeta = MONTHS_INFO.find((m) => m.month === selectedMonth);
  const hasFilters = selectedMonth !== 0 || searchQuery.trim().length > 0;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <header className="pb-5 border-b border-[#E3DBCE] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-medium">
            Roman Martyrology &amp; Sanctorale · {SAINTS_CATALOG.length} Feasts &amp; Saints
          </p>
          <h1
            className={`mt-1 font-display font-semibold text-[#1C1917] text-balance ${
              compactHeader ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'
            }`}
          >
            Communion of the Saints
          </h1>
          <p className="mt-1.5 text-sm text-[#57534E] max-w-2xl leading-relaxed">
            Explore sacred biographies, patronages, liturgical colors, and devotional prayers across all twelve months of the Roman liturgical calendar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              setSelectedMonth((prev) =>
                prev === selectedMonthNum ? 0 : selectedMonthNum
              )
            }
            aria-pressed={selectedMonth === selectedMonthNum}
            className={`min-h-[44px] sm:min-h-[40px] inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              selectedMonth === selectedMonthNum
                ? 'bg-[#1C1917] text-[#FBF9F5] border-[#1C1917]'
                : 'bg-[#F4EFE6] text-[#1C1917] border-[#E3DBCE] hover:bg-white'
            }`}
          >
            <Calendar className="w-3.5 h-3.5 text-[#991B1B]" />
            <span>
              {selectedMonth === selectedMonthNum
                ? `Showing ${selectedMonthInfo.full}`
                : `${selectedMonthInfo.full} Saints (${countsByMonth[selectedMonthNum] ?? 0})`}
            </span>
          </button>
        </div>
      </header>

      {/* Featured Spotlight (shown when browsing All Months with empty search) */}
      {!hasFilters && (
        <section
          aria-label="Featured Saint Spotlight"
          className="border border-[#E3DBCE] rounded-2xl bg-[#F4EFE6]/65 overflow-hidden"
        >
          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-4 lg:col-span-3 bg-[#1C1917]">
              <SaintPortrait
                portraitCategory={featuredSaint.saint.portraitCategory}
                iconType={featuredSaint.saint.iconType}
                accentHex={VESTMENTS[featuredSaint.saint.liturgicalColor].swatchHex}
                alt={`Sacred portrait of ${featuredSaint.saint.name}`}
                aspectClass="aspect-[4/3] sm:aspect-[16/10] md:aspect-[3/4] md:h-full"
              />
            </div>

            <div className="md:col-span-8 lg:col-span-9 p-5 sm:p-6 lg:p-8 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] uppercase tracking-[0.14em] font-medium text-[#57534E] tabular-nums">
                  <span className="inline-flex items-center gap-1.5 text-[#991B1B] font-semibold">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {featuredSaint.isExactToday
                        ? 'Selected Feast Day'
                        : 'Upcoming Feast on the Calendar'}
                    </span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {featuredSaint.saint.feastDate} · {featuredSaint.saint.rank}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {VESTMENTS[featuredSaint.saint.liturgicalColor].name} Vestments
                  </span>
                </div>

                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917] leading-tight text-balance">
                    {featuredSaint.saint.name}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm font-medium text-[#991B1B]">
                    {featuredSaint.saint.title} · {featuredSaint.saint.era}
                  </p>
                </div>

                <p className="font-missal text-[15px] sm:text-base leading-relaxed text-[#292524] max-w-2xl">
                  {featuredSaint.saint.biography}
                </p>

                <p className="text-xs text-[#57534E]">
                  <strong className="text-[#1C1917]">Patronage:</strong>{' '}
                  {featuredSaint.saint.patronage}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-3 border-t border-[#E3DBCE]">
                <button
                  type="button"
                  onClick={() => setActiveSaint(featuredSaint.saint)}
                  className="min-h-[44px] sm:min-h-[40px] inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#1C1917] text-[#FBF9F5] text-xs font-medium hover:bg-[#292524] transition-colors whitespace-nowrap"
                >
                  Read Full Biography &amp; Prayer
                </button>
                {onOpenFeastInMissal && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenFeastInMissal(
                        featuredSaint.saint.month,
                        featuredSaint.saint.day
                      )
                    }
                    className="min-h-[44px] sm:min-h-[40px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] text-[#1C1917] text-xs font-medium hover:bg-white transition-colors whitespace-nowrap"
                  >
                    <BookMarked className="w-3.5 h-3.5 text-[#991B1B]" />
                    <span>Open {featuredSaint.saint.feastDate} in Missal</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Search & 12-Month Filter Bar */}
      <section aria-label="Search and filter saints by month" className="space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 max-w-xl">
            <Search
              aria-hidden="true"
              className="w-4 h-4 text-[#57534E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search saint name, month, patronage, doctor, martyr..."
              aria-label="Search saints by name, feast date, patronage, or biography"
              className="w-full min-h-[44px] pl-10 pr-10 py-2 rounded-xl border border-[#E3DBCE] bg-[#F4EFE6]/70 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1C1917]/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear saint search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#E3DBCE]/50 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Mobile Quick Month Dropdown (also handy for single-tap jump) */}
          <div className="sm:hidden">
            <label htmlFor="mobile-saint-month-select" className="sr-only">
              Filter saints by month
            </label>
            <select
              id="mobile-saint-month-select"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#E3DBCE] bg-[#F4EFE6] text-sm font-medium text-[#1C1917]"
            >
              <option value={0}>All Months ({SAINTS_CATALOG.length} Saints)</option>
              {MONTHS_INFO.map((m) => (
                <option key={m.month} value={m.month}>
                  {m.full} ({countsByMonth[m.month] ?? 0})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Scrollable / Responsive 12-Month Segmented Filter */}
        <div
          role="group"
          aria-label="Filter saints by month"
          className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 p-1.5 bg-[#F4EFE6] border border-[#E3DBCE] rounded-xl"
        >
          <button
            type="button"
            onClick={() => setSelectedMonth(0)}
            aria-pressed={selectedMonth === 0}
            className={`min-h-[40px] sm:min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums ${
              selectedMonth === 0
                ? 'bg-[#1C1917] text-[#FBF9F5]'
                : 'text-[#44403C] hover:text-[#1C1917] hover:bg-[#FBF9F5]'
            }`}
          >
            All ({SAINTS_CATALOG.length})
          </button>

          {MONTHS_INFO.map((m) => {
            const isSelected = selectedMonth === m.month;
            const count = countsByMonth[m.month] ?? 0;
            return (
              <button
                key={m.month}
                type="button"
                onClick={() => setSelectedMonth(m.month)}
                aria-pressed={isSelected}
                className={`min-h-[40px] sm:min-h-[36px] px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  isSelected
                    ? 'bg-[#1C1917] text-[#FBF9F5]'
                    : 'text-[#44403C] hover:text-[#1C1917] hover:bg-[#FBF9F5]'
                }`}
              >
                <span>{m.short}</span>{' '}
                <span className={isSelected ? 'text-[#D6CEBE]' : 'text-[#78716C]'}>
                  ({count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Results Metadata Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E] tabular-nums">
          <span>
            Showing <strong className="text-[#1C1917]">{filteredSaints.length}</strong>{' '}
            {filteredSaints.length === 1 ? 'saint or feast' : 'saints & feasts'}
            {activeMonthMeta ? ` in ${activeMonthMeta.full}` : ' across all 12 months'}
            {searchQuery.trim() ? ` matching “${searchQuery.trim()}”` : ''}
          </span>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSelectedMonth(0);
                setSearchQuery('');
              }}
              className="text-xs font-medium text-[#991B1B] hover:underline whitespace-nowrap"
            >
              Reset filters
            </button>
          )}
        </div>
      </section>

      {/* Saints Gallery Grid */}
      {filteredSaints.length === 0 ? (
        <div className="border border-[#E3DBCE] rounded-2xl bg-[#F4EFE6]/50 p-8 sm:p-12 text-center space-y-3">
          <p className="font-display text-2xl font-semibold text-[#1C1917]">
            No saints match this filter
          </p>
          <p className="text-sm text-[#57534E] max-w-md mx-auto">
            Try clearing your search terms or switching from{' '}
            {activeMonthMeta ? activeMonthMeta.full : 'this filter'} to all twelve months.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setSelectedMonth(0);
                setSearchQuery('');
              }}
              className="min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-lg bg-[#1C1917] text-[#FBF9F5] text-xs font-medium hover:bg-[#292524] transition-colors"
            >
              Show All {SAINTS_CATALOG.length} Saints
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {filteredSaints.map((saint) => {
            const vestment = VESTMENTS[saint.liturgicalColor];
            const isSelectedDay = saint.feastMonthDay === selectedMonthDay;

            return (
              <article
                key={saint.id}
                className={`group rounded-2xl border overflow-hidden transition-colors flex flex-col ${
                  isSelectedDay
                    ? 'border-[#991B1B]/60 bg-[#FBF9F5]'
                    : 'border-[#E3DBCE] bg-[#F4EFE6]/55 hover:bg-[#FBF9F5]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveSaint(saint)}
                  className="text-left flex flex-col flex-1 w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1917]"
                >
                  {/* Museum Portrait Plate */}
                  <div className="w-full overflow-hidden">
                    <SaintPortrait
                      portraitCategory={saint.portraitCategory}
                      iconType={saint.iconType}
                      accentHex={vestment.swatchHex}
                      alt={`Sacred portrait honoring ${saint.name}`}
                      aspectClass="aspect-[4/5]"
                      imageClassName="group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  </div>

                  {/* Card Body */}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.12em] text-[#57534E] font-medium tabular-nums">
                        <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                          <span
                            aria-hidden="true"
                            className="w-2.5 h-2.5 rounded-sm inline-block shrink-0 border border-[#1C1917]/15"
                            style={{ backgroundColor: vestment.swatchHex }}
                          />
                          <span className="truncate">
                            {saint.feastDate} · {saint.rank}
                          </span>
                        </span>

                        {isSelectedDay && (
                          <span className="inline-flex items-center gap-1 text-[#991B1B] font-semibold shrink-0">
                            <Sparkles className="w-3 h-3" />
                            <span>Selected</span>
                          </span>
                        )}
                      </div>

                      <div>
                        <h3 className="font-display text-2xl font-semibold text-[#1C1917] leading-snug group-hover:text-[#991B1B] transition-colors">
                          {saint.name}
                        </h3>
                        <p className="mt-0.5 text-xs font-medium text-[#991B1B]">
                          {saint.title}
                        </p>
                        <p className="text-[11px] text-[#57534E] mt-0.5">{saint.era}</p>
                      </div>

                      <p className="text-sm text-[#292524] leading-relaxed line-clamp-3">
                        {saint.biography}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#E3DBCE] flex items-center justify-between gap-2 text-xs">
                      <span className="text-[#57534E] truncate">
                        <strong className="text-[#1C1917] font-medium">Patronage:</strong>{' '}
                        {saint.patronage}
                      </span>
                      <span className="font-semibold text-[#1C1917] group-hover:text-[#991B1B] whitespace-nowrap shrink-0">
                        Read Life →
                      </span>
                    </div>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      <SaintDetailModal
        saint={activeSaint}
        onClose={() => setActiveSaint(null)}
        onOpenFeastInMissal={onOpenFeastInMissal}
      />
    </div>
  );
};
