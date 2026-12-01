import React from 'react';
import { Bookmark, ChevronLeft } from 'lucide-react';
import { BookUnit } from '../data/bookData';
import { BookVolume } from '../data/booksRegistry';
import { OrnamentalDivider } from './BookOrnaments';
import { BookPageFrame } from './BookPageFrame';
import { LockedContentNotice } from '@/components/ContentAccessGate';

interface TableOfContentsProps {
  volume: BookVolume;
  activeUnitId: string;
  bookmarks: string[];
  onSelectUnit: (unit: BookUnit) => void;
}

export const TableOfContents: React.FC<TableOfContentsProps> = ({
  volume,
  activeUnitId,
  bookmarks,
  onSelectUnit,
}) => {
  const secondaryUnits = [...volume.appendices, ...volume.reflections];

  return (
    <section
      id="toc"
      className="no-print scroll-mt-20 border-b border-[#D5E6E7] dark:border-[#1B3A44] bg-[#F3F8F8] dark:bg-[#0A191F] py-12 sm:py-16"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <BookPageFrame
          runningHeaderStart={volume.title}
          runningHeaderEnd="فهرس الكتاب"
          runningFooterStart={volume.author}
          runningFooterEnd={volume.footerPageHint}
        >
          <div className="text-center max-w-xl mx-auto mb-8">
            <p className="text-sm font-bold text-[#0B6E7A] dark:text-[#56C8CE] mb-2">
              {volume.series}
            </p>
            <h2 className="font-editorial font-bold text-3xl sm:text-4xl text-[#084F5A] dark:text-[#F0FAFA]">
              فهرس المحتويات
            </h2>
            <OrnamentalDivider compact />
            <p className="text-sm font-medium text-[#274F57] dark:text-[#B4D3D8] tabular-nums">
              {volume.secondarySummaryLabel}
            </p>
          </div>

          {/* Part I: Chapters */}
          <div>
            <h3 className="font-editorial font-bold text-lg text-[#0B6E7A] dark:text-[#56C8CE] pb-2 mb-4 border-b border-[#DCE9EA] dark:border-[#1E3E48]">
              {volume.chapters.length === 6
                ? 'القسم الأول: الفصول الستة'
                : volume.chapters.length === 10
                  ? 'القسم الأول: الفصول العشرة'
                  : 'القسم الأول: الفصول الثمانية'}
            </h3>

            <div className="divide-y divide-[#E4EFEF] dark:divide-[#1A353E]">
              {volume.chapters.map((chapter) => {
                const isActive = chapter.id === activeUnitId;
                const isBookmarked = bookmarks.includes(chapter.id);
                const isLocked = chapter.id !== volume.chapters[0].id;

                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() => onSelectUnit(chapter)}
                    disabled={isLocked}
                    className={`group w-full text-right py-4 px-3 -mx-3 rounded-lg transition-colors cursor-pointer flex items-start justify-between gap-4 ${
                      isActive
                        ? 'bg-[#E6F6F7] dark:bg-[#13323C]'
                        : 'hover:bg-[#F2FAFA] dark:hover:bg-[#112A32]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-[#274F57] dark:text-[#B4D3D8] mb-1">
                        <span className="font-bold text-[#0B6E7A] dark:text-[#56C8CE] tabular-nums">
                          {chapter.shortIndex}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{chapter.numberLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {chapter.sections.length} مقاطع
                        </span>
                        {isBookmarked && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 font-bold text-[#0B6E7A] dark:text-[#56C8CE]">
                              <Bookmark
                                className="w-3.5 h-3.5 fill-current"
                                aria-hidden="true"
                              />
                              <span>محفوظ</span>
                            </span>
                          </>
                        )}
                      </div>

                      <h4 className="font-editorial font-bold text-xl sm:text-2xl text-[#12363E] dark:text-[#F0FAFA] group-hover:text-[#0B6E7A] dark:group-hover:text-[#7AD7DC] transition-colors">
                        {chapter.title}
                      </h4>
                      {isLocked && <LockedContentNotice lang="ar" compact />}

                      {chapter.subtitle && (
                        <p className="mt-1 text-sm sm:text-base leading-relaxed text-[#274F57] dark:text-[#B4D3D8]">
                          {chapter.subtitle}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0 pt-1 text-xs sm:text-sm font-bold text-[#274F57] dark:text-[#B4D3D8] tabular-nums">
                      <span>{chapter.pageRange}</span>
                      <ChevronLeft
                        className="w-4 h-4 text-[#0B6E7A] dark:text-[#56C8CE] opacity-80 group-hover:opacity-100 transition-opacity"
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Part II: Appendices & Extended Reflections */}
          <div id="appendices-toc" className="scroll-mt-24 mt-10">
            <h3 className="font-editorial font-bold text-lg text-[#0B6E7A] dark:text-[#56C8CE] pb-2 mb-4 border-b border-[#DCE9EA] dark:border-[#1E3E48]">
              {volume.id === 'book4' || volume.id === 'book5'
                ? 'القسم الثاني: بطاقة الكتاب والملاحق والخاتمة'
                : 'القسم الثاني: الملاحق والتأملات الموسعة'}
            </h3>

            <div className="divide-y divide-[#E4EFEF] dark:divide-[#1A353E]">
              {secondaryUnits.map((unit) => {
                const isActive = unit.id === activeUnitId;
                const isBookmarked = bookmarks.includes(unit.id);

                return (
                  <button
                    key={unit.id}
                    type="button"
                    disabled
                    onClick={() => onSelectUnit(unit)}
                    className={`group w-full text-right py-3.5 px-3 -mx-3 rounded-lg transition-colors cursor-pointer flex items-center justify-between gap-4 ${
                      isActive
                        ? 'bg-[#E6F6F7] dark:bg-[#13323C]'
                        : 'hover:bg-[#F2FAFA] dark:hover:bg-[#112A32]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-[#274F57] dark:text-[#B4D3D8] mb-0.5">
                        <span className="font-bold text-[#0B6E7A] dark:text-[#56C8CE]">
                          {unit.numberLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {unit.sections.length} مقاطع
                        </span>
                        {isBookmarked && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 font-bold text-[#0B6E7A] dark:text-[#56C8CE]">
                              <Bookmark
                                className="w-3.5 h-3.5 fill-current"
                                aria-hidden="true"
                              />
                              <span>محفوظ</span>
                            </span>
                          </>
                        )}
                      </div>
                      <h4 className="font-editorial font-bold text-lg sm:text-xl text-[#12363E] dark:text-[#F0FAFA] group-hover:text-[#0B6E7A] dark:group-hover:text-[#7AD7DC] transition-colors">
                        {unit.title}
                      </h4>
                      <LockedContentNotice lang="ar" compact />
                    </div>

                    <div className="flex items-center gap-2 shrink-0 text-xs sm:text-sm font-bold text-[#274F57] dark:text-[#B4D3D8] tabular-nums">
                      <span>{unit.pageRange}</span>
                      <ChevronLeft
                        className="w-4 h-4 text-[#0B6E7A] dark:text-[#56C8CE] opacity-80 group-hover:opacity-100 transition-opacity"
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </BookPageFrame>
      </div>
    </section>
  );
};
