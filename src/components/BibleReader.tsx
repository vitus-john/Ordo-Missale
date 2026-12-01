import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Highlighter,
  Loader2,
  Search,
  Trash2,
} from 'lucide-react';
import {
  BIBLE_CATALOG,
  BIBLE_SECTIONS_ORDER,
  BIBLE_TRANSLATIONS,
  BibleBookData,
  BibleChapter,
  BibleSearchHit,
  BibleTestament,
  BibleTranslationId,
  getBooksForTranslation,
  isBookAvailableInTranslation,
  parseScriptureReference,
} from '../data/bible';
import {
  BibleHighlight,
  HIGHLIGHT_COLORS,
  HighlightColor,
} from '../types/sacristy';

interface BibleReaderProps {
  proseClass: string;
  highlights: Record<string, BibleHighlight>;
  activeBrush: HighlightColor;
  onChangeBrush: (color: HighlightColor) => void;
  onSaveHighlight: (highlight: BibleHighlight) => void;
  onRemoveHighlight: (verseKey: string) => void;
}

type BibleViewMode = 'read' | 'highlights';
type TestamentFilter = 'All' | BibleTestament;

const BRUSH_ORDER: HighlightColor[] = ['gold', 'crimson', 'sage', 'violet'];
const STORAGE_TRANSLATION_KEY = 'ordo_missale_bible_translation_v1';

