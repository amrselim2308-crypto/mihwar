/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import type { AcademyTab } from './components/AcademyHub';
import { ColophonFooter } from './components/ColophonFooter';
import { Frontispiece } from './components/Frontispiece';
import { Header } from './components/Header';
import { PlatformLauncherBar, type PlatformMode } from './components/PlatformLauncherBar';
import {
  FontSizeOption,
  ReaderWorkspace,
  WorkspaceTab,
} from './components/ReaderWorkspace';
import { TableOfContents } from './components/TableOfContents';
import { BookUnit } from './data/bookData';
import { BOOK_VOLUMES, BookId } from './data/booksRegistry';
import type { MarketDivision } from './data/marketplaceData';
import type { CountryId } from './data/thanawiyaData';

const AcademyHub = lazy(() => import('./components/AcademyHub').then((m) => ({ default: m.AcademyHub })));
const EngineeringLibraryHub = lazy(() =>
  import('./components/EngineeringLibraryHub').then((m) => ({ default: m.EngineeringLibraryHub })),
);
const MarketplaceHub = lazy(() => import('./components/MarketplaceHub').then((m) => ({ default: m.MarketplaceHub })));
const ThanawiyaHub = lazy(() => import('./components/ThanawiyaHub').then((m) => ({ default: m.ThanawiyaHub })));

function HubFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF7F0] text-[#12363E] dark:bg-[#081418] dark:text-[#E5F2F3]" dir="rtl">
      جارٍ التحميل…
    </div>
  );
}

