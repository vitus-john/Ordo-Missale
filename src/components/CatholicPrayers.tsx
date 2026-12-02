import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Bookmark,
  Check,
  Search,
  X,
} from 'lucide-react';
import {
  CATHOLIC_PRAYERS,
  NOVENA_GUIDES,
  PRAYER_CATEGORIES,
  PrayerCategory,
} from '../data/catholicPrayers';

type PrayersSubView = 'prayers' | 'novenas' | 'reminders';
type LanguageMode = 'bilingual' | 'english' | 'latin';

export interface PrayerReminder {
  id: string;
  label: string;
  time: string;
  enabled: boolean;
}

interface CatholicPrayersProps {
  proseClass: string;
  bookmarks: Record<string, boolean>;
  onToggleBookmark: (id: string) => void;
}

const STORAGE_NOVENAS_KEY = 'ordo_missale_novena_progress_v1';
const STORAGE_REMINDERS_KEY = 'ordo_missale_prayer_reminders_v1';

const DEFAULT_REMINDERS: PrayerReminder[] = [
  { id: 'morning', label: 'Morning Offering & Lauds', time: '07:00', enabled: false },
  { id: 'angelus', label: 'Noon Angelus / Regina Caeli', time: '12:00', enabled: false },
  { id: 'rosary', label: 'Daily Holy Rosary', time: '18:00', enabled: false },
  { id: 'compline', label: 'Act of Contrition & Night Prayer', time: '21:30', enabled: false },
];

