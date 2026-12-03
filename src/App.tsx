import { useEffect, useMemo, useRef, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  BookMarked,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Compass,
  Heart,
  LogIn,
  LogOut,
  ScrollText,
  Sparkles,
} from 'lucide-react';
import { BibleReader } from './components/BibleReader';
import { CatholicPrayers } from './components/CatholicPrayers';
import { FavoritesView } from './components/FavoritesView';
import { FeastSaintModal } from './components/FeastSaintModal';
import { LiturgicalCalendar } from './components/LiturgicalCalendar';
import { LiturgicalSeasonDashboard } from './components/LiturgicalSeasonDashboard';
import { FONT_SCALE_CLASSES, MissalReader, MissalTab } from './components/MissalReader';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { RosaryMaterialFinish } from './components/Rosary3DScene';
import { RosaryStudio } from './components/RosaryStudio';
import { SacristyInventory } from './components/SacristyInventory';
import { SaintsDirectory } from './components/SaintsDirectory';
import { VestmentStudio } from './components/VestmentStudio';
import { CATHOLIC_PRAYERS } from './data/catholicPrayers';
import { formatIsoDate, getLiturgicalDay } from './data/liturgicalCalendar';
import { getRecommendedMysterySet, MysteryCycleId } from './data/rosary';
import { LiturgicalColor, VESTMENT_ORDER, VESTMENTS } from './data/vestments';
import { auth, googleAuthProvider } from './lib/firebase';
import {
  clearRosarySession,
  loadRosarySession,
  saveRosarySession,
} from './lib/rosaryStorage';
import { AppRoute, navigateToRoute, normalizeRoute } from './lib/router';
import {
  BibleHighlight,
  DailyIntention,
  HighlightColor,
} from './types/sacristy';