export const BibleReader: React.FC<BibleReaderProps> = ({
  proseClass,
  highlights,
  activeBrush,
  onChangeBrush,
  onSaveHighlight,
  onRemoveHighlight,
}) => {
  const [translation, setTranslation] = useState<BibleTranslationId>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_TRANSLATION_KEY);
      if (saved === 'webc' || saved === 'dra' || saved === 'bsb') return saved;
    } catch {
      // ignore
    }
    return 'webc';
  });

  const [selectedBookId, setSelectedBookId] = useState<string>('luke');
  const [selectedChapterNum, setSelectedChapterNum] = useState<number>(1);
  const [targetVerseNum, setTargetVerseNum] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<BibleViewMode>('read');
  const [testamentFilter, setTestamentFilter] = useState<TestamentFilter>('All');
  const [showBookDrawer, setShowBookDrawer] = useState<boolean>(false);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<BibleSearchHit[]>([]);
  const [searchLoading, setSearchLoading] = useState<boolean>(false);

  const [bookCache, setBookCache] = useState<Record<string, BibleBookData>>({});
  const [bookLoading, setBookLoading] = useState<boolean>(true);
  const [bookError, setBookError] = useState<string | null>(null);

  const [editingNoteKey, setEditingNoteKey] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState<string>('');
  const verseRefs = useRef<Record<number, HTMLDivElement | null>>({});

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_TRANSLATION_KEY, translation);
    } catch {
      // ignore
    }
  }, [translation]);

  const availableBooks = useMemo(
    () => getBooksForTranslation(translation),
    [translation]
  );

  // If switching to BSB while reading a Deuterocanonical book, gracefully move to Genesis 1
  useEffect(() => {
    if (!isBookAvailableInTranslation(selectedBookId, translation)) {
      setSelectedBookId('genesis');
      setSelectedChapterNum(1);
    }
  }, [selectedBookId, translation]);

  const activeTranslationMeta = useMemo(
    () =>
      BIBLE_TRANSLATIONS.find((t) => t.id === translation) ??
      BIBLE_TRANSLATIONS[0],
    [translation]
  );

  const activeBookMeta = useMemo(
    () =>
      availableBooks.find((b) => b.id === selectedBookId) ?? availableBooks[0],
    [availableBooks, selectedBookId]
  );

  const cacheKey = `${translation}:${activeBookMeta.id}`;
  const activeBookData = bookCache[cacheKey];

  // Fetch the active book (from static offline JSON for webc, or API for dra/bsb)
  useEffect(() => {
    if (bookCache[cacheKey]) {
      setBookLoading(false);
      setBookError(null);
      return;
    }

    let cancelled = false;
    setBookLoading(true);
    setBookError(null);

    const url =
      translation === 'webc'
        ? `/bible/webc/${activeBookMeta.id}.json`
        : `/api/bible/book/${translation}/${activeBookMeta.id}`;

    fetch(url)
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`Unable to load ${activeBookMeta.name} (HTTP ${res.status}).`);
        }
        return (await res.json()) as BibleBookData;
      })
      .then((data) => {
        if (cancelled) return;
        setBookCache((prev) => ({ ...prev, [cacheKey]: data }));
        setBookLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setBookError(
          err instanceof Error
            ? err.message
            : `Unable to load ${activeBookMeta.name}.`
        );
        setBookLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeBookMeta.id, activeBookMeta.name, bookCache, cacheKey, translation]);

  const chapterList = useMemo<BibleChapter[]>(() => {
    if (activeBookData?.chapters?.length) {
      return activeBookData.chapters;
    }
    return Array.from({ length: activeBookMeta.chapters }, (_, i) => ({
      chapter: i + 1,
      heading: `${activeBookMeta.name} ${i + 1}`,
      verses: [],
    }));
  }, [activeBookData, activeBookMeta]);

  const activeChapter = useMemo(() => {
    const clamped = Math.max(1, Math.min(selectedChapterNum, chapterList.length));
    return chapterList[clamped - 1] ?? chapterList[0];
  }, [chapterList, selectedChapterNum]);

  useEffect(() => {
    if (selectedChapterNum > chapterList.length) {
      setSelectedChapterNum(chapterList.length);
    }
  }, [chapterList.length, selectedChapterNum]);

  // Smooth scroll to jumped verse once chapter loads
  useEffect(() => {
    if (!targetVerseNum || bookLoading) return;
    const node = verseRefs.current[targetVerseNum];
    if (node) {
      node.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const timer = window.setTimeout(() => setTargetVerseNum(null), 2800);
      return () => window.clearTimeout(timer);
    }
  }, [targetVerseNum, bookLoading, activeChapter.chapter, activeBookMeta.id]);

  // Direct Scripture reference match (e.g. "John 3:16", "Psalms 23", "Sirach 2")
  const referenceMatch = useMemo(
    () => parseScriptureReference(searchQuery),
    [searchQuery]
  );

  // Full-Bible server search with debounced fetch and local offline cache fallback
  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSearchResults([]);
      setSearchLoading(false);
      return;
    }

    let cancelled = false;
    setSearchLoading(true);

    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/bible/search?q=${encodeURIComponent(q)}`);
        if (!res.ok) throw new Error('Search unavailable');
        const data = (await res.json()) as { hits?: BibleSearchHit[] };
        if (!cancelled) {
          setSearchResults(data.hits ?? []);
          setSearchLoading(false);
        }
      } catch {
        // Offline fallback: search all already-cached books
        if (cancelled) return;
        const lower = q.toLowerCase();
        const localHits: BibleSearchHit[] = [];
        for (const book of Object.values(bookCache)) {
          for (const ch of book.chapters) {
            for (const v of ch.verses) {
              const ref = `${book.name} ${ch.chapter}:${v.verse}`;
              if (
                v.text.toLowerCase().includes(lower) ||
                ref.toLowerCase().includes(lower)
              ) {
                localHits.push({
                  bookId: book.id,
                  bookName: book.name,
                  chapter: ch.chapter,
                  verse: v.verse,
                  text: v.text,
                  verseKey: `bible:${book.id}:${ch.chapter}:${v.verse}`,
                });
                if (localHits.length >= 30) break;
              }
            }
            if (localHits.length >= 30) break;
          }
          if (localHits.length >= 30) break;
        }
        setSearchResults(localHits);
        setSearchLoading(false);
      }
    }, 220);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [bookCache, searchQuery]);

  const savedHighlightList = useMemo(
    () =>
      Object.values(highlights).sort((a, b) =>
        b.updatedAt.localeCompare(a.updatedAt)
      ),
    [highlights]
  );

  const filteredBooks = useMemo(() => {
    if (testamentFilter === 'All') return availableBooks;
    return availableBooks.filter((b) => b.testament === testamentFilter);
  }, [availableBooks, testamentFilter]);

  const activeBookIndex = availableBooks.findIndex(
    (b) => b.id === activeBookMeta.id
  );

  const handleSelectBook = (bookId: string, chapter = 1, verse?: number) => {
    if (!isBookAvailableInTranslation(bookId, translation)) {
      setTranslation('webc');
    }
    setSelectedBookId(bookId);
    setSelectedChapterNum(chapter);
    setTargetVerseNum(verse ?? null);
    setViewMode('read');
    setShowBookDrawer(false);
  };

  const handleStepChapter = (delta: number) => {
    const nextCh = activeChapter.chapter + delta;
    if (nextCh >= 1 && nextCh <= chapterList.length) {
      setSelectedChapterNum(nextCh);
      setTargetVerseNum(null);
      return;
    }
    if (delta < 0 && activeBookIndex > 0) {
      const prevBook = availableBooks[activeBookIndex - 1];
      setSelectedBookId(prevBook.id);
      setSelectedChapterNum(prevBook.chapters);
      setTargetVerseNum(null);
    } else if (delta > 0 && activeBookIndex < availableBooks.length - 1) {
      const nextBook = availableBooks[activeBookIndex + 1];
      setSelectedBookId(nextBook.id);
      setSelectedChapterNum(1);
      setTargetVerseNum(null);
    }
  };

  const canGoPrevChapter =
    activeChapter.chapter > 1 || activeBookIndex > 0;
  const canGoNextChapter =
    activeChapter.chapter < chapterList.length ||
    activeBookIndex < availableBooks.length - 1;

  const handleToggleVerseHighlight = (
    verseKey: string,
    reference: string,
    excerpt: string
  ) => {
    const existing = highlights[verseKey];
    if (
      existing &&
      existing.color === activeBrush &&
      !existing.bookmarked &&
      !existing.note
    ) {
      onRemoveHighlight(verseKey);
      return;
    }
    onSaveHighlight({
      verseKey,
      reference,
      excerpt,
      color: activeBrush,
      note: existing?.note ?? '',
      bookmarked: existing?.bookmarked ?? false,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleToggleBookmark = (
    verseKey: string,
    reference: string,
    excerpt: string
  ) => {
    const existing = highlights[verseKey];
    onSaveHighlight({
      verseKey,
      reference,
      excerpt,
      color: existing?.color ?? activeBrush,
      note: existing?.note ?? '',
      bookmarked: !(existing?.bookmarked ?? false),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleOpenNoteEditor = (
    verseKey: string,
    reference: string,
    excerpt: string
  ) => {
    const existing = highlights[verseKey];
    if (!existing) {
      onSaveHighlight({
        verseKey,
        reference,
        excerpt,
        color: activeBrush,
        note: '',
        bookmarked: false,
        updatedAt: new Date().toISOString(),
      });
    }
    setEditingNoteKey(verseKey);
    setNoteDraft(existing?.note ?? '');
  };

  const handleSaveNote = (
    verseKey: string,
    reference: string,
    excerpt: string
  ) => {
    const existing = highlights[verseKey];
    onSaveHighlight({
      verseKey,
      reference,
      excerpt,
      color: existing?.color ?? activeBrush,
      note: noteDraft.trim(),
      bookmarked: existing?.bookmarked ?? false,
      updatedAt: new Date().toISOString(),
    });
    setEditingNoteKey(null);
  };

  return (
    <div className="pt-2 sm:pt-6 space-y-6 max-w-[74ch]">
      {/* Header & Translation Selector */}
      <div className="pb-4 border-b border-[#E3DBCE] flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-medium">
            Sacred Scripture · {activeTranslationMeta.canonNote}
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]">
            {viewMode === 'highlights'
              ? 'Scripture Highlights & Bookmarks'
              : `${activeBookMeta.name} · Chapter ${activeChapter.chapter}`}
          </h2>
          <p className="mt-1 text-xs text-[#57534E] leading-relaxed">
            {activeTranslationMeta.description}
          </p>
        </div>

        <div className="flex flex-col gap-2 w-full sm:w-auto shrink-0">
          <div className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex items-center gap-1 p-1 bg-[#F4EFE6] border border-[#E3DBCE] rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('read')}
              className={`min-h-[40px] sm:min-h-0 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                viewMode === 'read'
                  ? 'bg-[#1C1917] text-[#FBF9F5]'
                  : 'text-[#44403C] hover:text-[#1C1917]'
              }`}
            >
              Read Scripture
            </button>
            <button
              type="button"
              onClick={() => setViewMode('highlights')}
              className={`min-h-[40px] sm:min-h-0 px-3 py-1.5 text-xs font-medium rounded-md transition-colors tabular-nums whitespace-nowrap ${
                viewMode === 'highlights'
                  ? 'bg-[#1C1917] text-[#FBF9F5]'
                  : 'text-[#44403C] hover:text-[#1C1917]'
              }`}
            >
              Saved Highlights ({savedHighlightList.length})
            </button>
          </div>

          <select
            aria-label="Bible translation"
            value={translation}
            onChange={(e) => setTranslation(e.target.value as BibleTranslationId)}
            className="min-h-[40px] sm:min-h-[36px] w-full px-3 py-1.5 rounded-lg border border-[#E3DBCE] bg-[#F4EFE6] text-xs font-medium text-[#1C1917]"
          >
            {BIBLE_TRANSLATIONS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.shortLabel}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Highlighter Brush Bar + Full-Bible Search */}
      <div className="bg-[#F4EFE6] border border-[#E3DBCE] rounded-xl p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] w-full">
            <span className="inline-flex items-center gap-1.5 shrink-0">
              <Highlighter className="w-4 h-4 text-[#1C1917]" aria-hidden="true" />
              <span className="font-medium text-[#1C1917]">Highlighter Brush:</span>
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {BRUSH_ORDER.map((colorKey) => {
                const c = HIGHLIGHT_COLORS[colorKey];
                const isActive = activeBrush === colorKey;
                return (
                  <button
                    key={colorKey}
                    type="button"
                    onClick={() => onChangeBrush(colorKey)}
                    aria-pressed={isActive}
                    className={`min-h-[38px] sm:min-h-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-[#1C1917] text-[#FBF9F5] border-[#1C1917]'
                        : 'bg-[#FBF9F5] text-[#1C1917] border-[#E3DBCE] hover:bg-white'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block"
                      style={{ backgroundColor: c.swatch }}
                      aria-hidden="true"
                    />
                    <span>{c.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Full-Bible Search + Reference Jump */}
        <div className="relative">
          <Search
            className="w-4 h-4 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search all 73 books or jump to a verse (e.g. John 3:16, Psalm 23, shepherd)..."
            aria-label="Search all 73 books of Sacred Scripture"
            className="w-full min-h-[42px] sm:min-h-0 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] pl-9 pr-3.5 py-2 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1C1917]/20"
          />
        </div>
      </div>

      {/* Direct Reference Jump + Full-Bible Search Results */}
      {searchQuery.trim().length >= 2 && (
        <section
          aria-label="Scripture search results"
          className="border border-[#E3DBCE] rounded-xl bg-[#FBF9F5] divide-y divide-[#E3DBCE] overflow-hidden"
        >
          {referenceMatch && (
            <button
              type="button"
              onClick={() => {
                handleSelectBook(
                  referenceMatch.book.id,
                  referenceMatch.chapter,
                  referenceMatch.verse
                );
                setSearchQuery('');
              }}
              className="w-full text-left px-4 py-3 bg-[#F4EFE6] hover:bg-white transition-colors flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#991B1B] font-semibold">
                  Jump Directly to Reference
                </p>
                <p className="text-sm font-semibold text-[#1C1917] tabular-nums">
                  {referenceMatch.book.name} {referenceMatch.chapter}
                  {referenceMatch.verse ? `:${referenceMatch.verse}` : ''}
                  {!isBookAvailableInTranslation(referenceMatch.book.id, translation) && (
                    <span className="ml-2 text-xs font-normal text-[#57534E]">
                      (switches to WEB Catholic)
                    </span>
                  )}
                </p>
              </div>
              <span className="text-xs font-medium text-[#991B1B] shrink-0">
                Open →
              </span>
            </button>
          )}

          <div className="px-4 py-2.5 bg-[#F4EFE6]/70 text-xs font-medium text-[#57534E] tabular-nums flex items-center justify-between gap-2">
            <span>
              {searchLoading
                ? 'Searching across all 73 books…'
                : `${searchResults.length}${searchResults.length === 40 ? '+' : ''} ${
                    searchResults.length === 1 ? 'verse match' : 'verse matches'
                  } for “${searchQuery.trim()}”`}
            </span>
            {searchLoading && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#991B1B]" />}
          </div>

          {!searchLoading && searchResults.length === 0 ? (
            referenceMatch ? null : (
              <p className="p-4 text-sm text-[#57534E]">
                No matching verses found for “{searchQuery.trim()}”.
              </p>
            )
          ) : (
            <div className="max-h-80 overflow-y-auto divide-y divide-[#E3DBCE]">
              {searchResults.map((hit) => (
                <button
                  key={hit.verseKey}
                  type="button"
                  onClick={() => {
                    handleSelectBook(hit.bookId, hit.chapter, hit.verse);
                    setSearchQuery('');
                  }}
                  className="w-full text-left px-4 py-3 hover:bg-[#F4EFE6]/60 transition-colors"
                >
                  <p className="text-xs font-semibold text-[#991B1B] tabular-nums">
                    {hit.bookName} {hit.chapter}:{hit.verse}
                  </p>
                  <p className="mt-1 font-missal text-sm text-[#1C1917]">
                    {hit.text}
                  </p>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* VIEW: READ SCRIPTURE */}
      {viewMode === 'read' && (
        <>
          {/* Complete 73-Book & Chapter Navigation Console */}
          <div className="bg-[#F4EFE6]/70 border border-[#E3DBCE] rounded-xl p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1 p-1 bg-[#FBF9F5] border border-[#E3DBCE] rounded-lg">
                {(['All', 'Old Testament', 'New Testament'] as TestamentFilter[]).map(
                  (tf) => (
                    <button
                      key={tf}
                      type="button"
                      onClick={() => setTestamentFilter(tf)}
                      className={`min-h-[36px] sm:min-h-0 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        testamentFilter === tf
                          ? 'bg-[#1C1917] text-[#FBF9F5]'
                          : 'text-[#44403C] hover:text-[#1C1917]'
                      }`}
                    >
                      {tf === 'All'
                        ? `All (${availableBooks.length})`
                        : tf === 'Old Testament'
                        ? `Old (${availableBooks.filter((b) => b.testament === 'Old Testament').length})`
                        : `New (${availableBooks.filter((b) => b.testament === 'New Testament').length})`}
                    </button>
                  )
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowBookDrawer((prev) => !prev)}
                aria-expanded={showBookDrawer}
                className="min-h-[38px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] text-xs font-medium text-[#1C1917] hover:bg-white transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#991B1B]" />
                <span>Browse All Books</span>
                {showBookDrawer ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            {/* Primary Book + Chapter Selector + Prev/Next */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
              <select
                aria-label="Select Bible book"
                value={activeBookMeta.id}
                onChange={(e) => handleSelectBook(e.target.value, 1)}
                className="sm:col-span-5 min-h-[42px] sm:min-h-[38px] w-full px-3 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] text-xs font-semibold text-[#1C1917]"
              >
                {BIBLE_SECTIONS_ORDER.map((section) => {
                  const sectionBooks = filteredBooks.filter(
                    (b) => b.section === section
                  );
                  if (sectionBooks.length === 0) return null;
                  return (
                    <optgroup key={section} label={section}>
                      {sectionBooks.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name} ({b.chapters} ch)
                        </option>
                      ))}
                    </optgroup>
                  );
                })}
              </select>

              <select
                aria-label="Select chapter"
                value={activeChapter.chapter}
                onChange={(e) => {
                  setSelectedChapterNum(Number(e.target.value));
                  setTargetVerseNum(null);
                }}
                className="sm:col-span-3 min-h-[42px] sm:min-h-[38px] w-full px-3 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] text-xs font-medium text-[#1C1917] tabular-nums"
              >
                {chapterList.map((ch) => (
                  <option key={ch.chapter} value={ch.chapter}>
                    Chapter {ch.chapter}
                  </option>
                ))}
              </select>

              <div className="sm:col-span-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleStepChapter(-1)}
                  disabled={!canGoPrevChapter}
                  className="min-h-[42px] sm:min-h-[38px] inline-flex items-center justify-center gap-1 px-2.5 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] text-xs font-medium text-[#1C1917] hover:bg-white disabled:opacity-40 transition-colors whitespace-nowrap"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev Ch</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleStepChapter(1)}
                  disabled={!canGoNextChapter}
                  className="min-h-[42px] sm:min-h-[38px] inline-flex items-center justify-center gap-1 px-2.5 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] text-xs font-medium text-[#1C1917] hover:bg-white disabled:opacity-40 transition-colors whitespace-nowrap"
                >
                  <span>Next Ch</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Collapsible Canonical Books Drawer */}
            {showBookDrawer && (
              <div className="pt-3 border-t border-[#E3DBCE] space-y-4">
                {BIBLE_SECTIONS_ORDER.map((section) => {
                  const sectionBooks = filteredBooks.filter(
                    (b) => b.section === section
                  );
                  if (sectionBooks.length === 0) return null;
                  return (
                    <div key={section} className="space-y-1.5">
                      <p className="text-[11px] uppercase tracking-[0.12em] text-[#57534E] font-semibold">
                        {section}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {sectionBooks.map((book) => (
                          <button
                            key={book.id}
                            type="button"
                            onClick={() => handleSelectBook(book.id, 1)}
                            className={`min-h-[36px] sm:min-h-0 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                              book.id === activeBookMeta.id
                                ? 'bg-[#1C1917] text-[#FBF9F5] border-[#1C1917]'
                                : 'bg-[#FBF9F5] text-[#1C1917] border-[#E3DBCE] hover:bg-white'
                            }`}
                          >
                            {book.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Chapter Heading & Verses */}
          {bookLoading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-sm text-[#57534E]">
              <Loader2 className="w-5 h-5 animate-spin text-[#991B1B]" />
              <span>Loading {activeBookMeta.name}…</span>
            </div>
          ) : bookError ? (
            <div className="p-6 rounded-xl border border-[#991B1B]/30 bg-[#F4EFE6] text-sm text-[#991B1B] space-y-3">
              <p>{bookError}</p>
              {translation !== 'webc' && (
                <button
                  type="button"
                  onClick={() => setTranslation('webc')}
                  className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#1C1917] text-[#FBF9F5] text-xs font-medium"
                >
                  Switch to Offline Catholic Edition
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-1">
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#991B1B] font-semibold">
                  {activeBookMeta.section} · Chapter {activeChapter.chapter} of{' '}
                  {chapterList.length}
                </p>
                <h3 className="font-display text-2xl font-semibold text-[#1C1917]">
                  {activeChapter.heading}
                </h3>
                {activeChapter.subtitle && (
                  <p className="font-missal italic text-sm text-[#57534E]">
                    {activeChapter.subtitle}
                  </p>
                )}
              </div>

              <p className="text-xs text-[#57534E]">
                Tap any verse to apply your selected highlight brush, bookmark it, or add a homily reflection note.
              </p>

              <div className="space-y-2.5">
                {activeChapter.verses.map((v) => {
                  const verseKey = `bible:${activeBookMeta.id}:${activeChapter.chapter}:${v.verse}`;
                  const reference = `${activeBookMeta.name} ${activeChapter.chapter}:${v.verse}`;
                  const saved = highlights[verseKey];
                  const styleTokens = saved ? HIGHLIGHT_COLORS[saved.color] : null;
                  const isEditingNote = editingNoteKey === verseKey;
                  const isTarget = targetVerseNum === v.verse;

                  return (
                    <div
                      key={verseKey}
                      ref={(el) => {
                        verseRefs.current[v.verse] = el;
                      }}
                      className={`rounded-lg px-3 sm:px-3.5 py-2.5 border transition-colors ${
                        isTarget ? 'ring-2 ring-[#991B1B]/60' : ''
                      }`}
                      style={{
                        backgroundColor: styleTokens
                          ? styleTokens.bg
                          : isTarget
                          ? '#F4EFE6'
                          : 'transparent',
                        borderColor: styleTokens ? styleTokens.border : 'transparent',
                      }}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            handleToggleVerseHighlight(verseKey, reference, v.text)
                          }
                          className={`text-left flex-1 font-missal text-[#1C1917] ${proseClass}`}
                        >
                          <sup className="font-sans text-[11px] font-semibold text-[#991B1B] mr-1.5 tabular-nums">
                            {v.verse}
                          </sup>
                          {v.text}
                        </button>

                        <div className="flex items-center justify-end gap-1 shrink-0 sm:pt-1">
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleBookmark(verseKey, reference, v.text)
                            }
                            aria-pressed={Boolean(saved?.bookmarked)}
                            aria-label={`Bookmark ${reference}`}
                            className={`min-h-[36px] min-w-[36px] inline-flex items-center justify-center p-1.5 rounded-md transition-colors ${
                              saved?.bookmarked
                                ? 'text-[#991B1B] bg-white/80'
                                : 'text-[#78716C] hover:text-[#1C1917]'
                            }`}
                          >
                            <Bookmark
                              className="w-3.5 h-3.5"
                              fill={saved?.bookmarked ? 'currentColor' : 'none'}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleOpenNoteEditor(verseKey, reference, v.text)
                            }
                            className="min-h-[36px] px-2.5 py-1 text-[11px] font-medium rounded-md text-[#44403C] hover:bg-white/80 transition-colors"
                          >
                            {saved?.note ? 'Edit Note' : 'Note'}
                          </button>
                          {saved && (
                            <button
                              type="button"
                              onClick={() => onRemoveHighlight(verseKey)}
                              aria-label={`Clear highlight on ${reference}`}
                              className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center p-1.5 text-[#78716C] hover:text-[#991B1B] rounded-md transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {saved?.note && !isEditingNote && (
                        <p className="mt-2 pl-5 text-xs italic text-[#44403C]">
                          Note: {saved.note}
                        </p>
                      )}

                      {isEditingNote && (
                        <div className="mt-2.5 pl-5 space-y-2">
                          <textarea
                            rows={2}
                            value={noteDraft}
                            onChange={(e) => setNoteDraft(e.target.value)}
                            placeholder="Add a reflection or homily note for this verse..."
                            className="w-full rounded-lg border border-[#D6CEBE] bg-white px-3 py-2 text-xs text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#1C1917]/20"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleSaveNote(verseKey, reference, v.text)
                              }
                              className="min-h-[36px] px-3 py-1 text-xs font-medium rounded-md bg-[#1C1917] text-[#FBF9F5]"
                            >
                              Save Note
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingNoteKey(null)}
                              className="min-h-[36px] px-3 py-1 text-xs font-medium rounded-md border border-[#D6CEBE] bg-white text-[#44403C]"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Bottom Chapter Footer Navigation */}
              <div className="pt-6 border-t border-[#E3DBCE] flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    handleStepChapter(-1);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  disabled={!canGoPrevChapter}
                  className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E3DBCE] bg-[#F4EFE6] text-xs font-medium text-[#1C1917] hover:bg-white disabled:opacity-40 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous Chapter</span>
                </button>

                <span className="text-xs text-[#57534E] tabular-nums hidden sm:inline">
                  {activeBookMeta.name} {activeChapter.chapter} / {chapterList.length}
                </span>

                <button
                  type="button"
                  onClick={() => {
                    handleStepChapter(1);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  disabled={!canGoNextChapter}
                  className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1C1917] text-[#FBF9F5] text-xs font-medium hover:bg-[#292524] disabled:opacity-40 transition-colors"
                >
                  <span>Next Chapter</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* VIEW: SAVED HIGHLIGHTS & BOOKMARKS */}
      {viewMode === 'highlights' && (
        <div className="space-y-3">
          {savedHighlightList.length === 0 ? (
            <div className="p-8 border border-[#E3DBCE] rounded-xl bg-[#F4EFE6]/50 text-center text-sm text-[#57534E]">
              You haven&apos;t highlighted or bookmarked any verses yet. Tap any verse in the Bible or Daily Readings to highlight it.
            </div>
          ) : (
            savedHighlightList.map((item) => {
              const tokens = HIGHLIGHT_COLORS[item.color];
              const isBibleVerse = item.verseKey.startsWith('bible:');
              const parts = isBibleVerse ? item.verseKey.split(':') : [];
              const jumpBook =
                parts.length === 4
                  ? BIBLE_CATALOG.find((b) => b.id === parts[1])
                  : undefined;

              return (
                <div
                  key={item.verseKey}
                  className="p-4 rounded-xl border space-y-2"
                  style={{
                    backgroundColor: tokens.bg,
                    borderColor: tokens.border,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#1C1917]">
                      {jumpBook ? (
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectBook(
                              jumpBook.id,
                              Number(parts[2]),
                              Number(parts[3])
                            )
                          }
                          className="hover:underline text-left"
                        >
                          {item.reference}
                        </button>
                      ) : (
                        <span>{item.reference}</span>
                      )}
                      {item.bookmarked && (
                        <span className="text-[#991B1B]">· Bookmarked</span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveHighlight(item.verseKey)}
                      aria-label={`Delete highlight for ${item.reference}`}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center p-1.5 text-[#57534E] hover:text-[#991B1B] rounded-md"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="font-missal text-sm text-[#1C1917] leading-relaxed">
                    “{item.excerpt}”
                  </p>
                  {item.note && (
                    <p className="text-xs italic text-[#44403C]">
                      Reflection: {item.note}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
