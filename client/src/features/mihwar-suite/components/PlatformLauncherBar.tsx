import React, { useState } from 'react';
import {
  BookOpen,
  Compass,
  GraduationCap,
  LayoutGrid,
  ShoppingBag,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { OfflineIndicator, PWAInstallBanner } from './PWAInstallBanner';

export type PlatformMode =
  | 'literary'
  | 'thanawiya'
  | 'engineering'
  | 'academy'
  | 'marketplace';

interface PlatformLauncherBarProps {
  currentMode: PlatformMode;
  onSwitchMode: (mode: PlatformMode) => void;
  onJumpToThanawiyaCountry?: (country: 'egypt' | 'ksa' | 'uae') => void;
  onJumpToAcademyTab?: (tab: 'courses' | 'b2b') => void;
  onJumpToMarketDivision?: (division: 'agritech' | 'students' | 'bundles') => void;
}

interface HubTileConfig {
  mode: PlatformMode;
  title: string;
  mobileShortTitle: string;
  subtitle: string;
  offerLine: string;
  isFreeOpen: boolean;
  Icon: React.ComponentType<{ className?: string }>;
  iconGradient: string;
  activeBorder: string;
  activeBg: string;
  offerTextClass: string;
}

const HUB_TILES: HubTileConfig[] = [
  {
    mode: 'literary',
    title: 'إصدارات مِحور',
    mobileShortTitle: 'إصدارات مِحور',
    subtitle: '7 كتب أصلية من إصدارات مِحور',
    offerLine: 'مفتوح المصدر · مجاني 100%',
    isFreeOpen: true,
    Icon: BookOpen,
    iconGradient: 'from-[#0B6E7A] to-[#2CB1B8]',
    activeBorder: 'border-[#0B6E7A] dark:border-[#56C8CE]',
    activeBg:
      'bg-gradient-to-b from-[#E5F7F8] to-[#FAF7F0] dark:from-[#12363F] dark:to-[#0E2027]',
    offerTextClass: 'text-[#047857] dark:text-[#6EE7B7]',
  },
  {
    mode: 'thanawiya',
    title: 'ملخصات الثانوية العامة',
    mobileShortTitle: 'الثانوية',
    subtitle: 'مصر · السعودية · الإمارات',
    offerLine: 'مجاني للطلبة · مراجعات نهائية',
    isFreeOpen: true,
    Icon: Sparkles,
    iconGradient: 'from-[#059669] to-[#10B981]',
    activeBorder: 'border-[#059669] dark:border-[#34D399]',
    activeBg:
      'bg-gradient-to-b from-[#ECFDF5] to-[#FAF7F0] dark:from-[#0F352A] dark:to-[#0E2027]',
    offerTextClass: 'text-[#047857] dark:text-[#6EE7B7]',
  },
  {
    mode: 'engineering',
    title: 'مِحور الهندسي · 10 Libraries',
    mobileShortTitle: 'الهندسي',
    subtitle: '30 درسًا + قوالب ومخططات',
    offerLine: 'المكتبة 01 + القوالب مجانًا',
    isFreeOpen: true,
    Icon: Compass,
    iconGradient: 'from-[#0284C7] to-[#38BDF8]',
    activeBorder: 'border-[#0284C7] dark:border-[#38BDF8]',
    activeBg:
      'bg-gradient-to-b from-[#E0F2FE] to-[#FAF7F0] dark:from-[#0F2F45] dark:to-[#0E2027]',
    offerTextClass: 'text-[#0369A1] dark:text-[#7DD3FC]',
  },
  {
    mode: 'academy',
    title: 'المنظومة التدريبية وعروض B2B',
    mobileShortTitle: 'الكورسات',
    subtitle: '60 كورس احترافي + شركات',
    offerLine: 'مسارات تأسيسية + عروض فرق',
    isFreeOpen: false,
    Icon: GraduationCap,
    iconGradient: 'from-[#B45309] to-[#F59E0B]',
    activeBorder: 'border-[#B45309] dark:border-[#FBBF24]',
    activeBg:
      'bg-gradient-to-b from-[#FEF3C7]/65 to-[#FAF7F0] dark:from-[#362712] dark:to-[#0E2027]',
    offerTextClass: 'text-[#92400E] dark:text-[#FCD34D]',
  },
  {
    mode: 'marketplace',
    title: 'سوق مِحور (الأجريتك والطلاب)',
    mobileShortTitle: 'السوق',
    subtitle: 'زراعة · أجهزة · طب وهندسة',
    offerLine: 'باقات الكلية الواحدة + اشتراكات',
    isFreeOpen: false,
    Icon: ShoppingBag,
    iconGradient: 'from-[#0F766E] to-[#14B8A6]',
    activeBorder: 'border-[#0F766E] dark:border-[#2DD4BF]',
    activeBg:
      'bg-gradient-to-b from-[#CCFBF1]/70 to-[#FAF7F0] dark:from-[#0F3936] dark:to-[#0E2027]',
    offerTextClass: 'text-[#0F766E] dark:text-[#5EEAD4]',
  },
];

const CONTEXT_OFFERS: Record<
  PlatformMode,
  { label: string; headline: string; ctaLabel: string; targetMode: PlatformMode }
> = {
  literary: {
    label: 'مفتوح المصدر · مجاني للجميع',
    headline:
      'كل الكتب السبعة متاحة للقراءة الكاملة وتحميل PDF المطبعة مجانًا — وتسوق الآن أنظمة الزراعة المائية والأسماك من سوق مِحور!',
    ctaLabel: 'افتح سوق الأجريتك والطلاب',
    targetMode: 'marketplace',
  },
  thanawiya: {
    label: 'مجاني للطلبة · مصر والسعودية والإمارات',
    headline:
      'مراجعة ليلة الامتحان، القوانين الذهبية، وأهم فخاخ الأسئلة مجانًا — واستعرض حقائب الأدوات العلمية وباقات الكلية في السوق.',
    ctaLabel: 'أدوات الثانوية والكليات',
    targetMode: 'marketplace',
  },
  engineering: {
    label: 'مفتوح المصدر · المكتبة الهندسية 01',
    headline:
      'كتاب المكتب الفني الأول (30 درسًا) وقوالب Excel وQC مفتوحة مجانًا — ووفّر أدوات الهندسة وأجهزة قياس التربة والمياه من السوق.',
    ctaLabel: 'عدد الهندسة وأجهزة القياس',
    targetMode: 'marketplace',
  },
  academy: {
    label: 'عروض خاصة للفرق والأفراد',
    headline:
      'خطط تأهيل متكاملة من 60 كورسًا — واحصل على اشتراك مِحور بلس المدمج مع خصم 20% على كل أجهزة الأجريتك وأدوات الكليات.',
    ctaLabel: 'باقات الاشتراكات + المتجر',
    targetMode: 'marketplace',
  },
  marketplace: {
    label: 'سوق مِحور · أجريتك، زراعة منزلية، وطلاب الطب والهندسة',
    headline:
      'أجهزة قياس pH/EC والتربة NPK، بذور نادرة، استزراع سمكي، وأدوات شمعية وهندسية مع خصم مجموعات الكلية الواحدة والاشتراكات.',
    ctaLabel: 'تصفّح الكتب المجانية (7)',
    targetMode: 'literary',
  },
};

export const PlatformLauncherBar: React.FC<PlatformLauncherBarProps> = ({
  currentMode,
  onSwitchMode,
  onJumpToThanawiyaCountry,
  onJumpToAcademyTab,
  onJumpToMarketDivision,
}) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const activeOffer = CONTEXT_OFFERS[currentMode];

  const handleTileClick = (mode: PlatformMode) => {
    onSwitchMode(mode);
    setIsDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <PWAInstallBanner />
      <OfflineIndicator />
      <div
        dir="rtl"
        className="no-print border-b border-[#D5E6E7] dark:border-[#1B3A44] bg-[#F3F8F8] dark:bg-[#0B1B21]"
      >
      {/* DESKTOP: Full-Width Side-by-Side Colored Icon Hub Grid */}
      <div className="hidden md:block max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 space-y-3">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {HUB_TILES.map((tile) => {
            const isActive = currentMode === tile.mode;
            const Icon = tile.Icon;
            return (
              <button
                key={tile.mode}
                type="button"
                onClick={() => handleTileClick(tile.mode)}
                className={`group text-right p-3 rounded-xl border-2 transition-all duration-150 cursor-pointer flex items-center gap-3 ${
                  isActive
                    ? `${tile.activeBg} ${tile.activeBorder} shadow-sm`
                    : 'bg-white dark:bg-[#0E2027] border-[#DCEBEB] dark:border-[#1B3A44] hover:border-[#2CB1B8] hover:shadow-xs'
                }`}
              >
                <span
                  className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${tile.iconGradient} text-white inline-flex items-center justify-center shrink-0 shadow-xs transition-transform duration-150 group-hover:scale-105`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="text-xs lg:text-sm font-extrabold text-[#084F5A] dark:text-white leading-snug truncate">
                    {tile.title}
                  </div>
                  <div className="text-xs font-medium text-[#35565E] dark:text-[#B4D3D8] truncate">
                    {tile.subtitle}
                  </div>
                  <div
                    className={`text-xs font-extrabold leading-tight truncate ${tile.offerTextClass}`}
                  >
                    {tile.isFreeOpen ? `★ ${tile.offerLine}` : `◆ ${tile.offerLine}`}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Distinct Context Offer & Free Highlight Ribbon */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-white/90 dark:bg-[#0E2027] border border-[#CFE4E6] dark:border-[#1E404C]">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#047857] dark:text-[#6EE7B7] bg-[#ECFDF5] dark:bg-[#0F352A] px-2.5 py-1 rounded-md border border-[#A7F3D0] dark:border-[#1E6B52] shrink-0">
              <Tag className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{activeOffer.label}</span>
            </span>
            <p className="text-xs sm:text-sm font-medium text-[#173038] dark:text-[#D5ECEE]">
              {activeOffer.headline}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {currentMode === 'thanawiya' && onJumpToThanawiyaCountry && (
              <div className="flex items-center gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => onJumpToThanawiyaCountry('egypt')}
                  className="px-2.5 py-1 rounded-md bg-[#E3F5F6] dark:bg-[#13333D] text-[#084F5A] dark:text-[#7AD7DC] font-bold hover:bg-[#CBECEF] cursor-pointer"
                >
                  مصر
                </button>
                <button
                  type="button"
                  onClick={() => onJumpToThanawiyaCountry('ksa')}
                  className="px-2.5 py-1 rounded-md bg-[#ECFDF5] dark:bg-[#0F352A] text-[#047857] dark:text-[#6EE7B7] font-bold hover:bg-[#D1FAE5] cursor-pointer"
                >
                  السعودية
                </button>
                <button
                  type="button"
                  onClick={() => onJumpToThanawiyaCountry('uae')}
                  className="px-2.5 py-1 rounded-md bg-[#FAF6EC] dark:bg-[#23251D] text-[#8E6F3E] dark:text-[#DEC28F] font-bold hover:bg-[#F1E7D2] cursor-pointer"
                >
                  الإمارات
                </button>
              </div>
            )}
            {currentMode === 'academy' && onJumpToAcademyTab && (
              <button
                type="button"
                onClick={() => onJumpToAcademyTab('b2b')}
                className="px-3 py-1.5 rounded-lg bg-[#FEF3C7] dark:bg-[#362712] text-[#92400E] dark:text-[#FCD34D] text-xs font-bold hover:opacity-90 cursor-pointer whitespace-nowrap"
              >
                عروض الشركات B2B
              </button>
            )}
            {currentMode === 'marketplace' && onJumpToMarketDivision && (
              <div className="flex items-center gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => onJumpToMarketDivision('agritech')}
                  className="px-2.5 py-1 rounded-md bg-[#ECFDF5] dark:bg-[#0F352A] text-[#047857] dark:text-[#6EE7B7] font-bold hover:bg-[#D1FAE5] cursor-pointer"
                >
                  سوق الأجريتك
                </button>
                <button
                  type="button"
                  onClick={() => onJumpToMarketDivision('students')}
                  className="px-2.5 py-1 rounded-md bg-[#E0F2FE] dark:bg-[#0F2F45] text-[#0369A1] dark:text-[#7DD3FC] font-bold hover:bg-[#BAE6FD] cursor-pointer"
                >
                  أدوات الطلاب والطب
                </button>
                <button
                  type="button"
                  onClick={() => onJumpToMarketDivision('bundles')}
                  className="px-2.5 py-1 rounded-md bg-[#FEF3C7] dark:bg-[#362712] text-[#92400E] dark:text-[#FCD34D] font-bold hover:opacity-90 cursor-pointer"
                >
                  باقات الكليات
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => handleTileClick(activeOffer.targetMode)}
              className="px-3.5 py-1.5 rounded-lg bg-[#0B6E7A] text-white text-xs sm:text-sm font-bold hover:bg-[#085964] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {activeOffer.ctaLabel}
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE: Phone App-Launcher Home Grid + App Drawer Trigger ("نظام الأبس") */}
      <div className="md:hidden px-3 py-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs font-bold text-[#084F5A] dark:text-[#7AD7DC]">
            أقسام منصة مِحور (تصفّح سريع)
          </div>
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl bg-gradient-to-l from-[#0B6E7A] to-[#1D9BA6] text-white text-xs font-bold shadow-xs cursor-pointer"
          >
            <LayoutGrid className="w-4 h-4" aria-hidden="true" />
            <span>قائمة التطبيقات</span>
          </button>
        </div>

        {/* 5 Phone-Style Squircle App Icons Row */}
        <div className="grid grid-cols-5 gap-1.5">
          {HUB_TILES.map((tile) => {
            const isActive = currentMode === tile.mode;
            const Icon = tile.Icon;
            return (
              <button
                key={tile.mode}
                type="button"
                onClick={() => handleTileClick(tile.mode)}
                className={`flex flex-col items-center text-center p-1.5 rounded-2xl border transition-all cursor-pointer min-h-[44px] ${
                  isActive
                    ? 'bg-white dark:bg-[#0E2027] border-[#0B6E7A] dark:border-[#56C8CE] shadow-sm'
                    : 'bg-white/75 dark:bg-[#0E2027]/75 border-[#DCEBEB] dark:border-[#1B3A44]'
                }`}
              >
                <span
                  className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${tile.iconGradient} text-white inline-flex items-center justify-center shadow-xs mb-1`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="text-xs font-bold text-[#084F5A] dark:text-white leading-tight truncate w-full">
                  {tile.mobileShortTitle}
                </span>
                <span
                  className={`mt-0.5 text-xs font-extrabold leading-none ${
                    tile.isFreeOpen
                      ? 'text-[#047857] dark:text-[#6EE7B7]'
                      : 'text-[#92400E] dark:text-[#FCD34D]'
                  }`}
                >
                  {tile.isFreeOpen ? 'مجاني' : 'عروض'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* MOBILE APP LAUNCHER DRAWER ("قائمة التطبيقات") */}
      {isDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="قائمة تطبيقات منصة مِحور"
          className="md:hidden fixed inset-0 z-50 bg-[#06242A]/60 backdrop-blur-xs flex items-end sm:items-center justify-center"
        >
          <div className="w-full bg-[#FAF7F0] dark:bg-[#081418] rounded-t-3xl border-t border-[#CFE4E6] dark:border-[#1B3A44] p-5 pb-8 space-y-5 max-h-[88vh] overflow-y-auto shadow-2xl">
            <div className="w-12 h-1.5 rounded-full bg-[#C4DCDF] dark:bg-[#234853] mx-auto" />

            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-[#084F5A] dark:text-white">
                  تطبيقات ومنصات مِحور
                </h2>
                <p className="text-sm text-[#35565E] dark:text-[#B4D3D8]">
                  اختر القسم للانتقال المباشر — الموارد المفتوحة مميزة باللون الأخضر
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                aria-label="إغلاق قائمة التطبيقات"
                className="w-11 h-11 rounded-2xl bg-white dark:bg-[#0E2027] border border-[#CFE4E6] dark:border-[#1E404C] text-[#084F5A] dark:text-white inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {HUB_TILES.map((tile) => {
                const isActive = currentMode === tile.mode;
                const Icon = tile.Icon;
                return (
                  <button
                    key={tile.mode}
                    type="button"
                    onClick={() => handleTileClick(tile.mode)}
                    className={`text-right p-4 rounded-2xl border-2 flex flex-col justify-between gap-3 cursor-pointer min-h-[140px] ${
                      isActive
                        ? `${tile.activeBg} ${tile.activeBorder} shadow-sm`
                        : 'bg-white dark:bg-[#0E2027] border-[#DCEBEB] dark:border-[#1B3A44]'
                    }`}
                  >
                    <span
                      className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${tile.iconGradient} text-white inline-flex items-center justify-center shadow-sm`}
                    >
                      <Icon className="w-7 h-7" aria-hidden="true" />
                    </span>
                    <div className="space-y-1">
                      <div className="text-sm font-extrabold text-[#084F5A] dark:text-white leading-snug">
                        {tile.title}
                      </div>
                      <div className="text-xs font-medium text-[#35565E] dark:text-[#B4D3D8]">
                        {tile.subtitle}
                      </div>
                      <div
                        className={`text-xs font-extrabold pt-1 ${tile.offerTextClass}`}
                      >
                        {tile.offerLine}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Quick Store Shortcuts */}
            <div className="p-4 rounded-2xl bg-[#E6F7F7] dark:bg-[#0F3536] border border-[#99E2D8] dark:border-[#1E6B64] space-y-2">
              <div className="text-sm font-extrabold text-[#0F766E] dark:text-[#5EEAD4]">
                دخول سريع — أقسام سوق مِحور (أجريتك والطلاب)
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ['agritech', 'سوق الأجريتك'],
                    ['students', 'طلاب وطب'],
                    ['bundles', 'باقات الكليات'],
                  ] as const
                ).map(([divKey, label]) => (
                  <button
                    key={divKey}
                    type="button"
                    onClick={() => {
                      onSwitchMode('marketplace');
                      onJumpToMarketDivision?.(divKey);
                      setIsDrawerOpen(false);
                    }}
                    className="py-2.5 px-2 rounded-xl bg-white dark:bg-[#0E2027] text-[#084F5A] dark:text-white text-xs sm:text-sm font-bold border border-[#99E2D8] dark:border-[#1E6B64] cursor-pointer"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Thanawiya Shortcuts */}
            <div className="p-4 rounded-2xl bg-[#ECFDF5] dark:bg-[#0F352A] border border-[#A7F3D0] dark:border-[#1E6B52] space-y-2">
              <div className="text-sm font-extrabold text-[#047857] dark:text-[#6EE7B7]">
                دخول سريع — ملخصات الثانوية العامة (مجانًا)
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ['egypt', 'مصر'],
                    ['ksa', 'السعودية'],
                    ['uae', 'الإمارات'],
                  ] as const
                ).map(([countryKey, label]) => (
                  <button
                    key={countryKey}
                    type="button"
                    onClick={() => {
                      onSwitchMode('thanawiya');
                      onJumpToThanawiyaCountry?.(countryKey);
                      setIsDrawerOpen(false);
                    }}
                    className="py-2.5 px-3 rounded-xl bg-white dark:bg-[#0E2027] text-[#084F5A] dark:text-white text-sm font-bold border border-[#A7F3D0] dark:border-[#1E6B52] cursor-pointer"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
    </>
  );
};
