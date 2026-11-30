import book1CoverArtImg from '../assets/images/book1_cover_art_1795994823471.jpg';
import book2CoverArtImg from '../assets/images/book2_cover_art_1795994824681.jpg';
import book3CoverArtImg from '../assets/images/book3_cover_art_1795994824560.jpg';
import book4CoverArtImg from '../assets/images/book4_cover_art_1795994825393.jpg';
import book5CoverArtImg from '../assets/images/book5_cover_art_1795994825968.jpg';
import book6CoverArtImg from '../assets/images/book6_cover_art_1795994826698.jpg';
import book7CoverGreenhouseImg from '../assets/images/book7_cover_greenhouse_1795991394048.jpg';
import {
  APPENDICES,
  BOOK_META,
  BookUnit,
  CHAPTERS,
  COVER_META,
  EXTENDED_REFLECTIONS,
  PATH_READINGS,
  PDF_ORIGINAL_URL,
  PREFACE,
  PRINT_BOOK_PDF_URL,
} from './bookData';
import {
  BOOK2_ALL_UNITS,
  BOOK2_APPENDICES,
  BOOK2_CHAPTERS,
  BOOK2_COVER_META,
  BOOK2_EXTENDED_REFLECTIONS,
  BOOK2_PREFACE,
  BOOK2_PRINT_PDF_URL,
} from './book2Data';
import {
  BOOK3_ALL_UNITS,
  BOOK3_APPENDICES,
  BOOK3_CHAPTERS,
  BOOK3_COVER_META,
  BOOK3_EXTENDED_REFLECTIONS,
  BOOK3_PREFACE,
  BOOK3_PRINT_PDF_URL,
} from './book3Data';
import {
  BOOK4_ALL_UNITS,
  BOOK4_APPENDICES,
  BOOK4_CHAPTERS,
  BOOK4_COVER_META,
  BOOK4_EXTENDED_REFLECTIONS,
  BOOK4_PREFACE,
  BOOK4_PRINT_PDF_URL,
} from './book4Data';
import {
  BOOK5_ALL_UNITS,
  BOOK5_APPENDICES,
  BOOK5_CHAPTERS,
  BOOK5_COVER_META,
  BOOK5_EXTENDED_REFLECTIONS,
  BOOK5_PREFACE,
  BOOK5_PRINT_PDF_URL,
} from './book5Data';
import {
  DEDICATION_ALL_UNITS,
  DEDICATION_APPENDICES,
  DEDICATION_CHAPTERS,
  DEDICATION_COVER_META,
  DEDICATION_PREFACE,
  DEDICATION_PRINT_PDF_URL,
  DEDICATION_REFLECTIONS,
} from './dedicationWifeData';
import {
  BOOK7_ALL_UNITS,
  BOOK7_APPENDICES,
  BOOK7_CHAPTERS,
  BOOK7_COVER_META,
  BOOK7_PREFACE,
  BOOK7_PRINT_PDF_URL,
  BOOK7_REFLECTIONS,
} from './book7Data';

export type BookId = 'book1' | 'book2' | 'book3' | 'book4' | 'book5' | 'book6' | 'book7';

export interface BookVolume {
  id: BookId;
  bookNumberLabel: string;
  series: string;
  platform: string;
  title: string;
  subtitle: string;
  author: string;
  edition: string;
  editionNote: string;
  nextBookTitle: string;
  coverImage: string;
  coverAlt: string;
  printPdfUrl: string;
  printPdfDownloadName: string;
  originalPdfUrl?: string;
  preface: {
    id: string;
    title: string;
    paragraphs: string[];
  };
  chapters: BookUnit[];
  appendices: BookUnit[];
  reflections: BookUnit[];
  allUnits: BookUnit[];
  secondarySummaryLabel: string;
  footerPageHint: string;
}