function getLocalTodayDate(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

const STORAGE_OVERRIDES_KEY = 'ordo_missale_vestment_overrides_v1';
const STORAGE_MEMOS_KEY = 'ordo_missale_sacristy_memos_v1';
const STORAGE_INVENTORY_KEY = 'ordo_missale_sacristy_inventory_v1';
const STORAGE_INTENTIONS_KEY = 'ordo_missale_daily_intentions_v1';
const STORAGE_HIGHLIGHTS_KEY = 'ordo_missale_bible_highlights_v1';
const STORAGE_PRAYER_BOOKMARKS_KEY = 'ordo_missale_prayer_bookmarks_v1';

const DEFAULT_INVENTORY: Record<LiturgicalColor, boolean> = {
  green: true,
  white: true,
  violet: true,
  red: true,
  rose: true,
};

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function resolveAvailableColor(
  desired: LiturgicalColor,
  inventory: Record<LiturgicalColor, boolean>,
  availableColors: LiturgicalColor[]
): LiturgicalColor {
  if (inventory[desired]) return desired;
  if (desired === 'rose' && inventory.violet) return 'violet';
  if ((desired === 'red' || desired === 'violet' || desired === 'green') && inventory.white) {
    return 'white';
  }
  return availableColors[0] ?? 'white';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? normalizeRoute(window.location.pathname) : '/sacristy'
  );

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizeRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const [todayDate, setTodayDate] = useState<Date>(() => getLocalTodayDate());
  const todayIso = useMemo(() => formatIsoDate(todayDate), [todayDate]);

  const [selectedDate, setSelectedDate] = useState<Date>(() => getLocalTodayDate());
  const [viewYear, setViewYear] = useState<number>(() => getLocalTodayDate().getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(() => getLocalTodayDate().getMonth());

  const [missalTab, setMissalTab] = useState<MissalTab>('propers');
  const [fontSizeStep, setFontSizeStep] = useState<number>(1);
  const [showRubrics, setShowRubrics] = useState<boolean>(true);
  const [activeBrush, setActiveBrush] = useState<HighlightColor>('gold');

  const [user, setUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState<boolean>(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const memoSaveTimerRef = useRef<number | null>(null);

  const [inventory, setInventory] = useState<Record<LiturgicalColor, boolean>>(() => {
    const stored = loadStoredJson<Record<LiturgicalColor, boolean>>(
      STORAGE_INVENTORY_KEY,
      DEFAULT_INVENTORY
    );
    const merged = { ...DEFAULT_INVENTORY, ...stored };
    if (!VESTMENT_ORDER.some((c) => merged[c])) {
      return DEFAULT_INVENTORY;
    }
    return merged;
  });

  const [overrides, setOverrides] = useState<Record<string, LiturgicalColor>>(() =>
    loadStoredJson<Record<string, LiturgicalColor>>(STORAGE_OVERRIDES_KEY, {})
  );
  const [memos, setMemos] = useState<Record<string, string>>(() =>
    loadStoredJson<Record<string, string>>(STORAGE_MEMOS_KEY, {})
  );
  const [intentions, setIntentions] = useState<DailyIntention[]>(() =>
    loadStoredJson<DailyIntention[]>(STORAGE_INTENTIONS_KEY, [])
  );
  const [highlights, setHighlights] = useState<Record<string, BibleHighlight>>(() =>
    loadStoredJson<Record<string, BibleHighlight>>(STORAGE_HIGHLIGHTS_KEY, {})
  );
  const [prayerBookmarks, setPrayerBookmarks] = useState<Record<string, boolean>>(() =>
    loadStoredJson<Record<string, boolean>>(STORAGE_PRAYER_BOOKMARKS_KEY, {})
  );
  const [isFeastModalOpen, setIsFeastModalOpen] = useState<boolean>(false);

  const initialRosarySession = useMemo(() => {
    const localToday = getLocalTodayDate();
    return loadRosarySession(getRecommendedMysterySet(localToday), localToday);
  }, []);
  const [rosaryCycleId, setRosaryCycleId] = useState<MysteryCycleId>(
    initialRosarySession.cycleId
  );
  const [rosaryStepIndex, setRosaryStepIndex] = useState<number>(
    initialRosarySession.activeStepIndex
  );
  const [rosaryFinish, setRosaryFinish] = useState<RosaryMaterialFinish>(
    initialRosarySession.finish
  );
  const [rosaryResumed, setRosaryResumed] = useState<boolean>(
    initialRosarySession.isResumedSession
  );
  const [rosaryManualCycle, setRosaryManualCycle] = useState<boolean>(
    initialRosarySession.manualCycle
  );
  const [rosaryAutoPray, setRosaryAutoPray] = useState<boolean>(false);

  // Sync automatically if the user's local calendar date changes (timezone / midnight rollover)
  useEffect(() => {
    const syncLocalDate = () => {
      const fresh = getLocalTodayDate();
      const freshIso = formatIsoDate(fresh);
      setTodayDate((prev) => {
        const prevIso = formatIsoDate(prev);
        if (prevIso === freshIso) return prev;
        setSelectedDate((sel) => (formatIsoDate(sel) === prevIso ? fresh : sel));
        setRosaryCycleId(getRecommendedMysterySet(fresh));
        setRosaryStepIndex(0);
        setRosaryManualCycle(false);
        setRosaryResumed(false);
        return fresh;
      });
    };

    const timer = window.setInterval(syncLocalDate, 60_000);
    window.addEventListener('focus', syncLocalDate);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', syncLocalDate);
    };
  }, []);

  // Sync authenticated priest data from Cloud SQL (with offline guard + retry on transient server restarts)
  useEffect(() => {
    let active = true;
    let activeController: AbortController | null = null;
    let currentUser: User | null = null;

    const hydrateSacristyState = async (targetUser: User) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setAuthNotice('Offline mode — showing saved local session data.');
        return;
      }

      activeController?.abort();
      const controller = new AbortController();
      activeController = controller;

      const maxAttempts = 2;
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        if (!active || controller.signal.aborted) return;
        try {
          const token = await targetUser.getIdToken();
          const res = await fetch('/api/sacristy', {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          });
          if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
          }
          const data = (await res.json()) as {
            inventory?: Record<LiturgicalColor, boolean>;
            overrides?: Record<string, LiturgicalColor>;
            memos?: Record<string, string>;
            intentions?: DailyIntention[];
            highlights?: Record<string, BibleHighlight>;
          };
          if (!active || controller.signal.aborted) return;
          if (data.inventory) {
            setInventory({ ...DEFAULT_INVENTORY, ...data.inventory });
          }
          if (data.overrides) {
            setOverrides(data.overrides);
          }
          if (data.memos) {
            setMemos(data.memos);
          }
          if (data.intentions) {
            setIntentions(data.intentions);
          }
          if (data.highlights) {
            setHighlights(data.highlights);
          }
          setAuthNotice(null);
          return;
        } catch (err) {
          if (controller.signal.aborted || !active) return;
          if (attempt < maxAttempts) {
            await new Promise((resolve) => window.setTimeout(resolve, 1200));
            continue;
          }
          console.warn('Unable to sync sacristy state from server; using local data:', err);
          setAuthNotice('Unable to load saved parish records. Showing local session data.');
        }
      }
    };

    const handleOnline = () => {
      if (currentUser && active) {
        void hydrateSacristyState(currentUser);
      }
    };
    window.addEventListener('online', handleOnline);

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      currentUser = nextUser;
      setUser(nextUser);
      setAuthNotice(null);
      if (!nextUser) {
        activeController?.abort();
        return;
      }
      void hydrateSacristyState(nextUser);
    });

    return () => {
      active = false;
      activeController?.abort();
      window.removeEventListener('online', handleOnline);
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_INVENTORY_KEY, JSON.stringify(inventory));
    } catch {
      // Ignore storage quota errors
    }
  }, [inventory]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_OVERRIDES_KEY, JSON.stringify(overrides));
    } catch {
      // Ignore storage quota errors
    }
  }, [overrides]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_MEMOS_KEY, JSON.stringify(memos));
    } catch {
      // Ignore storage quota errors
    }
  }, [memos]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_INTENTIONS_KEY, JSON.stringify(intentions));
    } catch {
      // Ignore storage quota errors
    }
  }, [intentions]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_HIGHLIGHTS_KEY, JSON.stringify(highlights));
    } catch {
      // Ignore storage quota errors
    }
  }, [highlights]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_PRAYER_BOOKMARKS_KEY,
        JSON.stringify(prayerBookmarks)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [prayerBookmarks]);

  useEffect(() => {
    saveRosarySession(
      {
        cycleId: rosaryCycleId,
        activeStepIndex: rosaryStepIndex,
        finish: rosaryFinish,
        manualCycle: rosaryManualCycle,
      },
      todayDate
    );
  }, [rosaryCycleId, rosaryStepIndex, rosaryFinish, rosaryManualCycle, todayDate]);

  const authorizedRequest = async (
    method: 'PUT' | 'DELETE',
    url: string,
    payload?: unknown
  ) => {
    if (!user) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setAuthNotice('Offline mode — your changes are saved locally on this device.');
      return;
    }

    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const token = await user.getIdToken();
        const res = await fetch(url, {
          method,
          headers: {
            ...(payload !== undefined ? { 'Content-Type': 'application/json' } : {}),
            Authorization: `Bearer ${token}`,
          },
          ...(payload !== undefined ? { body: JSON.stringify(payload) } : {}),
        });
        if (!res.ok) {
          setAuthNotice('Could not save your last change to your parish account.');
        } else {
          setAuthNotice(null);
        }
        return;
      } catch (err) {
        if (attempt < 2) {
          await new Promise((resolve) => window.setTimeout(resolve, 800));
          continue;
        }
        console.warn('Unable to sync sacristy change to server; kept locally:', err);
        setAuthNotice('Could not reach your parish account right now. Saved locally.');
      }
    }
  };

  const handleSignIn = async () => {
    if (authBusy) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setAuthNotice('You appear offline. Reconnect to sign in to your parish account.');
      return;
    }
    setAuthBusy(true);
    setAuthNotice(null);
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (err: unknown) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code?: unknown }).code ?? '')
          : '';

      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthNotice('Sign-in was canceled.');
      } else if (code === 'auth/popup-blocked') {
        setAuthNotice(
          'Pop-up sign-in was blocked by your browser. Please allow pop-ups for this site and try again.'
        );
      } else if (code === 'auth/internal-error' || code === 'auth/network-request-failed') {
        console.warn('Google sign-in unavailable:', code);
        setAuthNotice(
          'Google sign-in could not connect. Check your connection or allow scripts/pop-ups for Google Sign-In, then try again.'
        );
      } else if (code === 'auth/unauthorized-domain') {
        console.warn('Google sign-in unauthorized domain:', window.location.hostname);
        setAuthNotice(
          'This domain is not yet authorized in Firebase Authentication settings.'
        );
      } else {
        console.warn('Google sign-in could not complete:', err);
        setAuthNotice('Sign-in was unavailable. Your local data remains saved on this device.');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOut(auth);
    } finally {
      setAuthBusy(false);
    }
  };

  const availableColors = useMemo(
    () => VESTMENT_ORDER.filter((color) => inventory[color]),
    [inventory]
  );

  const liturgicalDay = useMemo(() => getLiturgicalDay(selectedDate), [selectedDate]);
  const selectedIso = liturgicalDay.isoDate;
  const desiredColor: LiturgicalColor = overrides[selectedIso] ?? liturgicalDay.prescribedColor;
  const activeColor: LiturgicalColor = resolveAvailableColor(
    desiredColor,
    inventory,
    availableColors
  );
  const vestment = VESTMENTS[activeColor];
  const proseClass = FONT_SCALE_CLASSES[fontSizeStep] ?? FONT_SCALE_CLASSES[1];
  const favoritePrayerCount = useMemo(
    () => CATHOLIC_PRAYERS.filter((p) => prayerBookmarks[p.id]).length,
    [prayerBookmarks]
  );

  const handleSelectDate = (date: Date) => {
    setSelectedDate(date);
    setViewYear(date.getFullYear());
    setViewMonth(date.getMonth());
    if (!rosaryManualCycle && rosaryStepIndex === 0) {
      setRosaryCycleId(getRecommendedMysterySet(date));
    }
  };

  const handleStepDay = (delta: number) => {
    const next = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      selectedDate.getDate() + delta
    );
    handleSelectDate(next);
  };

  const handleSelectVestment = (color: LiturgicalColor) => {
    const nextColor = color === liturgicalDay.prescribedColor ? null : color;
    setOverrides((prev) => {
      if (nextColor === null) {
        const next = { ...prev };
        delete next[selectedIso];
        return next;
      }
      return { ...prev, [selectedIso]: nextColor };
    });
    void authorizedRequest('PUT', '/api/sacristy/override', {
      isoDate: selectedIso,
      color: nextColor,
    });
  };

  const handleResetVestment = () => {
    setOverrides((prev) => {
      const next = { ...prev };
      delete next[selectedIso];
      return next;
    });
    void authorizedRequest('PUT', '/api/sacristy/override', {
      isoDate: selectedIso,
      color: null,
    });
  };

  const handleToggleInventoryColor = (color: LiturgicalColor) => {
    const currentlyOn = inventory[color];
    const activeCount = VESTMENT_ORDER.filter((c) => inventory[c]).length;
    if (currentlyOn && activeCount <= 1) {
      return;
    }
    const nextAvailable = !currentlyOn;
    setInventory((prev) => ({ ...prev, [color]: nextAvailable }));
    void authorizedRequest('PUT', '/api/sacristy/inventory', {
      color,
      available: nextAvailable,
    });
  };

  const handleEnableAllInventory = () => {
    setInventory(DEFAULT_INVENTORY);
    void authorizedRequest('PUT', '/api/sacristy/inventory/enable-all', {});
  };

  const handleChangeMemo = (text: string) => {
    setMemos((prev) => ({ ...prev, [selectedIso]: text }));
    if (memoSaveTimerRef.current) {
      window.clearTimeout(memoSaveTimerRef.current);
    }
    if (user) {
      const targetIso = selectedIso;
      memoSaveTimerRef.current = window.setTimeout(() => {
        void authorizedRequest('PUT', '/api/sacristy/memo', {
          isoDate: targetIso,
          content: text,
        });
      }, 450);
    }
  };

  const handleAddIntention = (intention: DailyIntention) => {
    setIntentions((prev) => [intention, ...prev]);
    void authorizedRequest('PUT', '/api/sacristy/intention', intention);
  };

  const handleToggleIntention = (id: string) => {
    let updated: DailyIntention | undefined;
    setIntentions((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          updated = { ...item, completed: !item.completed };
          return updated;
        }
        return item;
      })
    );
    if (updated) {
      void authorizedRequest('PUT', '/api/sacristy/intention', updated);
    }
  };

  const handleDeleteIntention = (id: string) => {
    setIntentions((prev) => prev.filter((item) => item.id !== id));
    void authorizedRequest(
      'DELETE',
      `/api/sacristy/intention/${encodeURIComponent(id)}`
    );
  };

  const handleSaveHighlight = (highlight: BibleHighlight) => {
    setHighlights((prev) => ({ ...prev, [highlight.verseKey]: highlight }));
    void authorizedRequest('PUT', '/api/sacristy/highlight', highlight);
  };

  const handleRemoveHighlight = (verseKey: string) => {
    setHighlights((prev) => {
      const next = { ...prev };
      delete next[verseKey];
      return next;
    });
    void authorizedRequest(
      'DELETE',
      `/api/sacristy/highlight?verseKey=${encodeURIComponent(verseKey)}`
    );
  };

  const handleTogglePrayerBookmark = (id: string) => {
    setPrayerBookmarks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleResetRosary = () => {
    const recommended = getRecommendedMysterySet(selectedDate);
    clearRosarySession(recommended, rosaryFinish, todayDate);
    setRosaryCycleId(recommended);
    setRosaryStepIndex(0);
    setRosaryManualCycle(false);
    setRosaryResumed(false);
    setRosaryAutoPray(false);
  };

  const handleOpenFeastInMissal = (month: number, day: number) => {
    const targetDate = new Date(selectedDate.getFullYear(), month - 1, day);
    handleSelectDate(targetDate);
    setMissalTab('propers');
    navigateToRoute('/missal');
  };

  // Required Order: Sacristy -> Missal -> Rosary -> Saints -> Prayers -> Bible -> Favorites
  const navLinks: Array<{ href: AppRoute; label: string }> = [
    { href: '/sacristy', label: 'Sacristy' },
    { href: '/missal', label: 'Daily Missal' },
    { href: '/rosary', label: 'Holy Rosary' },
    { href: '/saints', label: 'Saints' },
    { href: '/prayers', label: 'Prayers' },
    { href: '/bible', label: 'Bible' },
    {
      href: '/favorites',
      label: favoritePrayerCount > 0 ? `Favorites (${favoritePrayerCount})` : 'Favorites',
    },
  ];

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    target: AppRoute
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigateToRoute(target);
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#FBF9F5] text-[#1C1917]">
      {/* 3-Zone App Bar Contract (Sacristy -> Daily Missal -> Holy Rosary -> Prayers -> Bible -> Favorites) */}
      <header className="sticky top-0 z-30 bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-[#E3DBCE] pt-[env(safe-area-inset-top)]">
        <div className="max-w-[1360px] mx-auto pl-[max(0.875rem,env(safe-area-inset-left))] pr-[max(0.875rem,env(safe-area-inset-right))] sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-2 sm:gap-4">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="/sacristy"
            onClick={(e) => handleLinkClick(e, '/sacristy')}
            className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0"
          >
            Ordo Missale
          </a>

          {/* Zone 2: Connected Page Navigation Links */}
          <nav
            aria-label="Primary pages"
            className="hidden md:flex items-center gap-3 lg:gap-5 text-xs lg:text-sm font-medium text-[#57534E] min-w-0"
          >
            {navLinks.map((item) => {
              const isActive = route === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item.href)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-[#1C1917] text-[#1C1917] font-semibold'
                      : 'border-transparent hover:text-[#1C1917]'
                  }`}
                >
                  {item.href === '/missal' ? (
                    <>
                      <span className="lg:hidden">Missal</span>
                      <span className="hidden lg:inline">Daily Missal</span>
                    </>
                  ) : item.href === '/rosary' ? (
                    <>
                      <span className="lg:hidden">Rosary</span>
                      <span className="hidden lg:inline">Holy Rosary</span>
                    </>
                  ) : (
                    item.label
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: PWA Install + Mobile Favorites + Today Action */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <a
              href="/favorites"
              onClick={(e) => handleLinkClick(e, '/favorites')}
              aria-label="Saved Favorites"
              className={`md:hidden min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border transition-colors ${
                route === '/favorites'
                  ? 'bg-[#1C1917] text-[#FBF9F5] border-[#1C1917]'
                  : 'bg-[#F4EFE6] text-[#1C1917] border-[#E3DBCE]'
              }`}
            >
              <Heart className="w-4 h-4" />
            </a>
            <PWAInstallButton />
            <button
              type="button"
              onClick={() => {
                const localToday = getLocalTodayDate();
                setTodayDate(localToday);
                setSelectedDate(localToday);
                setViewYear(localToday.getFullYear());
                setViewMonth(localToday.getMonth());
                setRosaryManualCycle(false);
                if (rosaryStepIndex === 0 || route === '/rosary') {
                  setRosaryCycleId(getRecommendedMysterySet(localToday));
                  setRosaryStepIndex(0);
                  setRosaryResumed(false);
                }
              }}
              className="min-h-[40px] px-3 sm:px-3.5 py-1.5 text-xs font-medium text-[#FBF9F5] bg-[#1C1917] rounded-lg hover:bg-[#292524] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1917]"
            >
              Today
            </button>
          </div>
        </div>
      </header>

      <OfflineIndicator />

      {/* Dedicated Single-Focus Page Canvas */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto pl-[max(0.875rem,env(safe-area-inset-left))] pr-[max(0.875rem,env(safe-area-inset-right))] sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-[calc(5.25rem+env(safe-area-inset-bottom))] md:py-8">
        {/* PAGE 1 (FIRST / DEFAULT): SACRISTY & LITURGICAL CALENDAR */}
        {route === '/sacristy' && (
          <div className="space-y-5 sm:space-y-6">
            <header className="pb-4 sm:pb-5 border-b border-[#E3DBCE] flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-medium">
                  Sacristy &amp; Liturgical Ordo · {vestment.name}
                </p>
                <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#1C1917]">
                  Sacristy Preparation
                </h1>
              </div>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 min-w-0">
                <a
                  href="/rosary"
                  onClick={(e) => handleLinkClick(e, '/rosary')}
                  className="min-h-[44px] sm:min-h-[40px] inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border border-[#E3DBCE] bg-[#F4EFE6] text-[#1C1917] text-xs font-medium hover:bg-white transition-colors whitespace-nowrap shrink-0"
                >
                  <Compass className="w-3.5 h-3.5 text-[#991B1B] shrink-0" />
                  <span>Pray Holy Rosary</span>
                </a>
                <a
                  href="/missal"
                  onClick={(e) => handleLinkClick(e, '/missal')}
                  className="min-h-[44px] sm:min-h-[40px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#1C1917] text-[#FBF9F5] text-xs font-medium hover:bg-[#292524] transition-colors max-w-full min-w-0"
                >
                  <BookMarked className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Open {liturgicalDay.title} in Missal →</span>
                </a>
              </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              {/* Left Column: Calendar, Vestment Changer, Inventory & Parish Account */}
              <div className="lg:col-span-5 space-y-6">
                <LiturgicalCalendar
                  selectedDate={selectedDate}
                  todayIso={todayIso}
                  viewYear={viewYear}
                  viewMonth={viewMonth}
                  overrides={overrides}
                  onSelectDate={handleSelectDate}
                  onChangeMonth={(y, m) => {
                    setViewYear(y);
                    setViewMonth(m);
                  }}
                  onOpenFeastModal={() => setIsFeastModalOpen(true)}
                />

                <VestmentStudio
                  activeColor={activeColor}
                  prescribedColor={liturgicalDay.prescribedColor}
                  availableColors={availableColors}
                  celebrationTitle={liturgicalDay.title}
                  onSelectColor={handleSelectVestment}
                  onResetToPrescribed={handleResetVestment}
                />

                <SacristyInventory
                  inventory={inventory}
                  prescribedColor={liturgicalDay.prescribedColor}
                  onToggleColor={handleToggleInventoryColor}
                  onEnableAll={handleEnableAllInventory}
                />

                <section
                  aria-label="Parish Sacristy Account"
                  className="bg-[#F4EFE6] border border-[#E3DBCE] rounded-xl p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-medium">
                        Parish Account
                      </p>
                      <p className="text-xs font-medium text-[#1C1917] truncate mt-0.5">
                        {user
                          ? user.email || user.displayName || 'Signed in'
                          : 'Sign in to sync vestments, intentions & highlights'}
                      </p>
                    </div>
                    {user ? (
                      <button
                        type="button"
                        disabled={authBusy}
                        onClick={handleSignOut}
                        className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] text-[#1C1917] hover:bg-white transition-colors whitespace-nowrap shrink-0"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign out</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={authBusy}
                        onClick={handleSignIn}
                        className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-[#1C1917] text-[#FBF9F5] hover:bg-[#292524] transition-colors whitespace-nowrap shrink-0"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        <span>Sign in</span>
                      </button>
                    )}
                  </div>
                  {authNotice && (
                    <p className="mt-2 text-xs text-[#991B1B]">{authNotice}</p>
                  )}
                </section>
              </div>

              {/* Right Column: Liturgical Season Dashboard */}
              <div className="lg:col-span-7 bg-[#FBF9F5] border border-[#E3DBCE] rounded-2xl p-4 sm:p-8">
                <LiturgicalSeasonDashboard
                  selectedDate={selectedDate}
                  overrides={overrides}
                  inventory={inventory}
                  onSelectDate={(date) => {
                    handleSelectDate(date);
                    setMissalTab('propers');
                    navigateToRoute('/missal');
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* PAGE 2: DAILY MISSAL */}
        {route === '/missal' && (
          <div className="max-w-[960px] mx-auto space-y-4">
            <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-between gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => handleStepDay(-1)}
                className="min-h-[44px] sm:min-h-[40px] inline-flex items-center justify-center sm:justify-start gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E3DBCE] bg-[#F4EFE6] text-[#1C1917] hover:bg-white transition-colors whitespace-nowrap shrink-0 order-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous Day</span>
              </button>

              <div className="col-span-2 sm:col-span-1 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs font-medium text-[#57534E] tabular-nums order-3 sm:order-2 text-center">
                <span>
                  {liturgicalDay.weekLabel} · {liturgicalDay.cycleLabel}
                </span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setIsFeastModalOpen(true)}
                  className="text-[#991B1B] font-semibold hover:underline min-h-[32px] sm:min-h-0"
                >
                  Saint &amp; Feast Note
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleStepDay(1)}
                className="min-h-[44px] sm:min-h-[40px] inline-flex items-center justify-center sm:justify-end gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E3DBCE] bg-[#F4EFE6] text-[#1C1917] hover:bg-white transition-colors whitespace-nowrap shrink-0 order-2 sm:order-3"
              >
                <span>Next Day</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <MissalReader
              day={liturgicalDay}
              activeColor={activeColor}
              activeTab={missalTab}
              fontSizeStep={fontSizeStep}
              showRubrics={showRubrics}
              sacristyMemo={memos[selectedIso] ?? ''}
              intentions={intentions}
              highlights={highlights}
              activeBrush={activeBrush}
              onChangeTab={setMissalTab}
              onChangeFontSize={(delta) =>
                setFontSizeStep((prev) => Math.max(0, Math.min(3, prev + delta)))
              }
              onToggleRubrics={() => setShowRubrics((prev) => !prev)}
              onChangeMemo={handleChangeMemo}
              onAddIntention={handleAddIntention}
              onToggleIntention={handleToggleIntention}
              onDeleteIntention={handleDeleteIntention}
              onChangeBrush={setActiveBrush}
              onSaveHighlight={handleSaveHighlight}
              onRemoveHighlight={handleRemoveHighlight}
              onOpenSacristy={() => navigateToRoute('/sacristy')}
            />
          </div>
        )}

        {/* PAGE 3: HOLY ROSARY (MATURE CENTRALIZED DASHBOARD) */}
        {route === '/rosary' && (
          <RosaryStudio
            selectedDate={selectedDate}
            proseClass={proseClass}
            cycleId={rosaryCycleId}
            activeStepIndex={rosaryStepIndex}
            finish={rosaryFinish}
            autoPray={rosaryAutoPray}
            isResumedSession={rosaryResumed}
            onSetAutoPray={setRosaryAutoPray}
            onChangeCycle={(cycle) => {
              const recommended = getRecommendedMysterySet(selectedDate);
              setRosaryCycleId(cycle);
              setRosaryManualCycle(cycle !== recommended);
              setRosaryResumed(false);
            }}
            onChangeStep={(step) => {
              setRosaryStepIndex(step);
              setRosaryResumed(step > 0);
            }}
            onChangeFinish={setRosaryFinish}
            onResetRosary={handleResetRosary}
          />
        )}

        {/* PAGE 4: COMMUNION OF THE SAINTS (COMPLETE 12-MONTH DIRECTORY) */}
        {route === '/saints' && (
          <div className="max-w-[1200px] mx-auto bg-[#FBF9F5] border border-[#E3DBCE] rounded-2xl p-4 sm:p-8 lg:p-10">
            <SaintsDirectory
              selectedDate={selectedDate}
              onOpenFeastInMissal={handleOpenFeastInMissal}
            />
          </div>
        )}

        {/* PAGE 5: CATHOLIC PRAYERS & NOVENAS */}
        {route === '/prayers' && (
          <div className="max-w-[1160px] mx-auto bg-[#FBF9F5] border border-[#E3DBCE] rounded-2xl p-3.5 sm:p-7 lg:p-10 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2">
              <span className="text-xs text-[#57534E]">
                Bookmark any prayer to keep it in your personal Favorites treasury.
              </span>
              <a
                href="/favorites"
                onClick={(e) => handleLinkClick(e, '/favorites')}
                className="min-h-[44px] sm:min-h-[40px] w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E3DBCE] bg-[#F4EFE6] text-xs font-medium text-[#1C1917] hover:bg-white transition-colors whitespace-nowrap"
              >
                <Heart className="w-3.5 h-3.5 text-[#991B1B]" />
                <span>Saved Favorites ({favoritePrayerCount})</span>
              </a>
            </div>

            <CatholicPrayers
              proseClass={proseClass}
              bookmarks={prayerBookmarks}
              onToggleBookmark={handleTogglePrayerBookmark}
            />
          </div>
        )}

        {/* PAGE 5: SACRED SCRIPTURE (BIBLE) */}
        {route === '/bible' && (
          <div className="max-w-[1040px] mx-auto bg-[#FBF9F5] border border-[#E3DBCE] rounded-2xl p-4 sm:p-8 lg:p-10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2">
              <span className="text-xs text-[#57534E]">
                Highlight and bookmark verses directly while reading Sacred Scripture.
              </span>
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <a
                  href="/favorites"
                  onClick={(e) => handleLinkClick(e, '/favorites')}
                  className="min-h-[44px] sm:min-h-[40px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E3DBCE] bg-[#F4EFE6] text-xs font-medium text-[#1C1917] hover:bg-white transition-colors whitespace-nowrap"
                >
                  <Heart className="w-3.5 h-3.5 text-[#991B1B]" />
                  <span>Saved Favorites</span>
                </a>
                <a
                  href="/missal"
                  onClick={(e) => handleLinkClick(e, '/missal')}
                  className="min-h-[44px] sm:min-h-[40px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1C1917] text-[#FBF9F5] text-xs font-medium hover:bg-[#292524] transition-colors whitespace-nowrap"
                >
                  <span>Today’s Lectionary →</span>
                </a>
              </div>
            </div>

            <BibleReader
              proseClass={proseClass}
              highlights={highlights}
              activeBrush={activeBrush}
              onChangeBrush={setActiveBrush}
              onSaveHighlight={handleSaveHighlight}
              onRemoveHighlight={handleRemoveHighlight}
            />
          </div>
        )}

        {/* PAGE 6: FAVORITES */}
        {route === '/favorites' && (
          <div className="max-w-[1040px] mx-auto">
            <FavoritesView
              proseClass={proseClass}
              prayerBookmarks={prayerBookmarks}
              highlights={highlights}
              onTogglePrayerBookmark={handleTogglePrayerBookmark}
              onNavigatePrayers={() => navigateToRoute('/prayers')}
              onNavigateBible={() => navigateToRoute('/bible')}
            />
          </div>
        )}
      </main>

      <FeastSaintModal
        isOpen={isFeastModalOpen}
        day={liturgicalDay}
        activeColor={activeColor}
        onClose={() => setIsFeastModalOpen(false)}
        onBrowseAllSaints={() => navigateToRoute('/saints')}
      />

      {/* Mobile PWA Bottom Tab Navigation (Sacristy -> Missal -> Rosary -> Saints -> Prayers -> Bible) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-md border-t border-[#E3DBCE] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-6 h-15 items-center">
          {(
            [
              { href: '/sacristy' as AppRoute, label: 'Sacristy', Icon: CalendarDays },
              { href: '/missal' as AppRoute, label: 'Missal', Icon: BookMarked },
              { href: '/rosary' as AppRoute, label: 'Rosary', Icon: Compass },
              { href: '/saints' as AppRoute, label: 'Saints', Icon: Sparkles },
              { href: '/prayers' as AppRoute, label: 'Prayers', Icon: ScrollText },
              { href: '/bible' as AppRoute, label: 'Bible', Icon: BookOpen },
            ]
          ).map(({ href, label, Icon }) => {
            const isActive = route === href;
            return (
              <a
                key={href}
                href={href}
                onClick={(e) => handleLinkClick(e, href)}
                aria-current={isActive ? 'page' : undefined}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                  isActive ? 'text-[#991B1B] font-semibold' : 'text-[#57534E]'
                }`}
              >
                <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.2 : 1.75} />
                <span>{label}</span>
              </a>
            );
          })}
        </div>
      </nav>

      <footer className="hidden md:block border-t border-[#E3DBCE] py-6 px-4 sm:px-6 lg:px-8 text-xs text-[#57534E]">
        <div className="max-w-[1360px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <span>Ordo Missale · Sacristy, Roman Rite Missal, Holy Rosary &amp; Sacred Scripture</span>
          <span>Prescribed liturgical colors follow the General Instruction of the Roman Missal.</span>
        </div>
      </footer>
      <Analytics />
    </div>
  );
}
