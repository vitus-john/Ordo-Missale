import React from 'react';
import { Bookmark, BookOpen, ScrollText } from 'lucide-react';
import { CATHOLIC_PRAYERS } from '../data/catholicPrayers';
import { BibleHighlight } from '../types/sacristy';

interface FavoritesViewProps {
  proseClass: string;
  prayerBookmarks: Record<string, boolean>;
  highlights: Record<string, BibleHighlight>;
  onTogglePrayerBookmark: (id: string) => void;
  onNavigatePrayers: () => void;
  onNavigateBible: () => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  proseClass,
  prayerBookmarks,
  highlights,
  onTogglePrayerBookmark,
  onNavigatePrayers,
  onNavigateBible,
}) => {
  const bookmarkedPrayers = CATHOLIC_PRAYERS.filter((p) => prayerBookmarks[p.id]);
  const bookmarkedScriptures = Object.values(highlights).filter((h) => h.bookmarked);

  return (
    <article
      aria-label="Favorite Prayers and Scripture Passages"
      className="bg-[#FBF9F5] border border-[#E3DBCE] rounded-2xl p-4 sm:p-8 lg:p-10 space-y-6 sm:space-y-8"
    >
      <header className="pb-5 border-b border-[#E3DBCE] flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-medium">
            Saved Devotional Treasury
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight">
            Favorites
          </h1>
          <p className="mt-1 text-sm text-[#57534E]">
            Bookmarked prayers and Scripture passages preserved locally on this device.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <a
            href="/prayers"
            onClick={(e) => {
              e.preventDefault();
              onNavigatePrayers();
            }}
            className="min-h-[44px] sm:min-h-[38px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E3DBCE] bg-[#F4EFE6] text-xs font-medium text-[#1C1917] hover:bg-white transition-colors whitespace-nowrap"
          >
            <ScrollText className="w-3.5 h-3.5" />
            <span>Prayers Library</span>
          </a>
          <a
            href="/bible"
            onClick={(e) => {
              e.preventDefault();
              onNavigateBible();
            }}
            className="min-h-[44px] sm:min-h-[38px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E3DBCE] bg-[#F4EFE6] text-xs font-medium text-[#1C1917] hover:bg-white transition-colors whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Sacred Scripture</span>
          </a>
        </div>
      </header>

      {bookmarkedPrayers.length === 0 ? (
        <div className="border border-[#E3DBCE] rounded-xl bg-[#F4EFE6]/60 p-8 text-center space-y-3">
          <Bookmark className="w-7 h-7 text-[#991B1B] mx-auto" aria-hidden="true" />
          <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
            No Favorite Prayers Yet
          </h2>
          <p className="text-sm text-[#57534E] max-w-md mx-auto">
            Open the Prayers &amp; Novenas library and tap the bookmark icon on any traditional prayer to keep it ready here for daily devotion.
          </p>
          <a
            href="/prayers"
            onClick={(e) => {
              e.preventDefault();
              onNavigatePrayers();
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1C1917] text-[#FBF9F5] text-xs font-medium hover:bg-[#292524] transition-colors"
          >
            Explore Prayers Library
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 min-w-0">
          {bookmarkedPrayers.map((p) => (
            <article
              key={p.id}
              className="border border-[#E3DBCE] rounded-xl bg-[#F4EFE6]/50 p-4 sm:p-6 space-y-3 flex flex-col justify-between min-w-0"
            >
              <div className="space-y-3 min-w-0">
                <div className="flex items-start justify-between gap-3 sm:gap-4 min-w-0">
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] uppercase tracking-[0.12em] text-[#57534E] font-medium break-words">
                      {p.category} · {p.occasion}
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-semibold text-[#1C1917] break-words">
                      {p.title}
                    </h2>
                    {p.latinTitle && (
                      <p className="font-missal italic text-xs text-[#991B1B] break-words">
                        {p.latinTitle}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onTogglePrayerBookmark(p.id)}
                    aria-label={`Remove ${p.title} from Favorites`}
                    className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] text-xs font-medium text-[#991B1B] hover:bg-white transition-colors shrink-0"
                  >
                    <Bookmark className="w-3.5 h-3.5 fill-current" />
                    <span>Remove</span>
                  </button>
                </div>

                <div className={`font-missal text-[#1C1917] whitespace-pre-line break-words ${proseClass}`}>
                  {p.english}
                </div>

                {p.latin && (
                  <p className="font-missal italic text-sm text-[#57534E] whitespace-pre-line break-words leading-relaxed pt-2 border-t border-[#E3DBCE]/70">
                    {p.latin}
                  </p>
                )}
              </div>

              <p className="text-xs text-[#57534E] pt-2 break-words">{p.note}</p>
            </article>
          ))}
        </div>
      )}

      {bookmarkedScriptures.length > 0 && (
        <section
          aria-label="Bookmarked Scripture Verses"
          className="pt-6 border-t border-[#E3DBCE] space-y-4"
        >
          <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
            Bookmarked Scripture Passages ({bookmarkedScriptures.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bookmarkedScriptures.map((item) => (
              <div
                key={item.verseKey}
                className="rounded-xl border border-[#E3DBCE] bg-[#F4EFE6]/60 p-4 space-y-1.5"
              >
                <p className="text-xs font-semibold text-[#991B1B]">{item.reference}</p>
                <p className={`font-missal text-[#1C1917] ${proseClass}`}>
                  {item.excerpt}
                </p>
                {item.note && (
                  <p className="text-xs italic text-[#57534E]">Note: {item.note}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </article>
  );
};
