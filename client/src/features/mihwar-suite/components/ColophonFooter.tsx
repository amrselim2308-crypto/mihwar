import React from 'react';
import { ArrowUp, FileDown, ListTree } from 'lucide-react';
import { BookVolume } from '../data/booksRegistry';
import { MihwarBrandIcon } from './MihwarBrandIcon';

interface ColophonFooterProps {
  volume: BookVolume;
}

export const ColophonFooter: React.FC<ColophonFooterProps> = ({ volume }) => {
  return (
    <footer
      id="colophon"
      className="no-print scroll-mt-20 border-t border-[#D5E6E7] dark:border-[#1B3A44] bg-[#F4F8F8] dark:bg-[#0B1B21]"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-2.5 mb-2">
              <MihwarBrandIcon className="w-7 h-7" />
              <p className="text-xs font-semibold text-[#0B6E7A] dark:text-[#56C8CE]">
                {volume.series} · {volume.platform}
              </p>
            </div>
            <h2 className="font-editorial font-bold text-2xl text-[#084F5A] dark:text-[#E5F2F3]">
              {volume.bookNumberLabel}: {volume.title}
            </h2>
            <p className="text-sm text-[#3F636B] dark:text-[#9FC2C7] leading-relaxed">
              تأليف {volume.author} · {volume.edition} · يليه {volume.nextBookTitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-medium">
            <a
              href="#top"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#122932] border border-[#CFE4E6] dark:border-[#214550] text-[#0B6E7A] dark:text-[#7AD7DC] hover:border-[#2CB1B8] transition-colors whitespace-nowrap"
            >
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>الأعلى</span>
            </a>
            <a
              href="#toc"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#122932] border border-[#CFE4E6] dark:border-[#214550] text-[#0B6E7A] dark:text-[#7AD7DC] hover:border-[#2CB1B8] transition-colors whitespace-nowrap"
            >
              <ListTree className="w-3.5 h-3.5" aria-hidden="true" />
              <span>الفهرس</span>
            </a>
            <a
              href={volume.printPdfUrl}
              download={volume.printPdfDownloadName}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B6E7A] text-white hover:bg-[#085964] transition-colors whitespace-nowrap"
            >
              <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>نسخة PDF</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