export const CatholicPrayers: React.FC<CatholicPrayersProps> = ({
  proseClass,
  bookmarks,
  onToggleBookmark,
}) => {
  const [subView, setSubView] = useState<PrayersSubView>('prayers');
  const [category, setCategory] = useState<'All' | PrayerCategory>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [languageMode, setLanguageMode] = useState<LanguageMode>('bilingual');
  const [activeNovenaId, setActiveNovenaId] = useState<string>(NOVENA_GUIDES[0].id);
  const [activeNovenaDay, setActiveNovenaDay] = useState<number>(1);
  const [reminderNotice, setReminderNotice] = useState<string | null>(null);

  const [novenaProgress, setNovenaProgress] = useState<Record<string, number[]>>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_NOVENAS_KEY);
      return raw ? (JSON.parse(raw) as Record<string, number[]>) : {};
    } catch {
      return {};
    }
  });

  const [reminders, setReminders] = useState<PrayerReminder[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_REMINDERS_KEY);
      return raw ? (JSON.parse(raw) as PrayerReminder[]) : DEFAULT_REMINDERS;
    } catch {
      return DEFAULT_REMINDERS;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_NOVENAS_KEY, JSON.stringify(novenaProgress));
    } catch {
      // ignore
    }
  }, [novenaProgress]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_REMINDERS_KEY, JSON.stringify(reminders));
    } catch {
      // ignore
    }
  }, [reminders]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: CATHOLIC_PRAYERS.length };
    for (const p of CATHOLIC_PRAYERS) {
      counts[p.category] = (counts[p.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredPrayers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATHOLIC_PRAYERS.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.latinTitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.english.toLowerCase().includes(q) ||
        p.latin.toLowerCase().includes(q) ||
        p.occasion.toLowerCase().includes(q) ||
        p.note.toLowerCase().includes(q) ||
        (p.tags && p.tags.toLowerCase().includes(q))
      );
    });
  }, [category, searchQuery]);

  const bookmarkedPrayers = useMemo(
    () => CATHOLIC_PRAYERS.filter((p) => bookmarks[p.id]),
    [bookmarks]
  );

  const activeNovena =
    NOVENA_GUIDES.find((n) => n.id === activeNovenaId) ?? NOVENA_GUIDES[0];
  const completedDays = novenaProgress[activeNovena.id] ?? [];
  const activeDayData =
    activeNovena.days.find((d) => d.day === activeNovenaDay) ?? activeNovena.days[0];

  const toggleBookmark = (id: string) => {
    onToggleBookmark(id);
  };

  const toggleNovenaDayDone = (novenaId: string, dayNum: number) => {
    setNovenaProgress((prev) => {
      const current = prev[novenaId] ?? [];
      const next = current.includes(dayNum)
        ? current.filter((d) => d !== dayNum)
        : [...current, dayNum].sort((a, b) => a - b);
      return { ...prev, [novenaId]: next };
    });
  };

  const toggleReminder = async (id: string) => {
    const target = reminders.find((r) => r.id === id);
    if (!target) return;
    const nextEnabled = !target.enabled;

    if (
      nextEnabled &&
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'default'
    ) {
      try {
        const perm = await Notification.requestPermission();
        if (perm === 'denied') {
          setReminderNotice(
            'Browser notifications are blocked; your prayer schedule is still saved in this companion.'
          );
        }
      } catch {
        // ignore permission failure
      }
    }

    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: nextEnabled } : r))
    );
  };

  const updateReminderTime = (id: string, time: string) => {
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, time } : r))
    );
  };

  const hasActiveFilter = category !== 'All' || searchQuery.trim().length > 0;

  return (
    <div className="pt-2 sm:pt-4 space-y-6 sm:space-y-8 min-w-0">
      {/* Section Header */}
      <div className="pb-5 border-b border-[#E3DBCE] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-medium">
            Treasury of Catholic Devotion · English &amp; Latina
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight text-balance">
            Prayers &amp; Novenas
          </h1>
          <p className="mt-1.5 text-sm text-[#57534E] max-w-2xl leading-relaxed">
            Essential, Marian, Eucharistic &amp; Benediction, Sacramental, Reconciliation, Family, World, and Scriptural prayers with full Latin text, alongside nine-day novenas.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Catholic prayer sections"
          className="w-full lg:w-auto grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 bg-[#F4EFE6] border border-[#E3DBCE] rounded-xl shrink-0"
        >
          {(
            [
              { id: 'prayers', label: `Prayers (${CATHOLIC_PRAYERS.length})` },
              { id: 'novenas', label: `Novenas (${NOVENA_GUIDES.length})` },
              {
                id: 'reminders',
                label: `Saved (${bookmarkedPrayers.length})`,
              },
            ] as Array<{ id: PrayersSubView; label: string }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={subView === item.id}
              onClick={() => setSubView(item.id)}
              className={`min-h-[44px] sm:min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap tabular-nums ${
                subView === item.id
                  ? 'bg-[#1C1917] text-[#FBF9F5]'
                  : 'text-[#44403C] hover:text-[#1C1917]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* SUB-VIEW 1: TRADITIONAL & PASTORAL CATHOLIC PRAYERS */}
      {subView === 'prayers' && (
        <div className="space-y-5 sm:space-y-6 min-w-0">
          {/* Search + Mobile Category Select + Language Mode Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 min-w-0">
              <Search
                aria-hidden="true"
                className="w-4 h-4 text-[#57534E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search prayers (e.g. Benediction, Nigeria, Confession, Commandments, Latin)..."
                aria-label="Search Catholic prayers"
                className="w-full min-h-[44px] pl-10 pr-10 py-2 rounded-xl border border-[#E3DBCE] bg-[#F4EFE6]/70 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1C1917]/15"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear prayer search"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#E3DBCE]/50 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
              {/* Mobile Dropdown for Category Selection */}
              <div className="sm:hidden">
                <label htmlFor="mobile-prayer-category" className="sr-only">
                  Filter prayers by category
                </label>
                <select
                  id="mobile-prayer-category"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as 'All' | PrayerCategory)
                  }
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#E3DBCE] bg-[#F4EFE6] text-sm font-medium text-[#1C1917]"
                >
                  {PRAYER_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat} ({categoryCounts[cat] ?? 0})
                    </option>
                  ))}
                </select>
              </div>

              {/* Language Mode Segmented Control */}
              <div
                role="group"
                aria-label="Prayer language display"
                className="grid grid-cols-3 sm:inline-flex p-1 bg-[#F4EFE6] border border-[#E3DBCE] rounded-xl shrink-0"
              >
                {(
                  [
                    { id: 'bilingual', label: 'EN + Latin' },
                    { id: 'english', label: 'English' },
                    { id: 'latin', label: 'Latina' },
                  ] as Array<{ id: LanguageMode; label: string }>
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setLanguageMode(mode.id)}
                    aria-pressed={languageMode === mode.id}
                    className={`min-h-[40px] sm:min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                      languageMode === mode.id
                        ? 'bg-[#1C1917] text-[#FBF9F5]'
                        : 'text-[#44403C] hover:text-[#1C1917]'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Tablet/Desktop Category Filter Strip */}
          <div
            role="group"
            aria-label="Prayer categories"
            className="hidden sm:flex sm:flex-wrap items-center gap-1.5 p-1.5 bg-[#F4EFE6] border border-[#E3DBCE] rounded-xl"
          >
            {PRAYER_CATEGORIES.map((cat) => {
              const isSelected = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  aria-pressed={isSelected}
                  className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    isSelected
                      ? 'bg-[#1C1917] text-[#FBF9F5]'
                      : 'text-[#44403C] hover:text-[#1C1917] hover:bg-[#FBF9F5]'
                  }`}
                >
                  {cat}{' '}
                  <span className={isSelected ? 'text-[#D6CEBE]' : 'text-[#78716C]'}>
                    ({categoryCounts[cat] ?? 0})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Results Count & Reset */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E] tabular-nums">
            <span>
              Showing <strong className="text-[#1C1917]">{filteredPrayers.length}</strong>{' '}
              {filteredPrayers.length === 1 ? 'prayer' : 'prayers'}
              {category !== 'All' ? ` in ${category}` : ' across all categories'}
              {searchQuery.trim() ? ` matching “${searchQuery.trim()}”` : ''}
            </span>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  setCategory('All');
                  setSearchQuery('');
                }}
                className="text-xs font-medium text-[#991B1B] hover:underline whitespace-nowrap"
              >
                Reset filters
              </button>
            )}
          </div>

          {/* Prayers List / Grid */}
          {filteredPrayers.length === 0 ? (
            <div className="border border-[#E3DBCE] rounded-2xl bg-[#F4EFE6]/50 p-8 sm:p-10 text-center space-y-3">
              <p className="font-display text-2xl font-semibold text-[#1C1917]">
                No prayers match this filter
              </p>
              <p className="text-sm text-[#57534E]">
                Try clearing your search or viewing all {CATHOLIC_PRAYERS.length} prayers.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory('All');
                  setSearchQuery('');
                }}
                className="min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded-lg bg-[#1C1917] text-[#FBF9F5] text-xs font-medium hover:bg-[#292524] transition-colors"
              >
                Show All Prayers
              </button>
            </div>
          ) : (
            <div
              className={
                languageMode === 'bilingual'
                  ? 'space-y-5'
                  : 'grid grid-cols-1 lg:grid-cols-2 gap-5'
              }
            >
              {filteredPrayers.map((p) => {
                const isSaved = Boolean(bookmarks[p.id]);
                return (
                  <article
                    key={p.id}
                    className="border border-[#E3DBCE] rounded-2xl bg-[#FBF9F5] p-4 sm:p-6 space-y-4 min-w-0 flex flex-col justify-between"
                  >
                    <div className="space-y-4 min-w-0">
                      <div className="flex items-start justify-between gap-3 sm:gap-4">
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] uppercase tracking-[0.12em] text-[#57534E] font-medium break-words">
                            {p.category} · {p.occasion}
                          </p>
                          <h2 className="mt-1 font-display text-2xl font-semibold text-[#1C1917] leading-snug break-words">
                            {p.title}
                          </h2>
                          <p className="font-missal italic text-xs sm:text-sm text-[#991B1B] break-words">
                            {p.latinTitle}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleBookmark(p.id)}
                          aria-pressed={isSaved}
                          aria-label={
                            isSaved ? `Remove ${p.title} bookmark` : `Bookmark ${p.title}`
                          }
                          className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center p-2 rounded-xl border transition-colors shrink-0 ${
                            isSaved
                              ? 'bg-[#991B1B] text-[#FBF9F5] border-[#991B1B]'
                              : 'bg-[#F4EFE6] text-[#57534E] border-[#E3DBCE] hover:text-[#1C1917]'
                          }`}
                        >
                          <Bookmark className="w-4 h-4" />
                        </button>
                      </div>

                      {languageMode === 'bilingual' ? (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 pt-3 border-t border-[#E3DBCE]/70">
                          <div className="space-y-1.5 min-w-0">
                            <p className="text-[10px] uppercase tracking-[0.14em] text-[#57534E] font-semibold">
                              English
                            </p>
                            <div
                              className={`font-missal text-[#1C1917] whitespace-pre-line break-words ${proseClass}`}
                            >
                              {p.english}
                            </div>
                          </div>
                          <div className="space-y-1.5 min-w-0 pt-3 lg:pt-0 border-t lg:border-t-0 lg:border-l border-[#E3DBCE]/70 lg:pl-6">
                            <p className="text-[10px] uppercase tracking-[0.14em] text-[#991B1B] font-semibold">
                              Latina
                            </p>
                            <div
                              className={`font-missal italic text-[#44403C] whitespace-pre-line break-words ${proseClass}`}
                            >
                              {p.latin}
                            </div>
                          </div>
                        </div>
                      ) : languageMode === 'english' ? (
                        <div
                          className={`pt-3 border-t border-[#E3DBCE]/70 font-missal text-[#1C1917] whitespace-pre-line break-words ${proseClass}`}
                        >
                          {p.english}
                        </div>
                      ) : (
                        <div
                          className={`pt-3 border-t border-[#E3DBCE]/70 font-missal italic text-[#1C1917] whitespace-pre-line break-words ${proseClass}`}
                        >
                          {p.latin}
                        </div>
                      )}
                    </div>

                    <p className="text-xs text-[#57534E] pt-3 border-t border-[#E3DBCE]/50 break-words">
                      {p.note}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUB-VIEW 2: 9-DAY NOVENAS */}
      {subView === 'novenas' && (
        <div className="space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {NOVENA_GUIDES.map((nov) => {
              const doneCount = (novenaProgress[nov.id] ?? []).length;
              const isSelected = nov.id === activeNovena.id;
              return (
                <button
                  key={nov.id}
                  type="button"
                  onClick={() => {
                    setActiveNovenaId(nov.id);
                    setActiveNovenaDay(1);
                  }}
                  className={`min-h-[44px] text-left p-4 rounded-xl border transition-colors ${
                    isSelected
                      ? 'bg-[#1C1917] text-[#FBF9F5] border-[#1C1917]'
                      : 'bg-[#F4EFE6] text-[#1C1917] border-[#E3DBCE] hover:bg-white'
                  }`}
                >
                  <p
                    className={`text-[10px] uppercase tracking-[0.12em] font-medium tabular-nums ${
                      isSelected ? 'text-[#FDE68A]' : 'text-[#991B1B]'
                    }`}
                  >
                    {doneCount} / 9 Days Completed
                  </p>
                  <h2 className="mt-1 font-display text-xl font-semibold leading-snug">
                    {nov.title}
                  </h2>
                  <p
                    className={`mt-1 text-xs ${
                      isSelected ? 'text-[#D6CEBE]' : 'text-[#57534E]'
                    }`}
                  >
                    {nov.patronOrFeast}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="border border-[#E3DBCE] rounded-2xl bg-[#FBF9F5] p-4 sm:p-6 lg:p-8 space-y-6">
            <div className="space-y-2 pb-4 border-b border-[#E3DBCE]">
              <p className="text-xs uppercase tracking-[0.12em] text-[#57534E] font-medium">
                {activeNovena.patronOrFeast}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]">
                {activeNovena.title}
              </h3>
              <p className="text-sm text-[#44403C] max-w-2xl">{activeNovena.summary}</p>
              <p className="font-missal italic text-sm text-[#991B1B] pt-1">
                Opening Invocation: “{activeNovena.openingPrayer}”
              </p>
            </div>

            {/* Day 1..9 Selector — clean 3x3 grid on narrow mobile, wrapping row on sm+ */}
            <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-2">
              {activeNovena.days.map((d) => {
                const isDone = completedDays.includes(d.day);
                const isCurrent = d.day === activeNovenaDay;
                return (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => setActiveNovenaDay(d.day)}
                    className={`min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium tabular-nums transition-colors ${
                      isCurrent
                        ? 'bg-[#1C1917] text-[#FBF9F5] border-[#1C1917]'
                        : isDone
                        ? 'bg-[#F4EFE6] text-[#14532D] border-[#14532D]/40'
                        : 'bg-[#F4EFE6] text-[#44403C] border-[#E3DBCE] hover:bg-white'
                    }`}
                  >
                    {isDone && <Check className="w-3 h-3 shrink-0" />}
                    <span>Day {d.day}</span>
                  </button>
                );
              })}
            </div>

            {/* Selected Day Content */}
            <div className="rounded-xl border border-[#E3DBCE] bg-[#F4EFE6]/70 p-4 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="font-display text-xl sm:text-2xl font-semibold text-[#1C1917]">
                  Day {activeDayData.day}: {activeDayData.theme}
                </h4>
                <span className="text-xs font-medium text-[#57534E] tabular-nums">
                  {activeDayData.scriptureRef}
                </span>
              </div>

              <p className={`font-missal text-[#292524] ${proseClass}`}>
                {activeDayData.meditation}
              </p>

              <div className="pt-3 border-t border-[#E3DBCE]">
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#57534E] font-semibold">
                  Daily Prayer Intention
                </p>
                <p className={`mt-1 font-missal italic text-[#1C1917] ${proseClass}`}>
                  “{activeDayData.prayer}”
                </p>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    toggleNovenaDayDone(activeNovena.id, activeDayData.day)
                  }
                  className={`min-h-[44px] sm:min-h-[40px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-colors ${
                    completedDays.includes(activeDayData.day)
                      ? 'bg-[#14532D] text-[#FBF9F5]'
                      : 'bg-[#1C1917] text-[#FBF9F5] hover:bg-[#292524]'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>
                    {completedDays.includes(activeDayData.day)
                      ? `Day ${activeDayData.day} Completed`
                      : `Mark Day ${activeDayData.day} Prayed`}
                  </span>
                </button>

                {activeDayData.day < 9 && (
                  <button
                    type="button"
                    onClick={() => setActiveNovenaDay(activeDayData.day + 1)}
                    className="min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center px-3 py-2 text-xs font-medium text-[#991B1B] hover:underline"
                  >
                    Continue to Day {activeDayData.day + 1} →
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 3: BOOKMARKS & DAILY PRAYER REMINDERS */}
      {subView === 'reminders' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Daily Prayer Reminders */}
          <section
            aria-label="Daily Prayer Reminders"
            className="lg:col-span-6 border border-[#E3DBCE] rounded-2xl bg-[#F4EFE6]/70 p-4 sm:p-6 space-y-4 min-w-0"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E3DBCE]">
              <div className="min-w-0">
                <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                  Daily Prayer Rhythm
                </h2>
                <p className="text-xs text-[#57534E] mt-0.5">
                  Schedule consistent daily anchors for Morning Offering, Angelus, Rosary, and Night Prayer.
                </p>
              </div>
              <Bell className="w-5 h-5 text-[#57534E] shrink-0 mt-1" aria-hidden="true" />
            </div>

            {reminderNotice && (
              <p className="text-xs text-[#991B1B] bg-[#FBF9F5] border border-[#E3DBCE] rounded-lg px-3 py-2">
                {reminderNotice}
              </p>
            )}

            <div className="space-y-3">
              {reminders.map((rem) => (
                <div
                  key={rem.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#E3DBCE] bg-[#FBF9F5] px-4 py-3 min-w-0"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#1C1917] break-words">
                      {rem.label}
                    </p>
                    <p className="text-[11px] text-[#57534E]">
                      {rem.enabled ? 'Reminder active locally' : 'Reminder paused'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                    <input
                      type="time"
                      value={rem.time}
                      onChange={(e) => updateReminderTime(rem.id, e.target.value)}
                      aria-label={`${rem.label} time`}
                      className="flex-1 sm:flex-initial min-w-0 min-h-[44px] sm:min-h-[38px] px-2.5 py-1.5 rounded-lg border border-[#E3DBCE] bg-[#F4EFE6] text-xs font-medium text-[#1C1917] tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => void toggleReminder(rem.id)}
                      aria-pressed={rem.enabled}
                      className={`min-h-[44px] sm:min-h-[38px] min-w-[84px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        rem.enabled
                          ? 'bg-[#14532D] text-[#FBF9F5]'
                          : 'bg-[#1C1917] text-[#FBF9F5]'
                      }`}
                    >
                      {rem.enabled ? 'Active' : 'Enable'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Bookmarked Prayers */}
          <section
            aria-label="Bookmarked Prayers"
            className="lg:col-span-6 border border-[#E3DBCE] rounded-2xl bg-[#FBF9F5] p-4 sm:p-6 space-y-4 min-w-0"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E3DBCE]">
              <div className="min-w-0">
                <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                  Bookmarked Prayers ({bookmarkedPrayers.length})
                </h2>
                <p className="text-xs text-[#57534E] mt-0.5">
                  Your personal daily prayer shortlist saved on this device.
                </p>
              </div>
              <Bookmark className="w-5 h-5 text-[#991B1B] shrink-0 mt-1" aria-hidden="true" />
            </div>

            {bookmarkedPrayers.length === 0 ? (
              <p className="text-sm text-[#57534E] py-4">
                No prayers bookmarked yet. Tap the bookmark button on any prayer in the Prayers tab to pin it here.
              </p>
            ) : (
              <div className="space-y-4">
                {bookmarkedPrayers.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl border border-[#E3DBCE] bg-[#F4EFE6]/60 p-4 space-y-2.5 min-w-0"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-display text-xl font-semibold text-[#1C1917] break-words">
                          {p.title}
                        </h3>
                        <p className="font-missal italic text-xs text-[#991B1B]">
                          {p.latinTitle}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleBookmark(p.id)}
                        className="min-h-[44px] sm:min-h-[36px] px-2.5 py-1 text-xs font-medium text-[#991B1B] hover:underline whitespace-nowrap shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                    <p className="font-missal text-sm text-[#292524] whitespace-pre-line leading-relaxed break-words">
                      {p.english}
                    </p>
                    <p className="font-missal italic text-xs text-[#57534E] whitespace-pre-line leading-relaxed pt-2 border-t border-[#E3DBCE]/70 break-words">
                      {p.latin}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
