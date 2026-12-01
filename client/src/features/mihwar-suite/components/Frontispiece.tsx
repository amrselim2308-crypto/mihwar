import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Compass,
  FileDown,
  GraduationCap,
  ListTree,
  Printer,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { BOOK_VOLUMES, BookId, BookVolume } from '../data/booksRegistry';
import {
  CoverCompassFogEmblem,
  CoverDedicationEmblem,
  CoverEquationPipeEmblem,
  CoverGreenhouseEmblem,
  CoverScaleEmblem,
  CoverStormCalmEmblem,
  CoverTimeEmblem,
  OrnamentalDivider,
} from './BookOrnaments';
import { BookPageFrame } from './BookPageFrame';
import { PlatformMode } from './PlatformLauncherBar';

interface FrontispieceProps {
  volume: BookVolume;
  activeBookId: BookId;
  onSelectBook: (bookId: BookId) => void;
  onStartFromChapterOne: () => void;
  onScrollToToc: () => void;
  onOpenMode?: (mode: PlatformMode) => void;
}

const ORDERED_BOOKS: BookVolume[] = [
  BOOK_VOLUMES.book1,
  BOOK_VOLUMES.book2,
  BOOK_VOLUMES.book3,
  BOOK_VOLUMES.book4,
  BOOK_VOLUMES.book5,
  BOOK_VOLUMES.book6,
  BOOK_VOLUMES.book7,
];

function renderFallbackEmblem(bookId: BookId) {
  switch (bookId) {
    case 'book7':
      return <CoverGreenhouseEmblem className="w-28 h-28 sm:w-32 sm:h-32" />;
    case 'book6':
      return <CoverDedicationEmblem className="w-28 h-28 sm:w-32 sm:h-32" />;
    case 'book5':
      return <CoverStormCalmEmblem className="w-28 h-28 sm:w-32 sm:h-32" />;
    case 'book4':
      return <CoverCompassFogEmblem className="w-28 h-28 sm:w-32 sm:h-32" />;
    case 'book3':
      return <CoverEquationPipeEmblem className="w-28 h-28 sm:w-32 sm:h-32" />;
    case 'book2':
      return <CoverScaleEmblem className="w-28 h-28 sm:w-32 sm:h-32" />;
    default:
      return <CoverTimeEmblem className="w-28 h-28 sm:w-32 sm:h-32" />;
  }
}

