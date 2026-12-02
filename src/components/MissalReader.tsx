import React, { useEffect, useState } from 'react';
import { BookOpen, Eye, EyeOff, Highlighter, Minus, Plus, ScrollText, Sun, Sunset } from 'lucide-react';
import { BreviaryHourData, getLaudsForDay, getVespersForDay } from '../data/breviary';
import { LiturgicalDay, parseIsoDate } from '../data/liturgicalCalendar';
import { MASS_PARTS, ORDER_OF_MASS } from '../data/orderOfMass';
import { LiturgicalColor, VESTING_PRAYERS, VESTMENTS } from '../data/vestments';
import { resolveLiturgicalDayReadings } from '../lib/lectionaryResolver';
import {
  BibleHighlight,
  DailyIntention,
  HIGHLIGHT_COLORS,
  HighlightColor,
} from '../types/sacristy';
import { DailyIntentions } from './DailyIntentions';
import { DailyReflectionSection } from './DailyReflectionSection';

export type MissalTab =
  | 'propers'
  | 'reflection'
  | 'order'
  | 'lauds'
  | 'vespers'
  | 'vesting';

export const FONT_SCALE_CLASSES = [
  'text-[15px] leading-[1.72]',
  'text-[17px] leading-[1.78]',
  'text-[19px] leading-[1.82]',
  'text-[21px] leading-[1.84]',
];

interface MissalReaderProps {
  day: LiturgicalDay;
  activeColor: LiturgicalColor;
  activeTab: MissalTab;
  fontSizeStep: number;
  showRubrics: boolean;
  sacristyMemo: string;
  intentions: DailyIntention[];
  highlights: Record<string, BibleHighlight>;
  activeBrush: HighlightColor;
  onChangeTab: (tab: MissalTab) => void;
  onChangeFontSize: (delta: number) => void;
  onToggleRubrics: () => void;
  onChangeMemo: (text: string) => void;
  onAddIntention: (intention: DailyIntention) => void;
  onToggleIntention: (id: string) => void;
  onDeleteIntention: (id: string) => void;
  onChangeBrush: (color: HighlightColor) => void;
  onSaveHighlight: (highlight: BibleHighlight) => void;
  onRemoveHighlight: (verseKey: string) => void;
  onOpenSacristy?: () => void;
}

