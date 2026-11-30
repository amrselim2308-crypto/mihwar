import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Moon,
  NotebookPen,
  ScrollText,
  Search,
  Sun,
  X,
} from 'lucide-react';
import {
  BookSection,
  BookUnit,
  REFRAIN_CLOSING,
  REFRAIN_TIME,
  normalizeArabic,
} from '../data/bookData';
import { BookVolume } from '../data/booksRegistry';
import { OrnamentalDivider } from './BookOrnaments';
import { BookPageFrame } from './BookPageFrame';

export type WorkspaceTab = 'chapters' | 'appendices' | 'reflections' | 'full';
export type FontSizeOption = 'sm' | 'md' | 'lg';
export type ReadingLayoutMode = 'pages' | 'scroll';

interface ReaderWorkspaceProps {
  volume: BookVolume;
  activeTab: WorkspaceTab;
  onChangeTab: (tab: WorkspaceTab) => void;
  activeUnitId: string;
  onSelectUnitId: (unitId: string) => void;
  bookmarks: string[];
  onToggleBookmark: (unitId: string) => void;
  notes: Record<string, string>;
  onSaveNote: (unitId: string, note: string) => void;
  fontSize: FontSizeOption;
  onChangeFontSize: (size: FontSizeOption) => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

interface SearchMatch {
  unit: BookUnit;
  section: BookSection;
  sectionIndex: number;
  snippet: string;
}

interface FlattenedPage {
  unit: BookUnit;
  section: BookSection;
  sectionIndex: number;
  globalPageIndex: number;
}

const FONT_SIZE_CLASSES: Record<FontSizeOption, string> = {
  sm: 'text-base sm:text-[1.0625rem] leading-[1.9]',
  md: 'text-lg sm:text-[1.1875rem] leading-[2.0]',
  lg: 'text-xl sm:text-[1.3125rem] leading-[2.1]',
};

export const ReaderWorkspace: React.FC<ReaderWorkspaceProps> = ({
  volume,
  activeTab,
  onChangeTab,
  activeUnitId,
  onSelectUnitId,
  bookmarks,
  onToggleBookmark,
  notes,
  onSaveNote,
  fontSize,
  onChangeFontSize,
  isDark,
  onToggleTheme,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileIndexOpen, setIsMobileIndexOpen] = useState(false);
  const [isNoteOpen, setIsNoteOpen] = useState(false);
  const [layoutMode, setLayoutMode] = useState<ReadingLayoutMode>('pages');
  const [activeSectionIndex, setActiveSectionIndex] = useState<number>(0);

  const allPages = useMemo<FlattenedPage[]>(() => {
    const pages: FlattenedPage[] = [];
    for (const unit of volume.allUnits) {
      unit.sections.forEach((section, idx) => {
        pages.push({
          unit,
          section,
          sectionIndex: idx,
          globalPageIndex: pages.length + 1,
        });
      });
    }
    return pages;
  }, [volume]);

  const visibleUnits = useMemo(() => {
    if (activeTab === 'chapters') return volume.chapters;
    if (activeTab === 'appendices') return volume.appendices;
    if (activeTab === 'reflections') return volume.reflections;
    return volume.allUnits;
  }, [activeTab, volume]);

  const activeUnit = useMemo(() => {
    return (
      volume.allUnits.find((u) => u.id === activeUnitId) ??
      visibleUnits[0] ??
      volume.chapters[0]
    );
  }, [activeUnitId, visibleUnits, volume]);

  useEffect(() => {
    if (activeSectionIndex >= activeUnit.sections.length) {
      setActiveSectionIndex(0);
    }
  }, [activeUnit, activeSectionIndex]);

  useEffect(() => {
    setSearchQuery('');
    setActiveSectionIndex(0);
  }, [volume.id]);

  const activeUnitIndex = useMemo(
    () => volume.allUnits.findIndex((u) => u.id === activeUnit.id),
    [activeUnit.id, volume.allUnits]
  );

  const prevUnit =
    activeUnitIndex > 0 ? volume.allUnits[activeUnitIndex - 1] : null;
  const nextUnit =
    activeUnitIndex >= 0 && activeUnitIndex < volume.allUnits.length - 1
      ? volume.allUnits[activeUnitIndex + 1]
      : null;

  const currentGlobalPageIndex = useMemo(() => {
    const found = allPages.findIndex(
      (p) =>
        p.unit.id === activeUnit.id && p.sectionIndex === activeSectionIndex
    );
    return found >= 0 ? found : 0;
  }, [allPages, activeUnit.id, activeSectionIndex]);

  const currentPageEntry = allPages[currentGlobalPageIndex] ?? allPages[0];
  const prevPageEntry =
    currentGlobalPageIndex > 0 ? allPages[currentGlobalPageIndex - 1] : null;
  const nextPageEntry =
    currentGlobalPageIndex < allPages.length - 1
      ? allPages[currentGlobalPageIndex + 1]
      : null;

  const searchMatches = useMemo<SearchMatch[]>(() => {
    const normalized = normalizeArabic(searchQuery);
    if (normalized.length < 2) return [];

    const results: SearchMatch[] = [];
    for (const unit of volume.allUnits) {
      unit.sections.forEach((section, sectionIndex) => {
        const haystackParts = [
          unit.title,
          unit.subtitle ?? '',
          section.title,
          ...section.narrativeParagraphs,
          section.callout.kind,
          section.callout.text,
          ...(section.usesChapterCadence ? [REFRAIN_TIME, REFRAIN_CLOSING] : []),
        ];
        const joinedNormalized = normalizeArabic(haystackParts.join(' '));
        if (joinedNormalized.includes(normalized)) {
          const matchingPara =
            section.narrativeParagraphs.find((p) =>
              normalizeArabic(p).includes(normalized)
            ) ?? section.narrativeParagraphs[0];
          results.push({
            unit,
            section,
            sectionIndex,
            snippet:
              matchingPara.length > 140
                ? `${matchingPara.slice(0, 140)}...`
                : matchingPara,
          });
        }
      });
    }
    return results;
  }, [searchQuery, volume.allUnits]);

  const jumpToUnitAndSection = (
    unit: BookUnit,
    sectionIndex = 0,
    sectionId?: string
  ) => {
    if (activeTab !== 'full') {
      if (unit.category === 'chapter') onChangeTab('chapters');
      else if (unit.category === 'appendix') onChangeTab('appendices');
      else onChangeTab('reflections');
    }
    onSelectUnitId(unit.id);
    setActiveSectionIndex(sectionIndex);
    setIsMobileIndexOpen(false);

    requestAnimationFrame(() => {
      if (layoutMode === 'pages' || activeTab !== 'full') {
        const readerEl = document.getElementById(
          layoutMode === 'scroll' && sectionId ? sectionId : 'reader-canvas'
        );
        if (readerEl) {
          readerEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } else {
        const targetId = sectionId ?? `unit-${unit.id}`;
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  };

  const renderSectionBody = (section: BookSection) => {
    const proseClass = FONT_SIZE_CLASSES[fontSize];
    const isQuestion = section.callout.kind === 'سؤال للنظر';

    return (
      <div className="max-w-[60ch] mx-auto">
        <div className="text-center mb-7">
          <div className="inline-flex items-center justify-center gap-2 text-[#0B6E7A] dark:text-[#56C8CE] text-xs mb-2">
            <span aria-hidden="true">✦</span>
          </div>
          <h3 className="font-editorial font-bold text-2xl sm:text-[1.7rem] leading-[1.45] text-[#084F5A] dark:text-[#F0FAFA]">
            {section.title}
          </h3>
        </div>

        {section.imageUrl && (
          <figure className="my-6 rounded-lg overflow-hidden border border-[#CFE3E5] dark:border-[#244954] bg-[#F6EFE2] dark:bg-[#122A33] shadow-md">
            <img
              src={section.imageUrl}
              alt={section.imageCaption || section.title}
              referrerPolicy="no-referrer"
              onError={(e) => {
                const target = e.currentTarget;
                target.style.display = 'none';
              }}
              className="w-full h-64 sm:h-80 object-cover"
            />
            {section.imageCaption && (
              <figcaption className="p-3 text-center text-xs font-editorial text-[#3F636B] dark:text-[#9FC2C7] bg-[#F6EFE2] dark:bg-[#122A33] border-t border-[#DCE9EA] dark:border-[#1E3E48]">
                {section.imageCaption}
              </figcaption>
            )}
          </figure>
        )}

        {section.svgSchema && (
          <div className="my-6 p-4 rounded-lg border border-[#CFE3E5] dark:border-[#244954] bg-[#FAF7F0] dark:bg-[#0E2027] shadow-inner overflow-x-auto">
            <div
              className="w-full text-center flex justify-center items-center"
              dangerouslySetInnerHTML={{ __html: section.svgSchema }}
            />
            {section.imageCaption && (
              <p className="mt-3 text-center text-xs font-editorial text-[#3F636B] dark:text-[#9FC2C7]">
                {section.imageCaption}
              </p>
            )}
          </div>
        )}

        <div
          className={`space-y-6 font-editorial text-[#1D3942] dark:text-[#D5EAEB] ${proseClass}`}
        >
          {section.narrativeParagraphs.map((paragraph, idx) => (
            <React.Fragment key={idx}>
              <p>{paragraph}</p>
              {section.usesChapterCadence && (
                <p className="text-[#3F636B] dark:text-[#9FC2C7] pr-0 sm:px-2">
                  {REFRAIN_TIME}
                </p>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Distinct Question Card vs Calm Archival Reflection Box */}
        {isQuestion ? (
          <aside
            aria-label={section.callout.kind}
            className="mt-8 px-6 py-6 sm:px-8 sm:py-7 rounded-lg bg-[#EBF7F7] dark:bg-[#112E37] border border-[#2CB1B8] dark:border-[#56C8CE]"
          >
            <div className="flex items-center justify-center gap-3 mb-3 text-xs font-semibold text-[#0B6E7A] dark:text-[#56C8CE]">
              <span className="h-px w-8 bg-[#56C8CE]/60 dark:bg-[#244E59]" />
              <span>؟ · {section.callout.kind}</span>
              <span className="h-px w-8 bg-[#56C8CE]/60 dark:bg-[#244E59]" />
            </div>
            <p className="font-editorial font-bold text-center text-lg sm:text-xl leading-[1.9] text-[#084F5A] dark:text-[#F0FAFA]">
              {section.callout.text}
            </p>
            <p className="mt-3 text-center text-xs sm:text-sm font-semibold text-[#0B6E7A] dark:text-[#56C8CE]">
              {volume.title} — {volume.author}
            </p>
          </aside>
        ) : (
          <aside
            aria-label={section.callout.kind}
            className="mt-8 px-5 py-5 sm:px-7 sm:py-6 rounded-lg bg-[#FAF6EC] dark:bg-[#132930] border border-[#C8A878]/65 dark:border-[#2C5562]"
          >
            <div className="flex items-center justify-center gap-3 mb-3 text-xs font-semibold text-[#8E6F3E] dark:text-[#DEC28F]">
              <span className="h-px w-8 bg-[#C8A878]/70 dark:bg-[#2C5562]" />
              <span>{section.callout.kind}</span>
              <span className="h-px w-8 bg-[#C8A878]/70 dark:bg-[#2C5562]" />
            </div>
            <p className="font-editorial text-center text-base sm:text-lg leading-[1.9] text-[#173038] dark:text-[#E5F2F3]">
              {section.callout.text}
            </p>
          </aside>
        )}

        {section.usesChapterCadence && (
          <p
            className={`mt-7 font-editorial text-[#3F636B] dark:text-[#9FC2C7] ${proseClass}`}
          >
            {REFRAIN_CLOSING}
          </p>
        )}
      </div>
    );
  };

  const renderChapterOpeningBanner = (unit: BookUnit) => (
    <div className="max-w-[60ch] mx-auto text-center pb-6 mb-7 border-b border-[#DCE9EA]/80 dark:border-[#1E3E48]">
      <p className="text-xs font-medium text-[#0B6E7A] dark:text-[#56C8CE] mb-2">
        {unit.numberLabel} · {unit.pageRange}
      </p>
      <h2 className="font-editorial font-bold text-3xl sm:text-4xl leading-[1.35] text-[#084F5A] dark:text-[#F0FAFA]">
        {unit.title}
      </h2>
      {unit.subtitle && (
        <p className="mt-3 font-editorial text-lg sm:text-xl leading-relaxed text-[#3F636B] dark:text-[#B4D3D8]">
          {unit.subtitle}
        </p>
      )}
      <OrnamentalDivider compact className="mt-5 mb-0" />
    </div>
  );

  const renderUnitToolbar = (unit: BookUnit) => {
    const isBookmarked = bookmarks.includes(unit.id);
    const unitNote = notes[unit.id] ?? '';

    return (
      <div className="no-print mb-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#3F636B] dark:text-[#9FC2C7]">
            <span className="font-semibold text-[#0B6E7A] dark:text-[#56C8CE]">
              {unit.numberLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>{unit.title}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{unit.pageRange}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleBookmark(unit.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isBookmarked
                  ? 'bg-[#E6F6F7] dark:bg-[#13323C] border-[#2CB1B8]/55 dark:border-[#56C8CE]/55 text-[#0B6E7A] dark:text-[#56C8CE]'
                  : 'bg-white dark:bg-[#0E2027] border-[#CFE3E5] dark:border-[#244954] text-[#3F636B] dark:text-[#9FC2C7] hover:text-[#084F5A] dark:hover:text-[#F0FAFA]'
              }`}
            >
              <Bookmark
                className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span>{isBookmarked ? 'محفوظ في الإشارات' : 'حفظ إشارة'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsNoteOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isNoteOpen || unitNote.trim().length > 0
                  ? 'bg-[#E6F6F7] dark:bg-[#13323C] border-[#2CB1B8]/55 dark:border-[#56C8CE]/55 text-[#0B6E7A] dark:text-[#56C8CE]'
                  : 'bg-white dark:bg-[#0E2027] border-[#CFE3E5] dark:border-[#244954] text-[#3F636B] dark:text-[#9FC2C7] hover:text-[#084F5A] dark:hover:text-[#F0FAFA]'
              }`}
            >
              <NotebookPen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>ملاحظاتي</span>
            </button>
          </div>
        </div>

        {isNoteOpen && (
          <div className="p-4 rounded-md bg-white dark:bg-[#0E2027] border border-[#CFE3E5] dark:border-[#244954]">
            <label
              htmlFor={`note-${unit.id}`}
              className="block text-xs font-medium text-[#3F636B] dark:text-[#9FC2C7] mb-2"
            >
              ملاحظاتك الخاصة على {unit.numberLabel} (تُحفظ تلقائيًا على جهازك)
            </label>
            <textarea
              id={`note-${unit.id}`}
              rows={3}
              value={unitNote}
              onChange={(e) => onSaveNote(unit.id, e.target.value)}
              placeholder="دوّن خاطرة أو سؤالاً أو فكرة مرتبطة بهذا الجزء..."
              className="w-full rounded-md border border-[#CFE3E5] dark:border-[#244954] bg-[#FAF7F0] dark:bg-[#081418] px-3 py-2 text-sm text-[#173038] dark:text-[#E5F2F3] placeholder:text-[#6B8F97] focus:outline-2 focus:outline-[#0B6E7A] dark:focus:outline-[#56C8CE]"
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <section
      id="reader"
      className="scroll-mt-18 bg-[#FAF7F0] dark:bg-[#081418]"
    >
      {/* Workspace Controls Bar */}
      <div className="no-print border-b border-[#D5E6E7] dark:border-[#1B3A44] bg-[#F3F8F8] dark:bg-[#0B1B21]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col gap-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Section Tabs */}
            <div
              role="tablist"
              aria-label="أقسام الكتاب"
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#E4EFEF] dark:bg-[#122A33]"
            >
              {(
                [
                  { id: 'chapters', label: 'الفصول' },
                  { id: 'appendices', label: 'الملاحق' },
                  { id: 'reflections', label: 'التأملات والقراءات' },
                  { id: 'full', label: 'الكتاب كاملًا' },
                ] as { id: WorkspaceTab; label: string }[]
              ).map((tab) => {
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    onClick={() => onChangeTab(tab.id)}
                    className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selected
                        ? 'bg-white dark:bg-[#0B1B21] text-[#084F5A] dark:text-[#7AD7DC] shadow-xs'
                        : 'text-[#3F636B] dark:text-[#9FC2C7] hover:text-[#084F5A] dark:hover:text-[#F0FAFA]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Book Layout Mode + Font Size + Parchment/Night Theme */}
            <div className="flex flex-wrap items-center gap-2.5">
              {activeTab !== 'full' && (
                <div
                  aria-label="نمط عرض الصفحات"
                  className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#E4EFEF] dark:bg-[#122A33]"
                >
                  <button
                    type="button"
                    onClick={() => setLayoutMode('pages')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      layoutMode === 'pages'
                        ? 'bg-white dark:bg-[#0B1B21] text-[#084F5A] dark:text-[#7AD7DC] shadow-xs'
                        : 'text-[#3F636B] dark:text-[#9FC2C7] hover:text-[#084F5A] dark:hover:text-[#F0FAFA]'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>صفحات كتاب</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLayoutMode('scroll')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      layoutMode === 'scroll'
                        ? 'bg-white dark:bg-[#0B1B21] text-[#084F5A] dark:text-[#7AD7DC] shadow-xs'
                        : 'text-[#3F636B] dark:text-[#9FC2C7] hover:text-[#084F5A] dark:hover:text-[#F0FAFA]'
                    }`}
                  >
                    <ScrollText className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>قراءة متواصلة</span>
                  </button>
                </div>
              )}

              <div
                aria-label="حجم الخط"
                className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#E4EFEF] dark:bg-[#122A33]"
              >
                {(
                  [
                    { id: 'sm', label: 'صغير' },
                    { id: 'md', label: 'متوسط' },
                    { id: 'lg', label: 'كبير' },
                  ] as { id: FontSizeOption; label: string }[]
                ).map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => onChangeFontSize(option.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      fontSize === option.id
                        ? 'bg-white dark:bg-[#0B1B21] text-[#084F5A] dark:text-[#7AD7DC] shadow-xs'
                        : 'text-[#3F636B] dark:text-[#9FC2C7] hover:text-[#084F5A] dark:hover:text-[#F0FAFA]'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={
                  isDark
                    ? 'التبديل إلى وضع الورق المعتّق'
                    : 'التبديل إلى الوضع الليلي'
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#CFE3E5] dark:border-[#244954] bg-white dark:bg-[#0E2027] text-[#173038] dark:text-[#E5F2F3] hover:bg-[#EBF7F7] dark:hover:bg-[#13323C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isDark ? (
                  <>
                    <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>ورق معتّق</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>وضع ليلي</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#0B6E7A] dark:text-[#56C8CE] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`ابحث داخل نصوص «${volume.title}»...`}
              aria-label="ابحث داخل نصوص الكتاب"
              className="w-full rounded-md border border-[#CFE3E5] dark:border-[#244954] bg-white dark:bg-[#0E2027] pr-10 pl-10 py-2 text-sm text-[#173038] dark:text-[#E5F2F3] placeholder:text-[#6B8F97] focus:outline-2 focus:outline-[#0B6E7A] dark:focus:outline-[#56C8CE]"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="مسح البحث"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#4C7179] dark:text-[#8EB3B9] hover:text-[#084F5A] dark:hover:text-[#F0FAFA] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Live Search Matches */}
          {normalizeArabic(searchQuery).length >= 2 && (
            <div className="rounded-lg border border-[#CFE3E5] dark:border-[#244954] bg-white dark:bg-[#0E2027] p-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#DCE9EA] dark:border-[#1E3E48]">
                <span className="text-xs font-semibold text-[#3F636B] dark:text-[#B4D3D8] tabular-nums">
                  {searchMatches.length > 0
                    ? `عُثر على ${searchMatches.length} موضع مطابق`
                    : 'لم يُعثر على نتائج مطابقة'}
                </span>
              </div>
              {searchMatches.length > 0 && (
                <ul className="mt-3 max-h-64 overflow-y-auto divide-y divide-[#E4EFEF] dark:divide-[#1A353E]">
                  {searchMatches.map((match) => (
                    <li key={`${match.unit.id}-${match.section.id}`}>
                      <button
                        type="button"
                        onClick={() =>
                          jumpToUnitAndSection(
                            match.unit,
                            match.sectionIndex,
                            match.section.id
                          )
                        }
                        className="w-full text-right py-2.5 px-2 rounded hover:bg-[#EBF7F7] dark:hover:bg-[#13323C] transition-colors cursor-pointer"
                      >
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#0B6E7A] dark:text-[#56C8CE] mb-1">
                          <span>{match.unit.numberLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{match.section.title}</span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#3F636B] dark:text-[#9FC2C7] line-clamp-2">
                          {match.snippet}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main Reading Spread */}
      <div
        id="reader-canvas"
        className="print-only-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 scroll-mt-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-8 lg:gap-12 items-start">
          {/* Sidebar Unit & Section Index */}
          <aside className="no-print lg:sticky lg:top-22 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
            <button
              type="button"
              onClick={() => setIsMobileIndexOpen((prev) => !prev)}
              className="lg:hidden w-full flex items-center justify-between px-4 py-3 rounded-md border border-[#CFE3E5] dark:border-[#244954] bg-white dark:bg-[#0E2027] text-sm font-medium text-[#173038] dark:text-[#E5F2F3] cursor-pointer"
            >
              <span>دليل الكتاب ({activeUnit.numberLabel})</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  isMobileIndexOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            <div
              className={`${
                isMobileIndexOpen ? 'block mt-3' : 'hidden'
              } lg:block border border-[#CFE3E5] dark:border-[#244954] rounded-lg bg-white/95 dark:bg-[#0E2027]/95 p-4`}
            >
              <p className="text-xs font-semibold text-[#0B6E7A] dark:text-[#56C8CE] pb-2 mb-3 border-b border-[#DCE9EA] dark:border-[#1E3E48]">
                أبواب العرض الحالي
              </p>

              <ul className="space-y-1">
                {visibleUnits.map((unit) => {
                  const isCurrent =
                    activeTab !== 'full' && unit.id === activeUnit.id;
                  const isBookmarked = bookmarks.includes(unit.id);

                  return (
                    <li key={unit.id}>
                      <button
                        type="button"
                        onClick={() => jumpToUnitAndSection(unit, 0)}
                        className={`w-full text-right px-3 py-2 rounded text-xs sm:text-sm transition-colors flex items-start justify-between gap-2 cursor-pointer ${
                          isCurrent
                            ? 'bg-[#E3F6F7] dark:bg-[#13323C] text-[#084F5A] dark:text-[#7AD7DC] font-semibold'
                            : 'text-[#3F636B] dark:text-[#9FC2C7] hover:bg-[#F2FAFA] dark:hover:bg-[#112A32]'
                        }`}
                      >
                        <span className="flex items-start gap-2 min-w-0">
                          <span className="text-[#0B6E7A] dark:text-[#56C8CE] tabular-nums shrink-0">
                            {unit.shortIndex}
                          </span>
                          <span className="leading-snug">{unit.title}</span>
                        </span>
                        {isBookmarked && (
                          <Bookmark
                            className="w-3.5 h-3.5 text-[#0B6E7A] dark:text-[#56C8CE] fill-current shrink-0 mt-0.5"
                            aria-label="محفوظ"
                          />
                        )}
                      </button>

                      {isCurrent && (
                        <ul className="mt-1 mr-4 pr-3 border-r border-[#CFE3E5] dark:border-[#244954] space-y-1">
                          {unit.sections.map((sec, idx) => {
                            const isSecActive =
                              layoutMode === 'pages' &&
                              idx === activeSectionIndex;
                            return (
                              <li key={sec.id}>
                                <button
                                  type="button"
                                  onClick={() =>
                                    jumpToUnitAndSection(unit, idx, sec.id)
                                  }
                                  className={`w-full text-right py-1 text-xs transition-colors cursor-pointer ${
                                    isSecActive
                                      ? 'font-semibold text-[#0B6E7A] dark:text-[#56C8CE]'
                                      : 'text-[#4C7179] dark:text-[#8EB3B9] hover:text-[#084F5A] dark:hover:text-[#F0FAFA]'
                                  }`}
                                >
                                  {sec.title}
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>

          {/* Main Framed Aged-Parchment Book Pages */}
          <div className="min-w-0 max-w-[740px] w-full mx-auto">
            <div className={activeTab === 'full' ? '' : 'print:hidden'}>
              {activeTab === 'full' ? (
                <div className="space-y-12">
                  {volume.allUnits.map((unit) => (
                    <section
                      key={unit.id}
                      id={`unit-${unit.id}`}
                      className="scroll-mt-24 space-y-8"
                    >
                      {unit.sections.map((section, idx) => {
                        const pageNumber =
                          allPages.find(
                            (p) =>
                              p.unit.id === unit.id && p.sectionIndex === idx
                          )?.globalPageIndex ?? 1;

                        return (
                          <article
                            key={section.id}
                            id={section.id}
                            className="scroll-mt-24"
                          >
                            <BookPageFrame
                              runningHeaderStart={volume.title}
                              runningHeaderEnd={unit.numberLabel}
                              runningFooterStart={unit.title}
                              runningFooterEnd={`ص ${pageNumber} من ${allPages.length}`}
                            >
                              {idx === 0 && renderChapterOpeningBanner(unit)}
                              {renderSectionBody(section)}
                            </BookPageFrame>
                          </article>
                        );
                      })}
                    </section>
                  ))}
                </div>
              ) : layoutMode === 'pages' ? (
                <div>
                  {renderUnitToolbar(activeUnit)}

                  <article id={currentPageEntry.section.id}>
                    <BookPageFrame
                      runningHeaderStart={volume.title}
                      runningHeaderEnd={activeUnit.numberLabel}
                      runningFooterStart={`${activeUnit.title} · ${activeUnit.pageRange}`}
                      runningFooterEnd={`ص ${currentPageEntry.globalPageIndex} من ${allPages.length}`}
                    >
                      {currentPageEntry.sectionIndex === 0 &&
                        renderChapterOpeningBanner(activeUnit)}
                      {renderSectionBody(currentPageEntry.section)}
                    </BookPageFrame>
                  </article>

                  {/* Page Flipper Controls */}
                  <nav
                    aria-label="تقليب صفحات الكتاب"
                    className="no-print mt-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3"
                  >
                    {prevPageEntry ? (
                      <button
                        type="button"
                        onClick={() =>
                          jumpToUnitAndSection(
                            prevPageEntry.unit,
                            prevPageEntry.sectionIndex
                          )
                        }
                        className="flex items-center gap-2.5 px-4 py-3 rounded-md border border-[#CFE3E5] dark:border-[#244954] bg-white dark:bg-[#0E2027] text-right hover:bg-[#EBF7F7] dark:hover:bg-[#13323C] transition-colors cursor-pointer"
                      >
                        <ChevronRight
                          className="w-4 h-4 text-[#0B6E7A] dark:text-[#56C8CE] shrink-0"
                          aria-hidden="true"
                        />
                        <div>
                          <span className="block text-xs font-medium text-[#2E545D] dark:text-[#9CC0C6]">
                            الصفحة السابقة
                          </span>
                          <span className="font-editorial font-bold text-base text-[#084F5A] dark:text-[#F0FAFA]">
                            {prevPageEntry.section.title}
                          </span>
                        </div>
                      </button>
                    ) : (
                      <div />
                    )}

                    {nextPageEntry && (
                      <button
                        type="button"
                        onClick={() =>
                          jumpToUnitAndSection(
                            nextPageEntry.unit,
                            nextPageEntry.sectionIndex
                          )
                        }
                        className="flex items-center justify-end gap-2.5 px-4 py-3 rounded-md border border-[#CFE3E5] dark:border-[#244954] bg-white dark:bg-[#0E2027] text-left hover:bg-[#EBF7F7] dark:hover:bg-[#13323C] transition-colors cursor-pointer"
                      >
                        <div className="text-right">
                          <span className="block text-xs font-medium text-[#2E545D] dark:text-[#9CC0C6]">
                            الصفحة التالية
                          </span>
                          <span className="font-editorial font-bold text-base text-[#084F5A] dark:text-[#F0FAFA]">
                            {nextPageEntry.section.title}
                          </span>
                        </div>
                        <ChevronLeft
                          className="w-4 h-4 text-[#0B6E7A] dark:text-[#56C8CE] shrink-0"
                          aria-hidden="true"
                        />
                      </button>
                    )}
                  </nav>
                </div>
              ) : (
                <div>
                  {renderUnitToolbar(activeUnit)}

                  <div className="space-y-8">
                    {activeUnit.sections.map((section, idx) => {
                      const pageNumber =
                        allPages.find(
                          (p) =>
                            p.unit.id === activeUnit.id &&
                            p.sectionIndex === idx
                        )?.globalPageIndex ?? 1;

                      return (
                        <article
                          key={section.id}
                          id={section.id}
                          className="scroll-mt-24"
                        >
                          <BookPageFrame
                            runningHeaderStart={volume.title}
                            runningHeaderEnd={activeUnit.numberLabel}
                            runningFooterStart={`${activeUnit.title} · ${activeUnit.pageRange}`}
                            runningFooterEnd={`ص ${pageNumber} من ${allPages.length}`}
                          >
                            {idx === 0 && renderChapterOpeningBanner(activeUnit)}
                            {renderSectionBody(section)}
                          </BookPageFrame>
                        </article>
                      );
                    })}
                  </div>

                  <nav
                    aria-label="التنقل بين الفصول والأقسام"
                    className="no-print mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4"
                  >
                    {prevUnit ? (
                      <button
                        type="button"
                        onClick={() => jumpToUnitAndSection(prevUnit, 0)}
                        className="flex items-center gap-2 px-4 py-3 rounded-md border border-[#CFE3E5] dark:border-[#244954] bg-white dark:bg-[#0E2027] text-right hover:bg-[#EBF7F7] dark:hover:bg-[#13323C] transition-colors cursor-pointer"
                      >
                        <ChevronRight
                          className="w-4 h-4 text-[#0B6E7A] dark:text-[#56C8CE] shrink-0"
                          aria-hidden="true"
                        />
                        <div>
                          <span className="block text-xs text-[#4C7179] dark:text-[#8EB3B9]">
                            السابق
                          </span>
                          <span className="font-editorial font-bold text-base text-[#084F5A] dark:text-[#F0FAFA]">
                            {prevUnit.numberLabel}: {prevUnit.title}
                          </span>
                        </div>
                      </button>
                    ) : (
                      <div />
                    )}

                    {nextUnit && (
                      <button
                        type="button"
                        onClick={() => jumpToUnitAndSection(nextUnit, 0)}
                        className="flex items-center justify-end gap-2 px-4 py-3 rounded-md border border-[#CFE3E5] dark:border-[#244954] bg-white dark:bg-[#0E2027] text-left hover:bg-[#EBF7F7] dark:hover:bg-[#13323C] transition-colors cursor-pointer"
                      >
                        <div className="text-right">
                          <span className="block text-xs text-[#4C7179] dark:text-[#8EB3B9]">
                            التالي
                          </span>
                          <span className="font-editorial font-bold text-base text-[#084F5A] dark:text-[#F0FAFA]">
                            {nextUnit.numberLabel}: {nextUnit.title}
                          </span>
                        </div>
                        <ChevronLeft
                          className="w-4 h-4 text-[#0B6E7A] dark:text-[#56C8CE] shrink-0"
                          aria-hidden="true"
                        />
                      </button>
                    )}
                  </nav>
                </div>
              )}
            </div>

            {/* Print-only complete book fallback */}
            {activeTab !== 'full' && (
              <div className="hidden print:block space-y-10">
                {volume.allUnits.map((unit) => (
                  <section key={`print-${unit.id}`} className="space-y-8">
                    {unit.sections.map((section, idx) => (
                      <article key={`print-${section.id}`}>
                        <BookPageFrame
                          runningHeaderStart={volume.title}
                          runningHeaderEnd={unit.numberLabel}
                          runningFooterStart={unit.title}
                          runningFooterEnd={unit.pageRange}
                        >
                          {idx === 0 && renderChapterOpeningBanner(unit)}
                          {renderSectionBody(section)}
                        </BookPageFrame>
                      </article>
                    ))}
                  </section>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
