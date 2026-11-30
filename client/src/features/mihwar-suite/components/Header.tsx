import React from 'react';
import {
  BookOpen,
  FileText,
  Info,
  ListTree,
  Sparkles,
} from 'lucide-react';
import { MihwarBrandIcon } from './MihwarBrandIcon';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  bookTitle: string;
  prefaceAnchorId: string;
  scrollProgress: number;
  hasStartedReading: boolean;
  onStartReading: () => void;
  onGoHome: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  bookTitle,
  prefaceAnchorId,
  scrollProgress,
  hasStartedReading,
  onStartReading,
  onGoHome,
}) => {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#D5E6E7] dark:border-[#1B3A44] bg-[#FAF8F2]/95 dark:bg-[#0B1B21]/95 backdrop-blur-md transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6 sm:gap-8">
        {/* Zone 1: Mihwar Home Icon Button */}
        <button
          type="button"
          onClick={onGoHome}
          title={`العودة للرئيسية · ${bookTitle}`}
          className="inline-flex items-center gap-2.5 text-[#084F5A] dark:text-[#E5F2F3] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B6E7A]"
        >
          <MihwarBrandIcon className="w-9 h-9" />
          <span className="font-editorial font-bold text-2xl tracking-tight">
            مِحور
          </span>
        </button>

        {/* Zone 2: 5 concise single-line colorful icon navigation links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-4 lg:gap-6 text-sm font-bold text-[#143D46] dark:text-[#CBE6EA]"
        >
          <a
            href="#top"
            className="inline-flex items-center gap-2 hover:text-[#0B6E7A] dark:hover:text-[#7AD7DC] transition-colors whitespace-nowrap shrink-0"
          >
            <span className="w-7 h-7 rounded-lg bg-[#E3F5F6] dark:bg-[#13333D] text-[#0B6E7A] dark:text-[#56C8CE] inline-flex items-center justify-center">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            </span>
            <span>الغلاف</span>
          </a>
          <a
            href={`#${prefaceAnchorId}`}
            className="inline-flex items-center gap-2 hover:text-[#0B6E7A] dark:hover:text-[#7AD7DC] transition-colors whitespace-nowrap shrink-0"
          >
            <span className="w-7 h-7 rounded-lg bg-[#F4ECE0] dark:bg-[#23251D] text-[#8E6F3E] dark:text-[#DEC28F] inline-flex items-center justify-center">
              <FileText className="w-4 h-4" aria-hidden="true" />
            </span>
            <span>تمهيد</span>
          </a>
          <a
            href="#toc"
            className="inline-flex items-center gap-2 hover:text-[#0B6E7A] dark:hover:text-[#7AD7DC] transition-colors whitespace-nowrap shrink-0"
          >
            <span className="w-7 h-7 rounded-lg bg-[#ECFDF5] dark:bg-[#0F352A] text-[#059669] dark:text-[#6EE7B7] inline-flex items-center justify-center">
              <ListTree className="w-4 h-4" aria-hidden="true" />
            </span>
            <span>الفهرس</span>
          </a>
          <a
            href="#reader"
            className="inline-flex items-center gap-2 hover:text-[#0B6E7A] dark:hover:text-[#7AD7DC] transition-colors whitespace-nowrap shrink-0"
          >
            <span className="w-7 h-7 rounded-lg bg-[#DFF2F5] dark:bg-[#143742] text-[#085A6B] dark:text-[#7AD7DC] inline-flex items-center justify-center">
              <BookOpen className="w-4 h-4" aria-hidden="true" />
            </span>
            <span>صفحات الكتاب</span>
          </a>
          <a
            href="#colophon"
            className="inline-flex items-center gap-2 hover:text-[#0B6E7A] dark:hover:text-[#7AD7DC] transition-colors whitespace-nowrap shrink-0"
          >
            <span className="w-7 h-7 rounded-lg bg-[#F4ECE0] dark:bg-[#23251D] text-[#8E6F3E] dark:text-[#DEC28F] inline-flex items-center justify-center">
              <Info className="w-4 h-4" aria-hidden="true" />
            </span>
            <span>عن الكتاب</span>
          </a>
        </nav>

        {/* Zone 3: PWA Install Button (hidden when installed) + Single primary reading action */}
        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton compact />
          <button
            type="button"
            onClick={onStartReading}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-gradient-to-l from-[#0B6E7A] to-[#1D9BA6] text-white hover:from-[#085964] hover:to-[#178791] shadow-xs transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B6E7A]"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>{hasStartedReading ? 'متابعة القراءة' : 'ابدأ القراءة'}</span>
          </button>
        </div>
      </div>

      {/* Compositor-only RTL reading progress hairline in turquoise-to-sand gradient */}
      <div
        aria-hidden="true"
        className="h-[2.5px] w-full bg-[#DCEBEB] dark:bg-[#17323B] overflow-hidden"
      >
        <div
          className="h-full w-full bg-gradient-to-l from-[#0B6E7A] via-[#2CB1B8] to-[#D4B483] origin-right transition-transform duration-150 ease-out"
          style={{ transform: `scaleX(${Math.min(1, Math.max(0, scrollProgress))})` }}
        />
      </div>
    </header>
  );
};
