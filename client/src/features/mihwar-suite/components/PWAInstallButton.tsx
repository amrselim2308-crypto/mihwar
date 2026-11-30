import React, { useState } from 'react';
import { Download, MonitorSmartphone, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  className = '',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  // Only show when the app is NOT installed (hidden in standalone / installed mode)
  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowGuideModal(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        title="تثبيت تطبيق مِحور كتطبيق أصلي على جهازك"
        aria-label="تثبيت التطبيق"
        className={`inline-flex items-center gap-1.5 rounded-lg border border-[#2CB1B8] dark:border-[#56C8CE] bg-[#E5F7F8] dark:bg-[#12363F] text-[#084F5A] dark:text-[#7AD7DC] hover:bg-[#D2EFF1] dark:hover:bg-[#17444F] px-3 py-2 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B6E7A] ${className}`}
      >
        <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span className={compact ? 'hidden sm:inline' : ''}>تثبيت التطبيق</span>
      </button>

      {showGuideModal && (
        <div
          dir="rtl"
          role="dialog"
          aria-modal="true"
          aria-label="تثبيت تطبيق مِحور كتطبيق أصلي"
          className="fixed inset-0 z-50 bg-[#06242A]/65 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-[#FAF7F0] dark:bg-[#081418] rounded-2xl border border-[#CFE4E6] dark:border-[#1E404C] p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[#084F5A] dark:text-white">
                <Smartphone className="w-5 h-5 text-[#0B6E7A] dark:text-[#56C8CE]" />
                <h3 className="text-base sm:text-lg font-extrabold">
                  تثبيت تطبيق مِحور (Native App)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="إغلاق"
                className="w-8 h-8 rounded-lg border border-[#CFE4E6] dark:border-[#244954] inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="p-4 rounded-xl bg-white dark:bg-[#0E2027] border border-[#CFE4E6] dark:border-[#1B3A44] space-y-2 text-sm text-[#173038] dark:text-[#D5ECEE] leading-relaxed">
                <div className="flex items-center gap-2 font-extrabold text-[#084F5A] dark:text-white">
                  <Share className="w-4 h-4 text-[#0B6E7A] dark:text-[#56C8CE]" />
                  <span>التثبيت على الآيفون والآيباد (Safari)</span>
                </div>
                <ol className="list-decimal list-inside space-y-1.5">
                  <li>
                    اضغط على أيقونة <strong>المشاركة (Share ↑)</strong> في شريط Safari.
                  </li>
                  <li>
                    مرر للأسفل واختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.
                  </li>
                  <li>اضغط <strong>إضافة</strong> ليفتح التطبيق بأيقونة مستقلة بدون شريط متصفح.</li>
                </ol>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-white dark:bg-[#0E2027] border border-[#CFE4E6] dark:border-[#1B3A44] space-y-2 text-sm text-[#173038] dark:text-[#D5ECEE] leading-relaxed">
                <div className="flex items-center gap-2 font-extrabold text-[#084F5A] dark:text-white">
                  <MonitorSmartphone className="w-4 h-4 text-[#0B6E7A] dark:text-[#56C8CE]" />
                  <span>التثبيت على الأندرويد والكمبيوتر (Chrome / Edge)</span>
                </div>
                <p>
                  افتح رابط المنصة مباشرة في متصفح Chrome أو Edge خارج نافذة المعاينة، واضغط على{' '}
                  <strong>تثبيت التطبيق (Install App)</strong> من شريط العنوان أو قائمة المتصفح لتنزيله
                  كتطبيق مستقل يعمل بدون إنترنت.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="w-full py-2.5 rounded-xl bg-[#0B6E7A] text-white text-sm font-extrabold hover:bg-[#085964] cursor-pointer"
            >
              حسنًا، فهمت
            </button>
          </div>
        </div>
      )}
    </>
  );
};
