import React from 'react';
import { CornerOrnament } from './BookOrnaments';

interface BookPageFrameProps {
  children: React.ReactNode;
  variant?: 'cover' | 'page';
  runningHeaderStart?: string;
  runningHeaderEnd?: string;
  runningFooterStart?: string;
  runningFooterEnd?: string;
  className?: string;
  id?: string;
}

export const BookPageFrame: React.FC<BookPageFrameProps> = ({
  children,
  variant = 'page',
  runningHeaderStart,
  runningHeaderEnd,
  runningFooterStart,
  runningFooterEnd,
  className = '',
  id,
}) => {
  const isCover = variant === 'cover';

  return (
    <div
      id={id}
      className={`relative rounded-xl border border-[#CFE4E6] dark:border-[#1E3E48] ${
        isCover ? 'aged-cover-surface' : 'aged-paper-surface'
      } ${className}`}
    >
      {/* Subtle RTL coastal spine tint */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-4 sm:w-6 bg-gradient-to-l from-[#0B6E7A]/[0.05] dark:from-black/30 to-transparent rounded-r-xl"
      />

      {/* Inner thin hairline border in Maldives sand & light turquoise */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 sm:inset-4 border border-[#C9B38C]/55 dark:border-[#2C5562]/65 rounded-lg"
      />

      {isCover && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[18px] sm:inset-[22px] border border-[#56C8CE]/35 dark:border-[#56C8CE]/25 rounded-md"
        />
      )}

      {/* Four corner ornaments */}
      <CornerOrnament
        position="top-right"
        className="absolute top-3 right-3 sm:top-4 sm:right-4"
      />
      <CornerOrnament
        position="top-left"
        className="absolute top-3 left-3 sm:top-4 sm:left-4"
      />
      <CornerOrnament
        position="bottom-right"
        className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4"
      />
      <CornerOrnament
        position="bottom-left"
        className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4"
      />

      {/* Page interior content */}
      <div className="relative z-10 px-6 py-8 sm:px-14 sm:py-12">
        {(runningHeaderStart || runningHeaderEnd) && (
          <div className="flex items-center justify-between gap-4 pb-3 mb-7 border-b border-[#DCE9EA] dark:border-[#1E3E48] text-xs sm:text-sm font-semibold text-[#0B6E7A] dark:text-[#7AD7DC]">
            <span>{runningHeaderStart}</span>
            <span className="tabular-nums">{runningHeaderEnd}</span>
          </div>
        )}

        {children}

        {(runningFooterStart || runningFooterEnd) && (
          <div className="mt-10 pt-3 border-t border-[#DCE9EA] dark:border-[#1E3E48] flex items-center justify-between gap-4 text-xs sm:text-sm font-medium text-[#274F57] dark:text-[#B4D3D8]">
            <span>{runningFooterStart}</span>
            <span aria-hidden="true" className="text-[#2CB1B8] dark:text-[#56C8CE]">
              ❖
            </span>
            <span className="tabular-nums">{runningFooterEnd}</span>
          </div>
        )}
      </div>
    </div>
  );
};