export const BOOK_VOLUMES: Record<BookId, BookVolume> = {
  book1: {
    id: 'book1',
    bookNumberLabel: 'الكتاب الأول',
    series: COVER_META.series,
    platform: COVER_META.platform,
    title: COVER_META.title,
    subtitle: COVER_META.subtitle,
    author: COVER_META.author,
    edition: BOOK_META.edition,
    editionNote: `${BOOK_META.title} · ${BOOK_META.edition}`,
    nextBookTitle: BOOK_META.nextBookTitle,
    coverImage: book1CoverArtImg,
    coverAlt: 'غلاف كتاب على حافة البديهي — طلمبة نحاسية على رمال صافية وأفق بحري هادئ',
    printPdfUrl: PRINT_BOOK_PDF_URL,
    printPdfDownloadName: 'على-حافة-البديهي-نسخة-المطبعة.pdf',
    originalPdfUrl: PDF_ORIGINAL_URL,
    preface: PREFACE,
    chapters: CHAPTERS,
    appendices: APPENDICES,
    reflections: [...EXTENDED_REFLECTIONS, ...PATH_READINGS],
    allUnits: [
      ...CHAPTERS,
      ...APPENDICES,
      ...EXTENDED_REFLECTIONS,
      ...PATH_READINGS,
    ],
    secondarySummaryLabel:
      'ثمانية فصول · أربعة ملاحق · تأملات موسعة · سبع قراءات ختامية',
    footerPageHint: '80 صفحة للطباعة',
  },
  book2: {
    id: 'book2',
    bookNumberLabel: BOOK2_COVER_META.bookNumber,
    series: BOOK2_COVER_META.series,
    platform: BOOK2_COVER_META.platform,
    title: BOOK2_COVER_META.title,
    subtitle: BOOK2_COVER_META.subtitle,
    author: BOOK2_COVER_META.author,
    edition: BOOK2_COVER_META.edition,
    editionNote: `${BOOK2_COVER_META.bookNumber} · ${BOOK2_COVER_META.edition}`,
    nextBookTitle: BOOK2_COVER_META.nextBookTitle,
    coverImage: book2CoverArtImg,
    coverAlt: 'غلاف كتاب أقنعة في ميزان الطريق — ميزان نحاسي على رمال شاطئية وطريق مفتوح',
    printPdfUrl: BOOK2_PRINT_PDF_URL,
    printPdfDownloadName: 'أقنعة-في-ميزان-الطريق-نسخة-المطبعة.pdf',
    preface: BOOK2_PREFACE,
    chapters: BOOK2_CHAPTERS,
    appendices: BOOK2_APPENDICES,
    reflections: BOOK2_EXTENDED_REFLECTIONS,
    allUnits: BOOK2_ALL_UNITS,
    secondarySummaryLabel: 'ثمانية فصول · ملحقان تأمليان · تأملات موسعة',
    footerPageHint: 'نسخة المطبعة الكاملة',
  },
  book3: {
    id: 'book3',
    bookNumberLabel: BOOK3_COVER_META.bookNumber,
    series: BOOK3_COVER_META.series,
    platform: BOOK3_COVER_META.platform,
    title: BOOK3_COVER_META.title,
    subtitle: BOOK3_COVER_META.subtitle,
    author: BOOK3_COVER_META.author,
    edition: BOOK3_COVER_META.edition,
    editionNote: `${BOOK3_COVER_META.bookNumber} · ${BOOK3_COVER_META.edition}`,
    nextBookTitle: BOOK3_COVER_META.nextBookTitle,
    coverImage: book3CoverArtImg,
    coverAlt: 'غلاف كتاب المعادلة والماسورة — صمام هيدروليكي ومجرى مياه تركوازي وأدوات هندسية',
    printPdfUrl: BOOK3_PRINT_PDF_URL,
    printPdfDownloadName: 'المعادلة-والماسورة-نسخة-المطبعة.pdf',
    preface: BOOK3_PREFACE,
    chapters: BOOK3_CHAPTERS,
    appendices: BOOK3_APPENDICES,
    reflections: BOOK3_EXTENDED_REFLECTIONS,
    allUnits: BOOK3_ALL_UNITS,
    secondarySummaryLabel:
      'عشرة فصول · ثلاثة ملاحق تطبيقية · تأملات موسعة · أربع قراءات ختامية',
    footerPageHint: '62 صفحة للطباعة',
  },
  book4: {
    id: 'book4',
    bookNumberLabel: BOOK4_COVER_META.bookNumber,
    series: BOOK4_COVER_META.series,
    platform: BOOK4_COVER_META.platform,
    title: BOOK4_COVER_META.title,
    subtitle: BOOK4_COVER_META.subtitle,
    author: BOOK4_COVER_META.author,
    edition: BOOK4_COVER_META.edition,
    editionNote: `${BOOK4_COVER_META.bookNumber} · ${BOOK4_COVER_META.edition}`,
    nextBookTitle: BOOK4_COVER_META.nextBookTitle,
    coverImage: book4CoverArtImg,
    coverAlt: 'غلاف كتاب خرائط القرار في زمن الضباب — بوصلة ملاحية فوق خرائط بحرية وضباب هادئ',
    printPdfUrl: BOOK4_PRINT_PDF_URL,
    printPdfDownloadName: 'خرائط-القرار-في-زمن-الضباب-نسخة-المطبعة.pdf',
    preface: BOOK4_PREFACE,
    chapters: BOOK4_CHAPTERS,
    appendices: BOOK4_APPENDICES,
    reflections: BOOK4_EXTENDED_REFLECTIONS,
    allUnits: BOOK4_ALL_UNITS,
    secondarySummaryLabel:
      'ستة فصول · بطاقة الكتاب · ثلاثة ملاحق تطبيقية · تأملات موسعة · قراءات ختامية',
    footerPageHint: '62 صفحة للطباعة',
  },
  book5: {
    id: 'book5',
    bookNumberLabel: BOOK5_COVER_META.bookNumber,
    series: BOOK5_COVER_META.series,
    platform: BOOK5_COVER_META.platform,
    title: BOOK5_COVER_META.title,
    subtitle: BOOK5_COVER_META.subtitle,
    author: BOOK5_COVER_META.author,
    edition: BOOK5_COVER_META.edition,
    editionNote: `${BOOK5_COVER_META.bookNumber} · ${BOOK5_COVER_META.edition}`,
    nextBookTitle: BOOK5_COVER_META.nextBookTitle,
    coverImage: book5CoverArtImg,
    coverAlt: 'غلاف كتاب ما يتبقى حين تهدأ العاصفة — أمواج بحر تركوازية هادئة تلتقي برمال المالديف',
    printPdfUrl: BOOK5_PRINT_PDF_URL,
    printPdfDownloadName: 'ما-يتبقى-حين-تهدأ-العاصفة-نسخة-المطبعة.pdf',
    preface: BOOK5_PREFACE,
    chapters: BOOK5_CHAPTERS,
    appendices: BOOK5_APPENDICES,
    reflections: BOOK5_EXTENDED_REFLECTIONS,
    allUnits: BOOK5_ALL_UNITS,
    secondarySummaryLabel:
      'ستة فصول · بطاقة الكتاب · ثلاثة ملاحق تطبيقية · تأملات موسعة · قراءات ختام الخماسية',
    footerPageHint: '61 صفحة للطباعة',
  },
  book6: {
    id: 'book6',
    bookNumberLabel: DEDICATION_COVER_META.bookNumber,
    series: DEDICATION_COVER_META.series,
    platform: DEDICATION_COVER_META.platform,
    title: DEDICATION_COVER_META.title,
    subtitle: DEDICATION_COVER_META.subtitle,
    author: DEDICATION_COVER_META.author,
    edition: DEDICATION_COVER_META.edition,
    editionNote: `${DEDICATION_COVER_META.bookNumber} · ${DEDICATION_COVER_META.edition}`,
    nextBookTitle: DEDICATION_COVER_META.nextBookTitle,
    coverImage: book6CoverArtImg,
    coverAlt: 'غلاف كتاب المرأة التي لم تكن تعرف أنها تبني شيئًا — دفتر كتاني وغصن زيتون وإناء زجاجي تركوازي',
    printPdfUrl: DEDICATION_PRINT_PDF_URL,
    printPdfDownloadName: 'المرأة-التي-لم تكن-تعرف-أنها-تبني-شيئا-نسخة-المطبعة.pdf',
    preface: DEDICATION_PREFACE,
    chapters: DEDICATION_CHAPTERS,
    appendices: DEDICATION_APPENDICES,
    reflections: DEDICATION_REFLECTIONS,
    allUnits: DEDICATION_ALL_UNITS,
    secondarySummaryLabel:
      'أربعة تأملات كبرى · ملحق توثيقي · تأمل ختامي',
    footerPageHint: 'إصدار خاص للطباعة',
  },
  book7: {
    id: 'book7',
    bookNumberLabel: BOOK7_COVER_META.bookNumber,
    series: BOOK7_COVER_META.series,
    platform: BOOK7_COVER_META.platform,
    title: BOOK7_COVER_META.title,
    subtitle: BOOK7_COVER_META.subtitle,
    author: BOOK7_COVER_META.author,
    edition: BOOK7_COVER_META.edition,
    editionNote: `${BOOK7_COVER_META.bookNumber} · ${BOOK7_COVER_META.edition}`,
    nextBookTitle: BOOK7_COVER_META.nextBookTitle,
    coverImage: book7CoverGreenhouseImg,
    coverAlt: 'غلاف كتاب الزراعة التي أعرفها — صوبة زراعية حديثة متعددة الأقواس',
    printPdfUrl: BOOK7_PRINT_PDF_URL,
    printPdfDownloadName: 'الزراعة-التي-أعرفها-نسخة-المطبعة.pdf',
    preface: BOOK7_PREFACE,
    chapters: BOOK7_CHAPTERS,
    appendices: BOOK7_APPENDICES,
    reflections: BOOK7_REFLECTIONS,
    allUnits: BOOK7_ALL_UNITS,
    secondarySummaryLabel:
      'ثلاثة عشر فصلًا · ملاحق وقوائم فحص · مسرد المصطلحات',
    footerPageHint: '78 صفحة للطباعة والهندسة',
  },
};