const STORAGE_KEYS = {
  theme: 'tolomba_theme',
  fontSize: 'tolomba_font_size',
  bookmarks: 'tolomba_bookmarks',
  notes: 'tolomba_notes',
  activeBookId: 'mihwar_active_book_id',
  activeUnitByBook: 'mihwar_active_unit_by_book',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

function tabForUnit(unit: BookUnit): WorkspaceTab {
  if (unit.category === 'chapter') return 'chapters';
  if (unit.category === 'appendix') return 'appendices';
  return 'reflections';
}

export type BookshelfMode = PlatformMode;

export interface AppProps {
  initialMode?: BookshelfMode;
  initialBookId?: BookId;
  initialAcademyTab?: AcademyTab;
  initialCourseId?: number;
  initialCountry?: CountryId;
  initialMarketDivision?: MarketDivision;
}

const VALID_BOOK_IDS: readonly BookId[] = [
  'book1',
  'book2',
  'book3',
  'book4',
  'book5',
  'book6',
  'book7',
];

function parseQueryParams(): {
  mode?: BookshelfMode;
  book?: BookId;
  tab?: AcademyTab;
  course?: number;
  country?: CountryId;
  division?: MarketDivision;
} {
  try {
    const params = new URLSearchParams(window.location.search);
    const rawMode = params.get('mode');
    const mode: BookshelfMode | undefined =
      rawMode === 'engineering' ||
      rawMode === 'academy' ||
      rawMode === 'thanawiya' ||
      rawMode === 'marketplace'
        ? rawMode
        : rawMode === 'literary' || rawMode === 'books'
          ? 'literary'
          : undefined;

    const rawBook = params.get('book') as BookId | null;
    const book =
      rawBook && VALID_BOOK_IDS.includes(rawBook) ? rawBook : undefined;

    const rawTab = params.get('tab');
    const tab: AcademyTab | undefined =
      rawTab === 'courses' ||
      rawTab === 'b2b' ||
      rawTab === 'careers' ||
      rawTab === 'methodology'
        ? rawTab
        : undefined;

    const rawCourse = Number(params.get('course'));
    const course =
      Number.isInteger(rawCourse) && rawCourse >= 1 && rawCourse <= 60
        ? rawCourse
        : undefined;

    const rawCountry = params.get('country');
    const country: CountryId | undefined =
      rawCountry === 'egypt' || rawCountry === 'ksa' || rawCountry === 'uae'
        ? rawCountry
        : undefined;

    const rawDivision = params.get('division');
    const division: MarketDivision | undefined =
      rawDivision === 'agritech' ||
      rawDivision === 'students' ||
      rawDivision === 'bundles' ||
      rawDivision === 'all'
        ? rawDivision
        : undefined;

    return { mode, book, tab, course, country, division };
  } catch {
    return {};
  }
}

export default function App({
  initialMode,
  initialBookId,
  initialAcademyTab,
  initialCourseId,
  initialCountry,
  initialMarketDivision,
}: AppProps = {}) {
  const queryInit = parseQueryParams();

  const [thanawiyaCountry, setThanawiyaCountry] = useState<CountryId>(
    initialCountry ?? queryInit.country ?? 'egypt'
  );

  const [marketDivision, setMarketDivision] = useState<MarketDivision>(
    initialMarketDivision ?? queryInit.division ?? 'all'
  );

  const [bookshelfMode, setBookshelfMode] = useState<BookshelfMode>(() => {
    if (initialMode) return initialMode;
    if (queryInit.mode) return queryInit.mode;
    try {
      const saved = window.localStorage.getItem('mihwar_bookshelf_mode');
      if (
        saved === 'engineering' ||
        saved === 'academy' ||
        saved === 'thanawiya' ||
        saved === 'marketplace'
      ) {
        return saved;
      }
      return 'literary';
    } catch {
      return 'literary';
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem('mihwar_bookshelf_mode', bookshelfMode);
    } catch {
      // Ignore storage errors
    }
  }, [bookshelfMode]);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEYS.theme) === 'dark';
    } catch {
      return false;
    }
  });

  const [fontSize, setFontSize] = useState<FontSizeOption>(() => {
    const saved = readStorage<FontSizeOption>(STORAGE_KEYS.fontSize, 'md');
    return saved === 'sm' || saved === 'md' || saved === 'lg' ? saved : 'md';
  });

  const [activeBookId, setActiveBookId] = useState<BookId>(() => {
    if (initialBookId) return initialBookId;
    if (queryInit.book) return queryInit.book;
    const saved = readStorage<BookId>(STORAGE_KEYS.activeBookId, 'book5');
    return VALID_BOOK_IDS.includes(saved) ? saved : 'book5';
  });

  const activeVolume = BOOK_VOLUMES[activeBookId];

  const [activeUnitByBook, setActiveUnitByBook] = useState<
    Record<BookId, string>
  >(() =>
    readStorage<Record<BookId, string>>(STORAGE_KEYS.activeUnitByBook, {
      book1: BOOK_VOLUMES.book1.chapters[0].id,
      book2: BOOK_VOLUMES.book2.chapters[0].id,
      book3: BOOK_VOLUMES.book3.chapters[0].id,
      book4: BOOK_VOLUMES.book4.chapters[0].id,
      book5: BOOK_VOLUMES.book5.chapters[0].id,
      book6: BOOK_VOLUMES.book6.chapters[0].id,
      book7: BOOK_VOLUMES.book7.chapters[0].id,
    })
  );

  const activeUnitId = activeVolume.chapters.some(
    (unit) => unit.id === activeUnitByBook[activeBookId]
  )
    ? activeUnitByBook[activeBookId]
    : activeVolume.chapters[0].id;

  const [activeTab, setActiveTab] = useState<WorkspaceTab>(() => {
    const unit =
      activeVolume.allUnits.find((u) => u.id === activeUnitId) ??
      activeVolume.chapters[0];
    return tabForUnit(unit);
  });

  const [bookmarks, setBookmarks] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.bookmarks, [])
  );

  const [notes, setNotes] = useState<Record<string, string>>(() =>
    readStorage<Record<string, string>>(STORAGE_KEYS.notes, {})
  );

  const [scrollProgress, setScrollProgress] = useState<number>(0);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.fontSize, fontSize);
  }, [fontSize]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.activeBookId, activeBookId);
  }, [activeBookId]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.activeUnitByBook, activeUnitByBook);
  }, [activeUnitByBook]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.bookmarks, bookmarks);
  }, [bookmarks]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.notes, notes);
  }, [notes]);

  useEffect(() => {
    const updateProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollProgress(0);
      } else {
        setScrollProgress(Math.min(1, Math.max(0, scrollTop / docHeight)));
      }
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, [activeBookId, activeTab]);

  const setActiveUnitId = useCallback(
    (unitId: string) => {
      setActiveUnitByBook((prev) => ({ ...prev, [activeBookId]: unitId }));
    },
    [activeBookId]
  );

  const scrollToElement = useCallback((id: string) => {
    requestAnimationFrame(() => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }, []);

  const handleSelectBook = useCallback((bookId: BookId) => {
    setActiveBookId(bookId);
    const nextVolume = BOOK_VOLUMES[bookId];
    setActiveTab((prevTab) => (prevTab === 'full' ? 'full' : 'chapters'));
    setActiveUnitByBook((prev) => ({
      ...prev,
      [bookId]: nextVolume.allUnits.some((u) => u.id === prev[bookId])
        ? prev[bookId]
        : nextVolume.chapters[0].id,
    }));
  }, []);

  const handleSelectUnit = useCallback(
    (unit: BookUnit) => {
      if (
        unit.category !== 'chapter' ||
        unit.id !== activeVolume.chapters[0].id
      ) {
        return;
      }
      if (activeTab !== 'full') {
        setActiveTab(tabForUnit(unit));
      }
      setActiveUnitId(unit.id);
      scrollToElement('reader');
    },
    [activeTab, activeVolume, scrollToElement, setActiveUnitId]
  );

  const handleChangeTab = useCallback(
    (tab: WorkspaceTab) => {
      setActiveTab(tab);
      if (tab === 'chapters') {
        if (!activeVolume.chapters.some((c) => c.id === activeUnitId)) {
          setActiveUnitId(activeVolume.chapters[0].id);
        }
      } else if (tab === 'appendices') {
        setActiveTab('chapters');
        setActiveUnitId(activeVolume.chapters[0].id);
      } else if (tab === 'reflections') {
        setActiveTab('chapters');
        setActiveUnitId(activeVolume.chapters[0].id);
      }
    },
    [activeUnitId, activeVolume, setActiveUnitId]
  );

  const handleStartFromChapterOne = useCallback(() => {
    setActiveTab('chapters');
    setActiveUnitId(activeVolume.chapters[0].id);
    scrollToElement('reader');
  }, [activeVolume.chapters, scrollToElement, setActiveUnitId]);

  const handleContinueReading = useCallback(() => {
    const unit =
      activeVolume.allUnits.find((u) => u.id === activeUnitId) ??
      activeVolume.chapters[0];
    if (activeTab !== 'full') {
      setActiveTab(tabForUnit(unit));
    }
    scrollToElement('reader');
  }, [activeTab, activeUnitId, activeVolume, scrollToElement]);

  const handleToggleBookmark = useCallback((unitId: string) => {
    setBookmarks((prev) =>
      prev.includes(unitId)
        ? prev.filter((id) => id !== unitId)
        : [...prev, unitId]
    );
  }, []);

  const handleSaveNote = useCallback((unitId: string, text: string) => {
    setNotes((prev) => ({ ...prev, [unitId]: text }));
  }, []);

  const hasStartedReading = activeUnitId !== activeVolume.chapters[0].id;

  if (bookshelfMode === 'marketplace') {
    return (
      <div className="mihwar-ecosystem">
        <Suspense fallback={<HubFallback />}>
          <MarketplaceHub
            onSwitchMode={setBookshelfMode}
            isDark={isDark}
            onToggleTheme={() => setIsDark((prev) => !prev)}
            initialDivision={marketDivision}
            onJumpToThanawiyaCountry={(country) => {
              setThanawiyaCountry(country);
              setBookshelfMode('thanawiya');
            }}
          />
        </Suspense>
      </div>
    );
  }

  if (bookshelfMode === 'thanawiya') {
    return (
      <div className="mihwar-ecosystem">
        <Suspense fallback={<HubFallback />}>
          <ThanawiyaHub
            onSwitchMode={setBookshelfMode}
            isDark={isDark}
            onToggleTheme={() => setIsDark((prev) => !prev)}
            initialCountry={thanawiyaCountry}
          />
        </Suspense>
      </div>
    );
  }

  if (bookshelfMode === 'engineering') {
    return (
      <div className="mihwar-ecosystem">
        <Suspense fallback={<HubFallback />}>
          <EngineeringLibraryHub
            onSwitchToLiterary={() => setBookshelfMode('literary')}
            onSwitchMode={setBookshelfMode}
          />
        </Suspense>
      </div>
    );
  }

  if (bookshelfMode === 'academy') {
    return (
      <div className="mihwar-ecosystem">
        <Suspense fallback={<HubFallback />}>
          <AcademyHub
            onSwitchMode={setBookshelfMode}
            isDark={isDark}
            onToggleTheme={() => setIsDark((prev) => !prev)}
            initialTab={initialAcademyTab ?? queryInit.tab ?? 'courses'}
            initialCourseId={initialCourseId ?? queryInit.course ?? 1}
          />
        </Suspense>
      </div>
    );
  }

  return (
    <div className="mihwar-ecosystem min-h-screen flex flex-col transition-colors duration-200">
      <Header
        bookTitle={activeVolume.title}
        prefaceAnchorId={activeVolume.preface.id}
        scrollProgress={scrollProgress}
        hasStartedReading={hasStartedReading}
        onStartReading={handleContinueReading}
        onGoHome={() => {
          setBookshelfMode('literary');
          scrollToElement('top');
        }}
      />

      <PlatformLauncherBar
        currentMode="literary"
        onSwitchMode={setBookshelfMode}
        onJumpToThanawiyaCountry={(country) => {
          setThanawiyaCountry(country);
          setBookshelfMode('thanawiya');
        }}
        onJumpToMarketDivision={(div) => {
          setMarketDivision(div);
          setBookshelfMode('marketplace');
        }}
      />

      <main className="flex-1">
        <Frontispiece
          volume={activeVolume}
          activeBookId={activeBookId}
          onSelectBook={handleSelectBook}
          onStartFromChapterOne={handleStartFromChapterOne}
          onScrollToToc={() => scrollToElement('toc')}
          onOpenMode={setBookshelfMode}
        />

        <TableOfContents
          volume={activeVolume}
          activeUnitId={activeUnitId}
          bookmarks={bookmarks}
          onSelectUnit={handleSelectUnit}
        />

        <ReaderWorkspace
          volume={activeVolume}
          activeTab={activeTab}
          onChangeTab={handleChangeTab}
          activeUnitId={activeUnitId}
          onSelectUnitId={setActiveUnitId}
          bookmarks={bookmarks}
          onToggleBookmark={handleToggleBookmark}
          notes={notes}
          onSaveNote={handleSaveNote}
          fontSize={fontSize}
          onChangeFontSize={setFontSize}
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
        />
      </main>

      <ColophonFooter volume={activeVolume} />
    </div>
  );
}