export const MissalReader: React.FC<MissalReaderProps> = ({
  day,
  activeColor,
  activeTab,
  fontSizeStep,
  showRubrics,
  sacristyMemo,
  intentions,
  highlights,
  activeBrush,
  onChangeTab,
  onChangeFontSize,
  onToggleRubrics,
  onChangeMemo,
  onAddIntention,
  onToggleIntention,
  onDeleteIntention,
  onChangeBrush,
  onSaveHighlight,
  onRemoveHighlight,
  onOpenSacristy,
}) => {
  const [resolvedDay, setResolvedDay] = useState<LiturgicalDay>(day);

  useEffect(() => {
    let cancelled = false;
    setResolvedDay(day);
    resolveLiturgicalDayReadings(day).then((hydrated) => {
      if (!cancelled) {
        setResolvedDay(hydrated);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [day]);

  const activeDay = resolvedDay.isoDate === day.isoDate ? resolvedDay : day;

  const dateObj = parseIsoDate(day.isoDate);
  const formattedDate = dateObj.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const vestment = VESTMENTS[activeColor];
  const prescribedVestment = VESTMENTS[day.prescribedColor];
  const proseClass = FONT_SCALE_CLASSES[fontSizeStep] ?? FONT_SCALE_CLASSES[1];

  return (
    <article
      aria-label="Daily Missal Reader"
      className="bg-[#FBF9F5] border border-[#E3DBCE] rounded-2xl p-4 sm:p-8 lg:p-10"
    >
      {/* Clean unboxed editorial metadata header */}
      <header className="pb-6 border-b border-[#E3DBCE]">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs uppercase tracking-[0.12em] text-[#57534E] font-medium">
          <span className="tabular-nums">{formattedDate}</span>
          <span aria-hidden="true">·</span>
          <span>{day.season}</span>
          <span aria-hidden="true">·</span>
          <span>{day.weekLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{day.cycleLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{day.rank}</span>
        </div>

        <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-[#1C1917] leading-[1.12] [text-wrap:balance]">
          {day.title}
        </h1>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-[#44403C]">
          <span className="inline-flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-sm inline-block shrink-0"
              style={{ backgroundColor: vestment.swatchHex }}
              aria-hidden="true"
            />
            <span>
              Vestment:{' '}
              <strong className="font-semibold text-[#1C1917]">
                {vestment.name}
              </strong>
              {activeColor !== day.prescribedColor && (
                <span className="text-[#57534E]">
                  {' '}
                  (Ordo prescribes {prescribedVestment.name})
                </span>
              )}
            </span>
          </span>
          <span aria-hidden="true" className="text-[#D6CEBE]">
            |
          </span>
          <span>Gloria: {day.gloria ? 'Sung / Recited' : 'Omitted'}</span>
          <span aria-hidden="true" className="text-[#D6CEBE]">
            |
          </span>
          <span>Creed: {day.creed ? 'Recited' : 'Omitted'}</span>
          {onOpenSacristy && (
            <>
              <span aria-hidden="true" className="text-[#D6CEBE]">
                |
              </span>
              <a
                href="/sacristy"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenSacristy();
                }}
                className="text-xs font-semibold text-[#991B1B] hover:underline"
              >
                Sacristy &amp; Vestments →
              </a>
            </>
          )}
        </div>

        {showRubrics && (
          <p className="mt-3 font-missal italic text-sm text-[#991B1B]">
            Rubric note: {day.sacristyNote}
          </p>
        )}
      </header>

      {/* Focused Missal & Breviary Toolbar */}
      <div className="py-4 border-b border-[#E3DBCE] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Missal and Breviary sections"
          className="w-full lg:w-auto flex flex-nowrap overflow-x-auto no-scrollbar sm:inline-flex sm:flex-wrap items-center gap-1 p-1 bg-[#F4EFE6] border border-[#E3DBCE] rounded-lg"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'propers'}
            onClick={() => onChangeTab('propers')}
            className={`min-h-[40px] sm:min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1C1917] ${
              activeTab === 'propers'
                ? 'bg-[#1C1917] text-[#FBF9F5]'
                : 'text-[#44403C] hover:text-[#1C1917]'
            }`}
          >
            Readings &amp; Propers
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'reflection'}
            onClick={() => onChangeTab('reflection')}
            className={`min-h-[40px] sm:min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1C1917] ${
              activeTab === 'reflection'
                ? 'bg-[#1C1917] text-[#FBF9F5]'
                : 'text-[#44403C] hover:text-[#1C1917]'
            }`}
          >
            Homily Reflection
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'order'}
            onClick={() => onChangeTab('order')}
            className={`min-h-[40px] sm:min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1C1917] ${
              activeTab === 'order'
                ? 'bg-[#1C1917] text-[#FBF9F5]'
                : 'text-[#44403C] hover:text-[#1C1917]'
            }`}
          >
            Order of Mass
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'lauds'}
            onClick={() => onChangeTab('lauds')}
            className={`min-h-[40px] sm:min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1C1917] ${
              activeTab === 'lauds'
                ? 'bg-[#1C1917] text-[#FBF9F5]'
                : 'text-[#44403C] hover:text-[#1C1917]'
            }`}
          >
            Lauds
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'vespers'}
            onClick={() => onChangeTab('vespers')}
            className={`min-h-[40px] sm:min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1C1917] ${
              activeTab === 'vespers'
                ? 'bg-[#1C1917] text-[#FBF9F5]'
                : 'text-[#44403C] hover:text-[#1C1917]'
            }`}
          >
            Vespers
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'vesting'}
            onClick={() => onChangeTab('vesting')}
            className={`min-h-[40px] sm:min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1C1917] ${
              activeTab === 'vesting'
                ? 'bg-[#1C1917] text-[#FBF9F5]'
                : 'text-[#44403C] hover:text-[#1C1917]'
            }`}
          >
            Vesting Prayers
          </button>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2 w-full lg:w-auto">
          <button
            type="button"
            onClick={onToggleRubrics}
            aria-pressed={showRubrics}
            className="min-h-[40px] sm:min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E3DBCE] bg-[#F4EFE6] text-[#1C1917] hover:bg-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1C1917]"
          >
            {showRubrics ? (
              <Eye className="w-3.5 h-3.5 text-[#991B1B]" />
            ) : (
              <EyeOff className="w-3.5 h-3.5 text-[#57534E]" />
            )}
            <span>{showRubrics ? 'Rubrics On' : 'Rubrics Off'}</span>
          </button>

          <div
            className="inline-flex items-center border border-[#E3DBCE] bg-[#F4EFE6] rounded-lg overflow-hidden shrink-0"
            aria-label="Adjust Scripture text size"
          >
            <button
              type="button"
              onClick={() => onChangeFontSize(-1)}
              disabled={fontSizeStep <= 0}
              aria-label="Decrease text size"
              className="min-h-[40px] min-w-[40px] sm:min-h-[36px] sm:min-w-0 px-2.5 flex items-center justify-center text-[#1C1917] hover:bg-white disabled:opacity-40 disabled:pointer-events-none transition-colors"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-xs font-medium text-[#57534E] tabular-nums select-none">
              Aa
            </span>
            <button
              type="button"
              onClick={() => onChangeFontSize(1)}
              disabled={fontSizeStep >= FONT_SCALE_CLASSES.length - 1}
              aria-label="Increase text size"
              className="min-h-[40px] min-w-[40px] sm:min-h-[36px] sm:min-w-0 px-2.5 flex items-center justify-center text-[#1C1917] hover:bg-white disabled:opacity-40 disabled:pointer-events-none transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: DAILY READINGS & MASS PROPERS */}
      {activeTab === 'propers' && (
        <div className="pt-8 space-y-10 max-w-[68ch]">
          {/* Subtle Highlighter Bar for Lectionary Passages */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 sm:px-4 py-2.5 rounded-lg border border-[#E3DBCE] bg-[#F4EFE6]/70">
            <span className="inline-flex items-center gap-2 text-xs text-[#57534E]">
              <Highlighter className="w-3.5 h-3.5 text-[#1C1917] shrink-0" aria-hidden="true" />
              <span>Tap any reading paragraph below to highlight</span>
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {(['gold', 'crimson', 'sage', 'violet'] as HighlightColor[]).map((cKey) => {
                const c = HIGHLIGHT_COLORS[cKey];
                const isCurrent = activeBrush === cKey;
                return (
                  <button
                    key={cKey}
                    type="button"
                    onClick={() => onChangeBrush(cKey)}
                    aria-pressed={isCurrent}
                    className={`min-h-[36px] sm:min-h-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium border transition-colors ${
                      isCurrent
                        ? 'bg-[#1C1917] text-[#FBF9F5] border-[#1C1917]'
                        : 'bg-[#FBF9F5] text-[#1C1917] border-[#E3DBCE] hover:bg-white'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: c.swatch }}
                      aria-hidden="true"
                    />
                    <span>{c.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Entrance Antiphon & Collect */}
          <section aria-label="Introductory Prayers" className="space-y-6">
            <div>
              <h2 className="text-xs uppercase tracking-[0.14em] text-[#57534E] font-semibold">
                Entrance Antiphon
              </h2>
              <p className={`mt-2 font-missal text-[#1C1917] ${proseClass}`}>
                {day.entranceAntiphon}
              </p>
            </div>

            <div className="pt-4 border-t border-[#E3DBCE]/70">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-xs uppercase tracking-[0.14em] text-[#57534E] font-semibold">
                  Collect (Opening Prayer)
                </h2>
                {showRubrics && (
                  <span className="font-missal italic text-xs text-[#991B1B]">
                    Let us pray.
                  </span>
                )}
              </div>
              <p className={`mt-2 font-missal text-[#1C1917] ${proseClass}`}>
                {day.collect}
              </p>
              {showRubrics && (
                <p className="mt-2 font-missal italic text-sm text-[#991B1B]">
                  Through our Lord Jesus Christ, your Son, who lives and reigns with you in the unity of the Holy Spirit, God, for ever and ever. — Amen.
                </p>
              )}
            </div>
          </section>

          <hr className="border-[#E3DBCE]" />

          {/* First Reading */}
          <section aria-label="First Reading">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                {activeDay.firstReading.label}
              </h2>
              <span className="text-sm font-medium text-[#57534E] tabular-nums">
                {activeDay.firstReading.citation}
              </span>
            </div>
            {showRubrics && (
              <p className="mt-1 font-missal italic text-sm text-[#991B1B]">
                {activeDay.firstReading.introRubric}
              </p>
            )}
            <div className={`mt-4 space-y-3 font-missal text-[#1C1917] ${proseClass}`}>
              {activeDay.firstReading.paragraphs.map((para, i) => {
                const verseKey = `missal:${activeDay.isoDate}:first:${i}`;
                const saved = highlights[verseKey];
                const tokens = saved ? HIGHLIGHT_COLORS[saved.color] : null;
                return (
                  <p
                    key={i}
                    onClick={() => {
                      if (saved && saved.color === activeBrush) {
                        onRemoveHighlight(verseKey);
                      } else {
                        onSaveHighlight({
                          verseKey,
                          reference: `${activeDay.firstReading.citation} (Reading I)`,
                          excerpt: para,
                          color: activeBrush,
                          note: saved?.note ?? '',
                          bookmarked: saved?.bookmarked ?? false,
                          updatedAt: new Date().toISOString(),
                        });
                      }
                    }}
                    title="Click to highlight or clear highlight"
                    className={`cursor-pointer rounded-md px-2 py-1 -mx-2 transition-colors ${
                      i === 0
                        ? 'first-letter:text-5xl first-letter:font-display first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-[0.85] first-letter:text-[#991B1B]'
                        : ''
                    }`}
                    style={
                      tokens
                        ? {
                            backgroundColor: tokens.bg,
                            boxShadow: `inset 0 0 0 1px ${tokens.border}`,
                          }
                        : undefined
                    }
                  >
                    {para}
                  </p>
                );
              })}
            </div>
            <p className="mt-4 font-missal italic text-sm text-[#57534E]">
              {activeDay.firstReading.closingDialogue}
            </p>
          </section>

          <hr className="border-[#E3DBCE]" />

          {/* Responsorial Psalm */}
          <section aria-label="Responsorial Psalm">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                Responsorial Psalm
              </h2>
              <span className="text-sm font-medium text-[#57534E] tabular-nums">
                {activeDay.psalm.citation}
              </span>
            </div>

            <p className={`mt-3 font-missal font-semibold text-[#1C1917] ${proseClass}`}>
              <span className="text-[#991B1B] mr-2">R.</span>
              {activeDay.psalm.response}
            </p>

            <div className={`mt-4 space-y-3 font-missal text-[#292524] ${proseClass}`}>
              {activeDay.psalm.stanzas.map((stanza, i) => (
                <p key={i} className="pl-4">
                  {stanza}
                </p>
              ))}
            </div>
          </section>

          {/* Second Reading */}
          {activeDay.secondReading && (
            <>
              <hr className="border-[#E3DBCE]" />
              <section aria-label="Second Reading">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                    {activeDay.secondReading.label}
                  </h2>
                  <span className="text-sm font-medium text-[#57534E] tabular-nums">
                    {activeDay.secondReading.citation}
                  </span>
                </div>
                {showRubrics && (
                  <p className="mt-1 font-missal italic text-sm text-[#991B1B]">
                    {activeDay.secondReading.introRubric}
                  </p>
                )}
                <div className={`mt-4 space-y-3 font-missal text-[#1C1917] ${proseClass}`}>
                  {activeDay.secondReading.paragraphs.map((para, i) => {
                    const verseKey = `missal:${activeDay.isoDate}:second:${i}`;
                    const saved = highlights[verseKey];
                    const tokens = saved ? HIGHLIGHT_COLORS[saved.color] : null;
                    return (
                      <p
                        key={i}
                        onClick={() => {
                          if (saved && saved.color === activeBrush) {
                            onRemoveHighlight(verseKey);
                          } else {
                            onSaveHighlight({
                              verseKey,
                              reference: `${activeDay.secondReading!.citation} (Reading II)`,
                              excerpt: para,
                              color: activeBrush,
                              note: saved?.note ?? '',
                              bookmarked: saved?.bookmarked ?? false,
                              updatedAt: new Date().toISOString(),
                            });
                          }
                        }}
                        title="Click to highlight or clear highlight"
                        className="cursor-pointer rounded-md px-2 py-1 -mx-2 transition-colors"
                        style={
                          tokens
                            ? {
                                backgroundColor: tokens.bg,
                                boxShadow: `inset 0 0 0 1px ${tokens.border}`,
                              }
                            : undefined
                        }
                      >
                        {para}
                      </p>
                    );
                  })}
                </div>
                <p className="mt-4 font-missal italic text-sm text-[#57534E]">
                  {activeDay.secondReading.closingDialogue}
                </p>
              </section>
            </>
          )}

          <hr className="border-[#E3DBCE]" />

          {/* Gospel Acclamation & Holy Gospel */}
          <section aria-label="Holy Gospel">
            <div className="pb-5">
              <p className="text-xs uppercase tracking-[0.14em] text-[#57534E] font-semibold">
                {activeDay.alleluia ? 'Gospel Acclamation · Alleluia' : 'Verse Before the Gospel'}
              </p>
              <p className={`mt-2 font-missal italic text-[#292524] ${proseClass}`}>
                {activeDay.alleluia ? 'Alleluia, alleluia. ' : ''}
                {activeDay.gospelAcclamation}
                {activeDay.alleluia ? ' Alleluia, alleluia.' : ''}
              </p>
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-2 pt-4 border-t border-[#E3DBCE]/70">
              <h2 className="font-display text-3xl font-semibold text-[#1C1917]">
                {activeDay.gospel.label}
              </h2>
              <span className="text-sm font-medium text-[#57534E] tabular-nums">
                {activeDay.gospel.citation}
              </span>
            </div>

            {showRubrics && (
              <p className="mt-1.5 font-missal italic text-sm text-[#991B1B]">
                The Lord be with you. — And with your spirit. · {activeDay.gospel.introRubric} — Glory to you, O Lord.
              </p>
            )}

            <div className={`mt-4 space-y-3 font-missal text-[#1C1917] ${proseClass}`}>
              {activeDay.gospel.paragraphs.map((para, i) => {
                const verseKey = `missal:${activeDay.isoDate}:gospel:${i}`;
                const saved = highlights[verseKey];
                const tokens = saved ? HIGHLIGHT_COLORS[saved.color] : null;
                return (
                  <p
                    key={i}
                    onClick={() => {
                      if (saved && saved.color === activeBrush) {
                        onRemoveHighlight(verseKey);
                      } else {
                        onSaveHighlight({
                          verseKey,
                          reference: `${activeDay.gospel.citation} (Gospel)`,
                          excerpt: para,
                          color: activeBrush,
                          note: saved?.note ?? '',
                          bookmarked: saved?.bookmarked ?? false,
                          updatedAt: new Date().toISOString(),
                        });
                      }
                    }}
                    title="Click to highlight or clear highlight"
                    className={`cursor-pointer rounded-md px-2 py-1 -mx-2 transition-colors ${
                      i === 0
                        ? 'first-letter:text-5xl first-letter:font-display first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-[0.85] first-letter:text-[#991B1B]'
                        : ''
                    }`}
                    style={
                      tokens
                        ? {
                            backgroundColor: tokens.bg,
                            boxShadow: `inset 0 0 0 1px ${tokens.border}`,
                          }
                        : undefined
                    }
                  >
                    {para}
                  </p>
                );
              })}
            </div>

            <p className="mt-4 font-missal italic text-sm text-[#57534E]">
              {activeDay.gospel.closingDialogue}
            </p>
          </section>

          {/* Daily Homily Reflection (Inline Meditation linked to Day's Readings) */}
          <DailyReflectionSection
            day={activeDay}
            proseClass={proseClass}
            sacristyMemo={sacristyMemo}
            variant="inline"
            onChangeMemo={onChangeMemo}
            onOpenStandaloneTab={() => onChangeTab('reflection')}
          />

          <hr className="border-[#E3DBCE]" />

          {/* Offertory & Communion Propers */}
          <section aria-label="Eucharistic Propers" className="space-y-6">
            <div>
              <h2 className="text-xs uppercase tracking-[0.14em] text-[#57534E] font-semibold">
                Prayer Over the Offerings
              </h2>
              <p className={`mt-2 font-missal text-[#1C1917] ${proseClass}`}>
                {day.prayerOverOfferings}
              </p>
            </div>

            <div className="pt-4 border-t border-[#E3DBCE]/70">
              <h2 className="text-xs uppercase tracking-[0.14em] text-[#57534E] font-semibold">
                Communion Antiphon
              </h2>
              <p className={`mt-2 font-missal text-[#1C1917] ${proseClass}`}>
                {day.communionAntiphon}
              </p>
            </div>

            <div className="pt-4 border-t border-[#E3DBCE]/70">
              <h2 className="text-xs uppercase tracking-[0.14em] text-[#57534E] font-semibold">
                Prayer After Communion
              </h2>
              <p className={`mt-2 font-missal text-[#1C1917] ${proseClass}`}>
                {day.prayerAfterCommunion}
              </p>
            </div>
          </section>

          <hr className="border-[#E3DBCE]" />

          {/* Daily Mass Intentions */}
          <DailyIntentions
            isoDate={day.isoDate}
            intentions={intentions}
            onAddIntention={onAddIntention}
            onToggleIntention={onToggleIntention}
            onDeleteIntention={onDeleteIntention}
          />

          {/* Priest's Sacristy / Homily Notes */}
          <section aria-label="Celebrant Sacristy Notes" className="space-y-2">
            <label
              htmlFor="sacristy-memo"
              className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#57534E] font-semibold"
            >
              <ScrollText className="w-3.5 h-3.5" />
              <span>Celebrant Notes &amp; Homily Outline ({day.isoDate})</span>
            </label>
            <textarea
              id="sacristy-memo"
              rows={3}
              value={sacristyMemo}
              onChange={(e) => onChangeMemo(e.target.value)}
              placeholder="Record homily thoughts, pastoral announcements, or liturgical reminders for this day..."
              className="w-full rounded-lg border border-[#E3DBCE] bg-[#F4EFE6]/60 px-4 py-3 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1C1917]/20"
            />
          </section>
        </div>
      )}

      {/* TAB 2: DEDICATED DAILY HOMILY REFLECTION */}
      {activeTab === 'reflection' && (
        <DailyReflectionSection
          day={activeDay}
          proseClass={proseClass}
          sacristyMemo={sacristyMemo}
          variant="standalone"
          onChangeMemo={onChangeMemo}
        />
      )}

      {/* TAB 3: COMPLETE ORDER OF MASS */}
      {activeTab === 'order' && (
        <div className="pt-8 space-y-8 max-w-[68ch]">
          <div className="pb-4 border-b border-[#E3DBCE] space-y-3">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                Complete Order of the Mass (Ordo Missae)
              </h2>
              <p className="mt-1 text-sm text-[#57534E]">
                Full Roman Rite dialogues, Eucharistic Prayer II, and responses calibrated for {day.title}.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {MASS_PARTS.map((part) => (
                <a
                  key={part}
                  href={`#mass-part-${part.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                  className="px-2.5 py-1 rounded-md border border-[#E3DBCE] bg-[#F4EFE6] text-[11px] font-medium text-[#1C1917] hover:bg-white transition-colors whitespace-nowrap"
                >
                  {part}
                </a>
              ))}
            </div>
          </div>

          {ORDER_OF_MASS.map((section, sIdx) => {
            const isOmitted = section.omitInPenitential && !day.gloria;
            const prevPart = sIdx > 0 ? ORDER_OF_MASS[sIdx - 1].part : null;
            const isNewPart = section.part !== prevPart;
            return (
              <section
                key={section.id}
                id={
                  isNewPart
                    ? `mass-part-${section.part.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
                    : undefined
                }
                className={`pb-6 border-b border-[#E3DBCE]/80 last:border-b-0 ${
                  isOmitted ? 'opacity-65' : ''
                }`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-medium">
                    {section.part}
                  </p>
                  {isOmitted && (
                    <span className="text-xs font-medium text-[#991B1B]">
                      Omitted on this day
                    </span>
                  )}
                </div>
                <h3 className="mt-1 font-display text-2xl font-semibold text-[#1C1917]">
                  {section.title}
                </h3>

                {showRubrics && section.rubric && (
                  <p className="mt-2 font-missal italic text-sm text-[#991B1B]">
                    {section.rubric}
                  </p>
                )}

                {section.body && (
                  <div className={`mt-3 space-y-3 font-missal text-[#1C1917] ${proseClass}`}>
                    {section.body.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                )}

                {section.dialogue && (
                  <div className="mt-3 space-y-2 pt-2">
                    {section.dialogue.map((line, dIdx) => (
                      <p
                        key={dIdx}
                        className={`font-missal ${
                          line.speaker === 'All' ? 'text-[#292524]' : 'text-[#1C1917]'
                        } ${proseClass}`}
                      >
                        <span
                          className={`font-sans text-xs uppercase tracking-wider font-semibold mr-2 ${
                            line.speaker === 'All' ? 'text-[#57534E]' : 'text-[#991B1B]'
                          }`}
                        >
                          {line.speaker}:
                        </span>
                        {line.text}
                      </p>
                    ))}
                  </div>
                )}

                {section.celebrant && (
                  <p className={`mt-3 font-missal text-[#1C1917] ${proseClass}`}>
                    <span className="font-sans text-xs uppercase tracking-wider font-semibold text-[#991B1B] mr-2">
                      Priest:
                    </span>
                    {section.celebrant}
                  </p>
                )}

                {section.people && (
                  <p className={`mt-1.5 font-missal text-[#292524] ${proseClass}`}>
                    <span className="font-sans text-xs uppercase tracking-wider font-semibold text-[#57534E] mr-2">
                      All:
                    </span>
                    {section.people}
                  </p>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* TAB 3 & 4: LAUDS & VESPERS */}
      {(activeTab === 'lauds' || activeTab === 'vespers') && (
        <BreviaryHourSection
          hour={activeTab === 'lauds' ? getLaudsForDay(day) : getVespersForDay(day)}
          day={day}
          proseClass={proseClass}
          showRubrics={showRubrics}
        />
      )}

      {/* TAB 5: SACRISTY VESTING PRAYERS */}
      {activeTab === 'vesting' && (
        <div className="pt-8 space-y-8 max-w-[68ch]">
          <div className="pb-4 border-b border-[#E3DBCE] flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                Traditional Sacristy Vesting Prayers
              </h2>
              <p className="mt-1 text-sm text-[#57534E]">
                Prayed quietly by the priest while putting on the {vestment.name.toLowerCase()} vestments prior to Holy Mass.
              </p>
            </div>
            <BookOpen className="w-5 h-5 text-[#57534E] shrink-0 mt-1" aria-hidden="true" />
          </div>

          <div className="space-y-8">
            {VESTING_PRAYERS.map((vp, idx) => (
              <section
                key={vp.piece}
                className="pb-6 border-b border-[#E3DBCE]/80 last:border-b-0"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-2xl font-semibold text-[#1C1917]">
                    0{idx + 1}. {vp.piece}
                  </h3>
                  <span className="font-missal italic text-sm text-[#57534E]">
                    {vp.latinTitle}
                  </span>
                </div>
                {showRubrics && (
                  <p className="mt-1.5 font-missal italic text-sm text-[#991B1B]">
                    {vp.rubric}
                  </p>
                )}
                <p className={`mt-3 font-missal text-[#1C1917] ${proseClass}`}>
                  “{vp.prayer}”
                </p>
                <p className="mt-2 font-missal italic text-sm text-[#57534E]">
                  {vp.latinPrayer}
                </p>
              </section>
            ))}
          </div>
        </div>
      )}
    </article>
  );
};

interface BreviaryHourSectionProps {
  hour: BreviaryHourData;
  day: LiturgicalDay;
  proseClass: string;
  showRubrics: boolean;
}

const BreviaryHourSection: React.FC<BreviaryHourSectionProps> = ({
  hour,
  day,
  proseClass,
  showRubrics,
}) => {
  const Icon = hour.hourName === 'Lauds' ? Sun : Sunset;

  return (
    <div className="pt-8 space-y-9 max-w-[68ch]">
      <div className="pb-4 border-b border-[#E3DBCE] flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-medium">
            {hour.subtitle}
          </p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-[#1C1917]">
            {hour.hourName} · {day.season}
          </h2>
        </div>
        <Icon className="w-5 h-5 text-[#57534E] shrink-0 mt-1" aria-hidden="true" />
      </div>

      {/* Introduction */}
      <section aria-label="Introduction" className="space-y-2">
        <h3 className="text-xs uppercase tracking-[0.14em] text-[#57534E] font-semibold">
          Introduction
        </h3>
        {showRubrics && (
          <p className="font-missal italic text-sm text-[#991B1B]">
            Making the Sign of the Cross, the priest begins:
          </p>
        )}
        <p className={`font-missal text-[#1C1917] ${proseClass}`}>
          <span className="text-[#991B1B] font-semibold mr-2">V.</span>
          O God, come to my assistance.
        </p>
        <p className={`font-missal text-[#1C1917] ${proseClass}`}>
          <span className="text-[#57534E] font-semibold mr-2">R.</span>
          O Lord, make haste to help me.
        </p>
        <p className={`font-missal text-[#292524] ${proseClass}`}>
          Glory to the Father, and to the Son, and to the Holy Spirit: as it was in the beginning, is now, and will be for ever. Amen.
          {day.alleluia ? ' Alleluia.' : ''}
        </p>
      </section>

      <hr className="border-[#E3DBCE]" />

      {/* Hymn */}
      <section aria-label="Hymn" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-2xl font-semibold text-[#1C1917]">
            Hymn
          </h3>
          <span className="text-xs text-[#57534E] font-medium">{hour.hymnTitle}</span>
        </div>
        <div className={`space-y-3 font-missal italic text-[#292524] ${proseClass}`}>
          {hour.hymnStanzas.map((stanza, idx) => (
            <p key={idx}>{stanza}</p>
          ))}
        </div>
      </section>

      <hr className="border-[#E3DBCE]" />

      {/* Psalmody */}
      <section aria-label="Psalmody" className="space-y-8">
        <h3 className="text-xs uppercase tracking-[0.14em] text-[#57534E] font-semibold">
          Psalmody
        </h3>
        {hour.psalms.map((psalm, idx) => (
          <div key={psalm.title} className="space-y-3 pb-6 border-b border-[#E3DBCE]/70 last:border-b-0 last:pb-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="font-display text-2xl font-semibold text-[#1C1917]">
                {psalm.title}
              </h4>
              <span className="text-xs text-[#57534E]">{psalm.citation}</span>
            </div>
            <p className="font-missal text-sm text-[#1C1917]">
              <span className="font-sans text-[11px] uppercase tracking-wider font-semibold text-[#991B1B] mr-2">
                Ant. {idx + 1}
              </span>
              {psalm.antiphon}
            </p>
            <div className={`space-y-3 font-missal text-[#1C1917] ${proseClass}`}>
              {psalm.verses.map((v, vIdx) => (
                <p key={vIdx}>{v}</p>
              ))}
              {psalm.doxology && (
                <p className="italic text-[#57534E]">
                  Glory to the Father, and to the Son, and to the Holy Spirit; as it was in the beginning, is now, and will be for ever. Amen.
                </p>
              )}
            </div>
          </div>
        ))}
      </section>

      <hr className="border-[#E3DBCE]" />

      {/* Short Reading & Responsory */}
      <section aria-label="Reading and Responsory" className="space-y-5">
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-2xl font-semibold text-[#1C1917]">
              Short Reading
            </h3>
            <span className="text-sm font-medium text-[#57534E] tabular-nums">
              {hour.shortReadingCitation}
            </span>
          </div>
          <p className={`mt-3 font-missal text-[#1C1917] ${proseClass}`}>
            {hour.shortReadingText}
          </p>
        </div>

        <div className="pt-4 border-t border-[#E3DBCE]/70 space-y-1.5">
          <h4 className="text-xs uppercase tracking-[0.14em] text-[#57534E] font-semibold">
            Short Responsory
          </h4>
          <p className={`font-missal text-[#1C1917] ${proseClass}`}>
            <span className="text-[#991B1B] font-semibold mr-2">V.</span>
            {hour.responsory.versicle}
          </p>
          <p className={`font-missal text-[#292524] ${proseClass}`}>
            <span className="text-[#57534E] font-semibold mr-2">R.</span>
            {hour.responsory.response}
          </p>
        </div>
      </section>

      <hr className="border-[#E3DBCE]" />

      {/* Gospel Canticle */}
      <section aria-label={hour.gospelCanticleTitle} className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-3xl font-semibold text-[#1C1917]">
            {hour.gospelCanticleTitle}
          </h3>
          <span className="text-sm font-medium text-[#57534E] tabular-nums">
            {hour.gospelCanticleCitation}
          </span>
        </div>

        <p className="font-missal text-sm text-[#1C1917]">
          <span className="font-sans text-[11px] uppercase tracking-wider font-semibold text-[#991B1B] mr-2">
            Antiphon
          </span>
          {hour.gospelCanticleAntiphon}
        </p>

        <div className={`space-y-3 font-missal text-[#1C1917] ${proseClass}`}>
          {hour.gospelCanticleVerses.map((line, i) => (
            <p
              key={i}
              className={
                i === 0
                  ? 'first-letter:text-5xl first-letter:font-display first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-[0.85] first-letter:text-[#991B1B]'
                  : ''
              }
            >
              {line}
            </p>
          ))}
          <p className="italic text-[#57534E]">
            Glory to the Father, and to the Son, and to the Holy Spirit; as it was in the beginning, is now, and will be for ever. Amen.
          </p>
        </div>
      </section>

      <hr className="border-[#E3DBCE]" />

      {/* Intercessions, Our Father & Concluding Prayer */}
      <section aria-label="Intercessions and Concluding Prayer" className="space-y-5">
        <div>
          <h3 className="text-xs uppercase tracking-[0.14em] text-[#57534E] font-semibold">
            Intercessions
          </h3>
          <p className={`mt-2 font-missal italic text-[#292524] ${proseClass}`}>
            {hour.intercessionsIntro}
          </p>
          <p className="mt-1 font-missal font-semibold text-sm text-[#991B1B]">
            R. {hour.intercessionsResponse}
          </p>
          <ul className={`mt-3 space-y-2.5 font-missal text-[#1C1917] ${proseClass}`}>
            {hour.intercessions.map((item, idx) => (
              <li key={idx} className="pl-4">
                — {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-4 border-t border-[#E3DBCE]/70">
          <h3 className="text-xs uppercase tracking-[0.14em] text-[#57534E] font-semibold">
            The Lord’s Prayer
          </h3>
          <p className={`mt-2 font-missal text-[#1C1917] ${proseClass}`}>
            Our Father, who art in heaven, hallowed be thy name; thy kingdom come; thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.
          </p>
        </div>

        <div className="pt-4 border-t border-[#E3DBCE]/70">
          <h3 className="text-xs uppercase tracking-[0.14em] text-[#57534E] font-semibold">
            Concluding Prayer
          </h3>
          <p className={`mt-2 font-missal text-[#1C1917] ${proseClass}`}>
            {hour.concludingPrayer}
          </p>
          {showRubrics && (
            <p className="mt-2 font-missal italic text-sm text-[#991B1B]">
              May the Lord bless us, protect us from all evil, and bring us to everlasting life. — Amen.
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