export const Frontispiece: React.FC<FrontispieceProps> = ({
  volume,
  activeBookId,
  onSelectBook,
  onStartFromChapterOne,
  onScrollToToc,
  onOpenMode,
}) => {
  const [coverImgFailed, setCoverImgFailed] = useState(false);

  useEffect(() => {
    setCoverImgFailed(false);
  }, [activeBookId]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <section
      id="top"
      className="border-b border-[#D5E6E7] dark:border-[#1B3A44] bg-[#FAF7F0] dark:bg-[#081418]"
    >
      {/* Magnetic Conversion Hero & Value Spotlight */}
      <div className="no-print border-b border-[#D5E6E7] dark:border-[#1B3A44] bg-gradient-to-l from-[#FFFFFF] via-[#FAF7F0] to-[#E6F7F8] dark:from-[#0B1B21] dark:via-[#081418] dark:to-[#0C252D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-3xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#ECFDF5] dark:bg-[#0F352A] border border-[#6EE7B7] dark:border-[#1E6B52] text-[#065F46] dark:text-[#6EE7B7] text-xs sm:text-sm font-extrabold">
                <span>★ مكتبة مفتوحة المصدر — القراءة والتحميل مجانًا بالكامل</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-[#084F5A] dark:text-white leading-tight">
                اقرأ الكتب السبعة، راجع للثانوية العامة، وتعلّم الهندسة العملية من مكان واحد
              </h1>
              <p className="text-base sm:text-lg text-[#1D4B54] dark:text-[#C5E4E8] leading-relaxed">
                منصة مِحور تجمع بين المكتبة الأدبية والزراعية المجانية، وملخصات الثانوية العامة المركّزة
                (مصر · السعودية · الإمارات)، والموسوعة الهندسية، و60 كورسًا تدريبيًا احترافيًا.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onStartFromChapterOne}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm sm:text-base font-extrabold rounded-xl bg-gradient-to-l from-[#0B6E7A] to-[#1D9BA6] text-white hover:from-[#085964] hover:to-[#178791] shadow-sm transition-all cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-5 h-5" aria-hidden="true" />
                <span>ابدأ القراءة مجانًا</span>
              </button>
              {onOpenMode && (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenMode('thanawiya')}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm sm:text-base font-extrabold rounded-xl bg-[#059669] text-white hover:bg-[#047857] shadow-sm transition-all cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="w-5 h-5" aria-hidden="true" />
                    <span>ملخصات الثانوية العامة</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenMode('marketplace')}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm sm:text-base font-extrabold rounded-xl bg-white dark:bg-[#0E2027] border-2 border-[#0F766E] dark:border-[#2DD4BF] text-[#0F766E] dark:text-[#5EEAD4] hover:bg-[#E6F7F7] dark:hover:bg-[#103634] shadow-sm transition-all cursor-pointer whitespace-nowrap"
                  >
                    <ShoppingBag className="w-5 h-5" aria-hidden="true" />
                    <span>سوق الأجريتك والطلاب</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* 3 High-Contrast Marketing Offer Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0E2027] border border-[#CFE4E6] dark:border-[#1B3A44] flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <div className="text-xs sm:text-sm font-extrabold text-[#047857] dark:text-[#6EE7B7] bg-[#ECFDF5] dark:bg-[#0F352A] px-2.5 py-1 rounded-md inline-block">
                  مجاني · مفتوح المصدر (7 كتب)
                </div>
                <h2 className="text-lg font-extrabold text-[#084F5A] dark:text-white">
                  خماسية مِحور + الإهداء + كتاب الزراعة
                </h2>
                <p className="text-sm text-[#274F57] dark:text-[#B4D3D8] leading-relaxed">
                  قراءة تفاعلية كاملة بالفصول والملاحق والبحث الفوري، مع تحميل نسخة المطبعة PDF مجانًا.
                </p>
              </div>
              <button
                type="button"
                onClick={onScrollToToc}
                className="self-start text-sm font-extrabold text-[#0B6E7A] dark:text-[#56C8CE] hover:underline cursor-pointer"
              >
                تصفّح الكتب بالأسفل ←
              </button>
            </div>

            <button
              type="button"
              onClick={() => onOpenMode?.('thanawiya')}
              className="text-right p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#ECFDF5] to-[#FFFFFF] dark:from-[#0F352A] dark:to-[#0E2027] border-2 border-[#10B981]/60 dark:border-[#34D399]/50 flex flex-col justify-between gap-3 hover:shadow-md transition-all cursor-pointer"
            >
              <div className="space-y-1.5">
                <div className="text-xs sm:text-sm font-extrabold text-[#065F46] dark:text-[#6EE7B7] bg-[#D1FAE5] dark:bg-[#144738] px-2.5 py-1 rounded-md inline-block">
                  جديد ومجاني · لطلاب الثانوية العامة
                </div>
                <h2 className="text-lg font-extrabold text-[#064E3B] dark:text-white">
                  ملخصات ليلة الامتحان والقوانين الذهبية
                </h2>
                <p className="text-sm text-[#1F4E43] dark:text-[#CBE6DC] leading-relaxed">
                  مناهج مصر والسعودية والإمارات — القوانين، فخاخ الامتحان، واختبارات سريعة مجانية.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#059669] dark:text-[#6EE7B7]">
                <GraduationCap className="w-4 h-4" aria-hidden="true" />
                <span>افتح ملخصات الثانوية الآن ←</span>
              </span>
            </button>

            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0E2027] border border-[#CFE4E6] dark:border-[#1B3A44] flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <div className="text-xs sm:text-sm font-extrabold text-[#92400E] dark:text-[#FCD34D] bg-[#FEF3C7] dark:bg-[#362712] px-2.5 py-1 rounded-md inline-block">
                  سوق الأجريتك والطلاب + عروض الكليات
                </div>
                <h2 className="text-lg font-extrabold text-[#084F5A] dark:text-white">
                  أجهزة قياس · زراعة مائية وأسماك · أدوات شمعية وهندسية
                </h2>
                <p className="text-sm text-[#274F57] dark:text-[#B4D3D8] leading-relaxed">
                  تسوّق أنظمة الزراعة المنزلية والتربة مع 10 مكتبات هندسية و60 كورسًا بباقات كلية واحدة.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 text-sm font-extrabold">
                <button
                  type="button"
                  onClick={() => onOpenMode?.('marketplace')}
                  className="inline-flex items-center gap-1 text-[#0F766E] dark:text-[#5EEAD4] hover:underline cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                  <span>سوق مِحور</span>
                </button>
                <span aria-hidden="true" className="text-[#9FC2C7]">·</span>
                <button
                  type="button"
                  onClick={() => onOpenMode?.('engineering')}
                  className="inline-flex items-center gap-1 text-[#0284C7] dark:text-[#7DD3FC] hover:underline cursor-pointer"
                >
                  <Compass className="w-4 h-4" aria-hidden="true" />
                  <span>الهندسي</span>
                </button>
                <span aria-hidden="true" className="text-[#9FC2C7]">·</span>
                <button
                  type="button"
                  onClick={() => onOpenMode?.('academy')}
                  className="text-[#B45309] dark:text-[#FCD34D] hover:underline cursor-pointer"
                >
                  التدريب (60 كورس)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-14 sm:pt-10 sm:pb-18">
        {/* 7-Book Visual Cover-Icon Shelf */}
        <div className="no-print mb-10">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#084F5A] dark:text-[#7AD7DC]">
              اختر الكتاب من غلافه للمطالعة والتحميل
            </h2>
            <span className="text-xs sm:text-sm font-extrabold text-[#047857] dark:text-[#6EE7B7] bg-[#ECFDF5] dark:bg-[#0F352A] px-3 py-1 rounded-md border border-[#A7F3D0] dark:border-[#1E6B52]">
              جميع الكتب الـ 7 مجانية · مفتوحة المصدر
            </span>
          </div>
          <div
            role="tablist"
            aria-label="كتب مشروع مِحور"
            className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3"
          >
            {ORDERED_BOOKS.map((book) => {
              const isSelected = activeBookId === book.id;
              return (
                <button
                  key={book.id}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => onSelectBook(book.id)}
                  className={`group text-right p-2.5 rounded-xl border-2 transition-all duration-150 cursor-pointer flex flex-col gap-2 ${
                    isSelected
                      ? 'bg-gradient-to-b from-[#E3F6F7] to-[#F7F2E7] dark:from-[#12353E] dark:to-[#13252B] border-[#0B6E7A] dark:border-[#56C8CE] shadow-md'
                      : 'bg-white dark:bg-[#0E2027] border-[#DCE8E9] dark:border-[#1C3A44] hover:border-[#38B6BE] dark:hover:border-[#4CC9D0]'
                  }`}
                >
                  <div className="relative w-full aspect-[3/4] rounded-lg overflow-hidden bg-[#EAF5F6] dark:bg-[#132D35] border border-[#CFE3E5] dark:border-[#244954]">
                    <img
                      src={book.coverImage}
                      alt={book.coverAlt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#063840]/85 to-transparent"
                    />
                  </div>
                  <div className="px-0.5 space-y-1">
                    <div
                      className={`font-bold text-sm leading-snug line-clamp-2 ${
                        isSelected
                          ? 'text-[#084F5A] dark:text-[#7AD7DC]'
                          : 'text-[#12363E] dark:text-[#E5F2F3]'
                      }`}
                    >
                      {book.title}
                    </div>
                    <div className="text-xs text-[#5E7E86] dark:text-[#A8C7CB] line-clamp-1">
                      تأليف: {book.author}
                    </div>
                    {book.subtitle && (
                      <div className="text-xs leading-relaxed text-[#274F57] dark:text-[#B4D3D8] line-clamp-2">
                        {book.subtitle}
                      </div>
                    )}
                    <div className="text-xs font-extrabold text-[#047857] dark:text-[#6EE7B7]">
                      مجاني · PDF مفتوح
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Front Book Cover Plate */}
        <div className="max-w-[580px] mx-auto">
          <BookPageFrame
            variant="cover"
            className="min-h-[600px] sm:min-h-[650px] flex flex-col"
          >
            <div className="grid grid-rows-[auto_auto_1fr_auto] items-center justify-items-center text-center py-5 sm:py-7 px-4 min-h-[520px] sm:min-h-[560px]">
              {/* Top Series & Platform Imprint */}
              <div className="space-y-1.5">
                <p className="text-sm font-extrabold text-[#047857] dark:text-[#6EE7B7] bg-[#ECFDF5] dark:bg-[#0F352A] px-3 py-0.5 rounded-md inline-block">
                  {volume.edition} · متاح للقراءة
                </p>
                <p className="text-base font-bold text-[#1D4B54] dark:text-[#B4D3D8]">
                  {volume.series}
                </p>
                <p className="text-sm font-semibold text-[#8E6F3E] dark:text-[#DEC28F]">
                  {volume.platform}
                </p>
              </div>

              {/* High-Resolution Cover Artwork */}
              <div className="my-5 flex flex-col items-center">
                {coverImgFailed ? (
                  renderFallbackEmblem(activeBookId)
                ) : (
                  <div className="w-44 sm:w-52 aspect-[3/4] rounded-xl overflow-hidden border-2 border-[#C8A878]/70 dark:border-[#38B6BE]/55 shadow-md bg-[#EBF6F7] dark:bg-[#112A32]">
                    <img
                      src={volume.coverImage}
                      alt={volume.coverAlt}
                      referrerPolicy="no-referrer"
                      onError={() => setCoverImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              {/* Main Cover Title & Subtitle */}
              <div className="space-y-3.5 max-w-md mx-auto">
                <h1 className="font-editorial font-bold text-3xl sm:text-4xl lg:text-[2.65rem] leading-[1.3] text-[#084F5A] dark:text-[#F0FAFA]">
                  {volume.title}
                </h1>

                <OrnamentalDivider compact />

                <p className="font-editorial text-base sm:text-lg leading-[1.75] text-[#2B4E56] dark:text-[#C5E0E3]">
                  {volume.subtitle}
                </p>
              </div>

              {/* Author Seal at Base of Cover */}
              <div className="pt-6 mt-6 w-full max-w-[220px] border-t border-[#C8A878]/60 dark:border-[#244B56]">
                <p className="text-xs font-semibold mb-1 text-[#2E545D] dark:text-[#A5C6CA]">
                  تأليف
                </p>
                <p className="font-editorial font-bold text-xl sm:text-2xl text-[#084F5A] dark:text-[#E5F2F3]">
                  {volume.author}
                </p>
              </div>
            </div>
          </BookPageFrame>
        </div>

        {/* Clean Icon Action Strip below Cover */}
        <div className="no-print mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onStartFromChapterOne}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-gradient-to-l from-[#0B6E7A] to-[#1D9BA6] text-white hover:from-[#085964] hover:to-[#178791] shadow-xs transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>ابدأ قراءة الكتاب</span>
          </button>

          <a
            href={volume.printPdfUrl}
            download={volume.printPdfDownloadName}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-[#A5D7DA] dark:border-[#244E59] bg-[#E8F6F7] dark:bg-[#102B33] text-[#084F5A] dark:text-[#7AD7DC] hover:bg-[#D8EFF1] dark:hover:bg-[#163943] transition-colors whitespace-nowrap shrink-0"
          >
            <FileDown className="w-4 h-4 text-[#0B6E7A] dark:text-[#56C8CE]" aria-hidden="true" />
            <span>تحميل نسخة المطبعة PDF</span>
          </a>

          <button
            type="button"
            onClick={onScrollToToc}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-[#DCC8A6] dark:border-[#2D454B] bg-white dark:bg-[#0E2027] text-[#173038] dark:text-[#E5F2F3] hover:border-[#2CB1B8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ListTree className="w-4 h-4 text-[#8E6F3E] dark:text-[#DEC28F]" aria-hidden="true" />
            <span>استعراض الفهرس</span>
          </button>

          {volume.originalPdfUrl && (
            <a
              href={volume.originalPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-[#CFE3E5] dark:border-[#244954] bg-white dark:bg-[#0E2027] text-[#3F636B] dark:text-[#B4D3D8] hover:text-[#0B6E7A] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <FileDown className="w-4 h-4 text-[#2CB1B8]" aria-hidden="true" />
              <span>المخطوط الأصلي PDF</span>
            </a>
          )}

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-[#CFE3E5] dark:border-[#244954] bg-white dark:bg-[#0E2027] text-[#3F636B] dark:text-[#B4D3D8] hover:text-[#0B6E7A] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#2CB1B8]" aria-hidden="true" />
            <span>طباعة</span>
          </button>
        </div>

        {/* Opening Inner Page: Title Note & Preface */}
        <div
          id={volume.preface.id}
          className="scroll-mt-24 mt-14 max-w-[740px] mx-auto"
        >
          <BookPageFrame
            runningHeaderStart={volume.title}
            runningHeaderEnd={volume.preface.title}
            runningFooterStart={volume.editionNote}
            runningFooterEnd="ص 2"
          >
            <div className="max-w-[60ch] mx-auto text-center mb-8">
              <p className="text-xs font-semibold text-[#0B6E7A] dark:text-[#56C8CE] mb-2">
                {volume.editionNote}
              </p>
              <h2 className="font-editorial font-bold text-3xl sm:text-4xl text-[#084F5A] dark:text-[#F0FAFA]">
                {volume.preface.title}
              </h2>
              <OrnamentalDivider compact />
            </div>

            <div className="max-w-[60ch] mx-auto space-y-6 font-editorial text-lg sm:text-[1.22rem] leading-[2.0] text-[#1D3942] dark:text-[#D5EAEB]">
              {volume.preface.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </BookPageFrame>
        </div>
      </div>
    </section>
  );
};
