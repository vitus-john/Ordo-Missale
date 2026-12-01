import React, { useMemo, useState } from 'react';
import { BookHeart, Check, ClipboardPlus, ChevronDown, ChevronUp } from 'lucide-react';
import { getDailyReflectionForDay } from '../data/dailyReflections';
import { LiturgicalDay } from '../data/liturgicalCalendar';

interface DailyReflectionSectionProps {
  day: LiturgicalDay;
  proseClass: string;
  sacristyMemo: string;
  variant?: 'inline' | 'standalone';
  onChangeMemo: (text: string) => void;
  onOpenStandaloneTab?: () => void;
}

export const DailyReflectionSection: React.FC<DailyReflectionSectionProps> = ({
  day,
  proseClass,
  sacristyMemo,
  variant = 'inline',
  onChangeMemo,
  onOpenStandaloneTab,
}) => {
  const reflection = useMemo(() => getDailyReflectionForDay(day), [day]);
  const [expanded, setExpanded] = useState<boolean>(variant === 'standalone');
  const [inserted, setInserted] = useState<boolean>(false);

  const handleAddToHomilyOutline = () => {
    const bulletLines = reflection.homilyPoints
      .map((p, idx) => `${idx + 1}. ${p.heading} (${p.citation}) — ${p.insight}`)
      .join('\n');
    const block = `[${reflection.themeTitle}]\nFocus: ${reflection.centralFocus}\n${bulletLines}\nPastoral Application: ${reflection.pastoralTakeaway}`;
    const nextMemo = sacristyMemo.trim()
      ? `${sacristyMemo.trim()}\n\n${block}`
      : block;
    onChangeMemo(nextMemo);
    setInserted(true);
    window.setTimeout(() => setInserted(false), 2500);
  };

  if (variant === 'inline') {
    return (
      <section
        aria-label="Daily Reflection for Homily Preparation"
        className="rounded-xl border border-[#E3DBCE] bg-[#F4EFE6]/80 p-4 sm:p-6 space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <p className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[#991B1B] font-semibold">
              <BookHeart className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Daily Reflection · Homily Preparation</span>
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
              {reflection.themeTitle}
            </h2>
            <p className="text-xs text-[#57534E] tabular-nums">
              {reflection.scriptureBridge}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto shrink-0">
            <button
              type="button"
              onClick={handleAddToHomilyOutline}
              className="min-h-[40px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] text-xs font-medium text-[#1C1917] hover:bg-white transition-colors whitespace-nowrap"
            >
              {inserted ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#14532D]" />
                  <span>Added to Outline</span>
                </>
              ) : (
                <>
                  <ClipboardPlus className="w-3.5 h-3.5 text-[#991B1B]" />
                  <span>Add to Homily Notes</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              className="min-h-[40px] inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] text-xs font-medium text-[#44403C] hover:bg-white transition-colors whitespace-nowrap"
            >
              <span>{expanded ? 'Collapse' : 'Read Full'}</span>
              {expanded ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        <p className={`font-missal italic text-[#1C1917] ${proseClass}`}>
          {reflection.centralFocus}
        </p>

        {expanded && (
          <div className="pt-3 border-t border-[#E3DBCE] space-y-5">
            <p className="text-sm text-[#292524] leading-relaxed">
              {reflection.meditation}
            </p>

            <div className="space-y-2.5">
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-semibold">
                Three Preaching Points
              </p>
              <div className="grid grid-cols-1 gap-2.5">
                {reflection.homilyPoints.map((pt, i) => (
                  <div
                    key={pt.heading}
                    className="rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] p-3.5 space-y-1"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#1C1917]">
                        {i + 1}. {pt.heading}
                      </h3>
                      <span className="text-[11px] font-medium text-[#991B1B] tabular-nums">
                        {pt.citation}
                      </span>
                    </div>
                    <p className="text-xs text-[#44403C] leading-relaxed">
                      {pt.insight}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg bg-[#FBF9F5] border border-[#E3DBCE] p-3.5 space-y-1.5">
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#57534E] font-semibold">
                Pastoral Application
              </p>
              <p className="text-xs text-[#1C1917] leading-relaxed">
                {reflection.pastoralTakeaway}
              </p>
            </div>

            <blockquote className="pl-3.5 border-l-2 border-[#991B1B] font-missal italic text-sm text-[#44403C]">
              {reflection.patristicQuote.text}{' '}
              <footer className="mt-1 not-italic font-sans text-xs font-medium text-[#57534E]">
                — {reflection.patristicQuote.author}
              </footer>
            </blockquote>

            {onOpenStandaloneTab && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onOpenStandaloneTab}
                  className="text-xs font-semibold text-[#991B1B] hover:underline"
                >
                  Open Dedicated Homily Reflection Tab →
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    );
  }

  return (
    <div className="pt-8 space-y-8 max-w-[68ch]">
      <header className="pb-5 border-b border-[#E3DBCE] flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <p className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[#991B1B] font-semibold">
            <BookHeart className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Priest’s Daily Homily Reflection</span>
          </p>
          <h2 className="font-display text-3xl font-semibold text-[#1C1917]">
            {reflection.themeTitle}
          </h2>
          <p className="text-xs text-[#57534E] tabular-nums">
            {reflection.scriptureBridge}
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddToHomilyOutline}
          className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1C1917] text-[#FBF9F5] text-xs font-medium hover:bg-[#292524] transition-colors whitespace-nowrap shrink-0"
        >
          {inserted ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#FDE68A]" />
              <span>Outline Added Below</span>
            </>
          ) : (
            <>
              <ClipboardPlus className="w-3.5 h-3.5 text-[#FDE68A]" />
              <span>Insert into Homily Outline</span>
            </>
          )}
        </button>
      </header>

      <section aria-label="Central Homily Focus" className="space-y-3">
        <p className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-semibold">
          Central Proclamation
        </p>
        <p className={`font-missal italic text-[#1C1917] ${proseClass}`}>
          {reflection.centralFocus}
        </p>
        <p className={`font-missal text-[#292524] ${proseClass}`}>
          {reflection.meditation}
        </p>
      </section>

      <hr className="border-[#E3DBCE]" />

      <section aria-label="Structured Preaching Points" className="space-y-4">
        <h3 className="text-xs uppercase tracking-[0.14em] text-[#57534E] font-semibold">
          Homily Structure &amp; Lectionary Connections
        </h3>
        <div className="space-y-3">
          {reflection.homilyPoints.map((pt, idx) => (
            <div
              key={pt.heading}
              className="rounded-xl border border-[#E3DBCE] bg-[#F4EFE6]/70 p-4 space-y-1.5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="font-display text-xl font-semibold text-[#1C1917]">
                  0{idx + 1}. {pt.heading}
                </h4>
                <span className="text-xs font-medium text-[#991B1B] tabular-nums">
                  {pt.citation}
                </span>
              </div>
              <p className="text-sm text-[#292524] leading-relaxed">
                {pt.insight}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        aria-label="Pastoral Application and Patristic Witness"
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        <div className="rounded-xl border border-[#E3DBCE] bg-[#F4EFE6]/70 p-4 space-y-1.5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-semibold">
            Pastoral Application
          </p>
          <p className="text-sm text-[#1C1917] leading-relaxed">
            {reflection.pastoralTakeaway}
          </p>
        </div>

        <div className="rounded-xl border border-[#E3DBCE] bg-[#F4EFE6]/70 p-4 space-y-1.5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-semibold">
            Patristic Voice
          </p>
          <p className="font-missal italic text-sm text-[#1C1917] leading-relaxed">
            {reflection.patristicQuote.text}
          </p>
          <p className="text-xs font-medium text-[#57534E]">
            — {reflection.patristicQuote.author}
          </p>
        </div>
      </section>

      <section aria-label="Celebrant Homily Draft" className="space-y-2 pt-2">
        <label
          htmlFor="homily-prep-memo"
          className="block text-xs uppercase tracking-[0.14em] text-[#57534E] font-semibold"
        >
          Homily Draft &amp; Celebrant Notes ({day.isoDate})
        </label>
        <textarea
          id="homily-prep-memo"
          rows={5}
          value={sacristyMemo}
          onChange={(e) => onChangeMemo(e.target.value)}
          placeholder="Outline your homily introduction, illustrations, and closing call to discipleship..."
          className="w-full rounded-lg border border-[#E3DBCE] bg-[#F4EFE6]/60 px-4 py-3 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1C1917]/20"
        />
      </section>
    </div>
  );
};
