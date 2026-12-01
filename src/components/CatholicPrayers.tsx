import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Bookmark,
  Check,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  CATHOLIC_PRAYERS,
  CATHOLIC_SAINTS,
  NOVENA_GUIDES,
  PRAYER_CATEGORIES,
  PrayerCategory,
} from '../data/catholicPrayers';

type PrayersSubView = 'prayers' | 'novenas' | 'saints' | 'reminders';

export interface PrayerReminder {
  id: string;
  label: string;
  time: string;
  enabled: boolean;
}

interface CatholicPrayersProps {
  selectedDate: Date;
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
  selectedDate,
  proseClass,
  bookmarks,
  onToggleBookmark,
}) => {
  const [subView, setSubView] = useState<PrayersSubView>('prayers');
  const [category, setCategory] = useState<'All' | PrayerCategory>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showLatin, setShowLatin] = useState<boolean>(true);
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

  const filteredPrayers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATHOLIC_PRAYERS.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.english.toLowerCase().includes(q) ||
        (p.latinTitle && p.latinTitle.toLowerCase().includes(q)) ||
        p.occasion.toLowerCase().includes(q)
      );
    });
  }, [category, searchQuery]);

  const bookmarkedPrayers = useMemo(
    () => CATHOLIC_PRAYERS.filter((p) => bookmarks[p.id]),
    [bookmarks]
  );

  const selectedMonthDay = `${String(selectedDate.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(selectedDate.getDate()).padStart(2, '0')}`;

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

  return (
    <div className="pt-4 sm:pt-8 space-y-6 sm:space-y-8">
      {/* Section Header */}
      <div className="pb-5 border-b border-[#E3DBCE] flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-medium">
            Treasury of Catholic Devotion
          </p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-[#1C1917]">
            Prayers, Novenas &amp; Saints
          </h2>
          <p className="mt-1 text-sm text-[#57534E]">
            Traditional daily and Eucharistic prayers, nine-day novena trackers, biographies of the Saints, and prayer reminders.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Catholic prayer sections"
          className="w-full sm:w-auto flex flex-nowrap overflow-x-auto no-scrollbar sm:inline-flex sm:flex-wrap items-center gap-1 p-1 bg-[#F4EFE6] border border-[#E3DBCE] rounded-lg"
        >
          {(
            [
              { id: 'prayers', label: `Prayers (${CATHOLIC_PRAYERS.length})` },
              { id: 'novenas', label: `Novenas (${NOVENA_GUIDES.length})` },
              { id: 'saints', label: `Saints (${CATHOLIC_SAINTS.length})` },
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
              className={`min-h-[40px] sm:min-h-0 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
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

      {/* SUB-VIEW 1: TRADITIONAL CATHOLIC PRAYERS */}
      {subView === 'prayers' && (
        <div className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="w-full lg:w-auto flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 p-1 bg-[#F4EFE6] border border-[#E3DBCE] rounded-lg">
              {PRAYER_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`min-h-[38px] sm:min-h-0 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    category === cat
                      ? 'bg-[#1C1917] text-[#FBF9F5]'
                      : 'text-[#44403C] hover:text-[#1C1917]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 w-full lg:w-auto">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="w-3.5 h-3.5 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search prayers..."
                  aria-label="Search Catholic prayers"
                  className="w-full sm:w-48 min-h-[40px] sm:min-h-0 pl-8 pr-3 py-1.5 rounded-lg border border-[#E3DBCE] bg-[#F4EFE6]/70 text-xs text-[#1C1917] placeholder:text-[#78716C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1C1917]/15"
                />
              </div>

              <button
                type="button"
                onClick={() => setShowLatin((prev) => !prev)}
                aria-pressed={showLatin}
                className={`min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  showLatin
                    ? 'bg-[#1C1917] text-[#FBF9F5] border-[#1C1917]'
                    : 'bg-[#F4EFE6] text-[#1C1917] border-[#E3DBCE]'
                }`}
              >
                {showLatin ? 'Latin Shown' : 'English Only'}
              </button>
            </div>
          </div>

          {filteredPrayers.length === 0 ? (
            <div className="border border-[#E3DBCE] rounded-xl p-8 text-center text-sm text-[#57534E]">
              No prayers match your search filter.
            </div>
          ) : (
            <div className="space-y-5 max-w-[68ch]">
              {filteredPrayers.map((p) => {
                const isSaved = Boolean(bookmarks[p.id]);
                return (
                  <article
                    key={p.id}
                    className="border border-[#E3DBCE] rounded-xl bg-[#FBF9F5] p-4 sm:p-6 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-[11px] uppercase tracking-[0.12em] text-[#57534E] font-medium">
                          {p.category} · {p.occasion}
                        </p>
                        <h3 className="mt-1 font-display text-2xl font-semibold text-[#1C1917]">
                          {p.title}
                        </h3>
                        {p.latinTitle && (
                          <p className="font-missal italic text-xs text-[#57534E]">
                            {p.latinTitle}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleBookmark(p.id)}
                        aria-pressed={isSaved}
                        aria-label={isSaved ? `Remove ${p.title} bookmark` : `Bookmark ${p.title}`}
                        className={`min-h-[40px] min-w-[40px] inline-flex items-center justify-center p-2 rounded-lg border transition-colors shrink-0 ${
                          isSaved
                            ? 'bg-[#991B1B] text-[#FBF9F5] border-[#991B1B]'
                            : 'bg-[#F4EFE6] text-[#57534E] border-[#E3DBCE] hover:text-[#1C1917]'
                        }`}
                      >
                        <Bookmark className="w-4 h-4" />
                      </button>
                    </div>

                    <div className={`font-missal text-[#1C1917] whitespace-pre-line ${proseClass}`}>
                      {p.english}
                    </div>

                    {showLatin && p.latin && (
                      <p className="font-missal italic text-sm text-[#57534E] pt-2 border-t border-[#E3DBCE]/70">
                        {p.latin}
                      </p>
                    )}

                    <p className="text-xs text-[#57534E] pt-1">{p.note}</p>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUB-VIEW 2: 9-DAY NOVENAS */}
      {subView === 'novenas' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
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
                  className={`text-left p-4 rounded-xl border transition-colors ${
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
                  <h3 className="mt-1 font-display text-xl font-semibold leading-snug">
                    {nov.title}
                  </h3>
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

          <div className="border border-[#E3DBCE] rounded-xl bg-[#FBF9F5] p-4 sm:p-6 space-y-6 max-w-[68ch]">
            <div className="space-y-2 pb-4 border-b border-[#E3DBCE]">
              <p className="text-xs uppercase tracking-[0.12em] text-[#57534E] font-medium">
                {activeNovena.patronOrFeast}
              </p>
              <h3 className="font-display text-3xl font-semibold text-[#1C1917]">
                {activeNovena.title}
              </h3>
              <p className="text-sm text-[#44403C]">{activeNovena.summary}</p>
              <p className="font-missal italic text-sm text-[#991B1B] pt-1">
                Opening Invocation: “{activeNovena.openingPrayer}”
              </p>
            </div>

            {/* Day 1..9 Selector */}
            <div className="flex flex-wrap items-center gap-2">
              {activeNovena.days.map((d) => {
                const isDone = completedDays.includes(d.day);
                const isCurrent = d.day === activeNovenaDay;
                return (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => setActiveNovenaDay(d.day)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium tabular-nums transition-colors ${
                      isCurrent
                        ? 'bg-[#1C1917] text-[#FBF9F5] border-[#1C1917]'
                        : isDone
                        ? 'bg-[#F4EFE6] text-[#14532D] border-[#14532D]/40'
                        : 'bg-[#F4EFE6] text-[#44403C] border-[#E3DBCE] hover:bg-white'
                    }`}
                  >
                    {isDone && <Check className="w-3 h-3" />}
                    <span>Day {d.day}</span>
                  </button>
                );
              })}
            </div>

            {/* Selected Day Content */}
            <div className="rounded-xl border border-[#E3DBCE] bg-[#F4EFE6]/70 p-5 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="font-display text-2xl font-semibold text-[#1C1917]">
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

              <div className="pt-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    toggleNovenaDayDone(activeNovena.id, activeDayData.day)
                  }
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-colors ${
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
                    className="text-xs font-medium text-[#991B1B] hover:underline"
                  >
                    Continue to Day {activeDayData.day + 1}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 3: CATHOLIC SAINTS & FEAST BIOGRAPHIES */}
      {subView === 'saints' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {CATHOLIC_SAINTS.map((saint) => {
            const isNearFeast = saint.feastMonthDay === selectedMonthDay;
            return (
              <article
                key={saint.id}
                className="border border-[#E3DBCE] rounded-xl bg-[#F4EFE6]/60 p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.12em] text-[#57534E] font-medium">
                    <span>
                      Feast: {saint.feastDate} · {saint.era}
                    </span>
                    {isNearFeast && (
                      <span className="inline-flex items-center gap-1 text-[#991B1B] font-semibold">
                        <Sparkles className="w-3 h-3" />
                        <span>Selected Feast</span>
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-2xl font-semibold text-[#1C1917]">
                    {saint.name}
                  </h3>
                  <p className="text-xs font-medium text-[#991B1B]">
                    {saint.title} · Patronage: {saint.patronage}
                  </p>
                  <p className="text-sm text-[#292524] leading-relaxed">
                    {saint.biography}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E3DBCE]">
                  <p className="font-missal italic text-xs text-[#44403C]">
                    “{saint.shortPrayer}”
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* SUB-VIEW 4: BOOKMARKS & DAILY PRAYER REMINDERS */}
      {subView === 'reminders' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Daily Prayer Reminders */}
          <section
            aria-label="Daily Prayer Reminders"
            className="lg:col-span-6 border border-[#E3DBCE] rounded-xl bg-[#F4EFE6]/70 p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E3DBCE]">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#1C1917]">
                  Daily Prayer Rhythm
                </h3>
                <p className="text-xs text-[#57534E]">
                  Schedule consistent daily anchors for Morning Offering, Angelus, Rosary, and Night Prayer.
                </p>
              </div>
              <Bell className="w-5 h-5 text-[#57534E] shrink-0" aria-hidden="true" />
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
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#1C1917]">{rem.label}</p>
                    <p className="text-[11px] text-[#57534E]">
                      {rem.enabled ? 'Reminder active locally' : 'Reminder paused'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
                    <input
                      type="time"
                      value={rem.time}
                      onChange={(e) => updateReminderTime(rem.id, e.target.value)}
                      aria-label={`${rem.label} time`}
                      className="min-h-[40px] sm:min-h-0 px-2.5 py-1 rounded border border-[#E3DBCE] bg-[#F4EFE6] text-xs font-medium text-[#1C1917] tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => void toggleReminder(rem.id)}
                      aria-pressed={rem.enabled}
                      className={`min-h-[40px] sm:min-h-0 px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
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
            className="lg:col-span-6 border border-[#E3DBCE] rounded-xl bg-[#FBF9F5] p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E3DBCE]">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#1C1917]">
                  Bookmarked Prayers ({bookmarkedPrayers.length})
                </h3>
                <p className="text-xs text-[#57534E]">
                  Your personal daily prayer shortlist saved on this device.
                </p>
              </div>
              <Bookmark className="w-5 h-5 text-[#991B1B] shrink-0" aria-hidden="true" />
            </div>

            {bookmarkedPrayers.length === 0 ? (
              <p className="text-sm text-[#57534E] py-4">
                No prayers bookmarked yet. Click the bookmark button on any prayer in the Prayers tab to pin it here.
              </p>
            ) : (
              <div className="space-y-4">
                {bookmarkedPrayers.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-lg border border-[#E3DBCE] bg-[#F4EFE6]/60 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display text-xl font-semibold text-[#1C1917]">
                        {p.title}
                      </h4>
                      <button
                        type="button"
                        onClick={() => toggleBookmark(p.id)}
                        className="text-xs font-medium text-[#991B1B] hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                    <p className="font-missal text-sm text-[#292524] whitespace-pre-line leading-relaxed">
                      {p.english}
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
