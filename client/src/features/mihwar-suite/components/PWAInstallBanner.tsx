import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileDown,
  MonitorSmartphone,
  Share,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { MihwarBrandIcon } from './MihwarBrandIcon';

type ModalTab = 'install' | 'playstore';

const DISMISS_KEY = 'mihwar_pwa_banner_dismissed';

export const PWAInstallBanner: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [isDismissed, setIsDismissed] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<ModalTab>('install');
  const [packageName, setPackageName] = useState('com.mihwar.education');
  const [sha256Fingerprint, setSha256Fingerprint] = useState('');
  const [copiedAssetLinks, setCopiedAssetLinks] = useState(false);

  const generatedAssetLinksJson = useMemo(() => {
    const cleanPkg = packageName.trim() || 'com.mihwar.education';
    const cleanSha =
      sha256Fingerprint.trim() ||
      'AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99:AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99';
    return JSON.stringify(
      [
        {
          relation: ['delegate_permission/common.handle_all_urls'],
          target: {
            namespace: 'android_app',
            package_name: cleanPkg,
            sha256_cert_fingerprints: [cleanSha],
          },
        },
      ],
      null,
      2
    );
  }, [packageName, sha256Fingerprint]);

  if (isInstalled) {
    return null;
  }

  const handlePrimaryInstallClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setModalTab('install');
    setIsModalOpen(true);
  };

  const handleDismiss = () => {
    setIsDismissed(true);
    try {
      window.sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  };

  const handleCopyAssetLinks = async () => {
    try {
      await navigator.clipboard.writeText(generatedAssetLinksJson);
      setCopiedAssetLinks(true);
      window.setTimeout(() => setCopiedAssetLinks(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDownloadAssetLinks = () => {
    const blob = new Blob([generatedAssetLinksJson], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'assetlinks.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      {!isDismissed && (
        <div
          dir="rtl"
          className="no-print border-b border-[#B9E2E4] dark:border-[#1E4752] bg-gradient-to-l from-[#0B6E7A] via-[#0E7D8A] to-[#1796A2] text-white"
        >
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <MihwarBrandIcon className="w-9 h-9 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold leading-snug">
                  تطبيق منصة مِحور الرسمي (أندرويد · آيفون · كمبيوتر · متوافق مع Google Play)
                </div>
                <p className="text-xs text-[#E3F7F8] truncate">
                  نزّل التطبيق الآن على جهازك لتصفّح الكتب، ملخصات الثانوية، والسوق بسرعة وبدون إنترنت
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handlePrimaryInstallClick}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FAF7F0] text-[#084F5A] hover:bg-white text-xs sm:text-sm font-extrabold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>
                  {isInstallable ? 'تثبيت التطبيق الآن' : 'نزّل التطبيق الآن'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setModalTab('playstore');
                  setIsModalOpen(true);
                }}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Smartphone className="w-4 h-4" aria-hidden="true" />
                <span>دليل Google Play</span>
              </button>

              <button
                type="button"
                onClick={handleDismiss}
                aria-label="إخفاء شريط تحميل التطبيق"
                className="w-8 h-8 rounded-lg text-white/80 hover:text-white hover:bg-white/15 inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Install & Google Play Publishing Guide Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="تحميل وتثبيت تطبيق منصة مِحور"
          className="fixed inset-0 z-50 bg-[#06242A]/65 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-2xl bg-[#FAF7F0] dark:bg-[#081418] rounded-2xl border border-[#CFE4E6] dark:border-[#1E404C] overflow-hidden max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#D5E6E7] dark:border-[#1B3A44] bg-white dark:bg-[#0E2027]">
              <div className="flex items-center gap-2.5">
                <MihwarBrandIcon className="w-8 h-8" />
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-[#084F5A] dark:text-white">
                    تطبيق منصة مِحور (PWA &amp; Google Play)
                  </h2>
                  <p className="text-xs text-[#35565E] dark:text-[#9FC2C7]">
                    مرتبط مباشرة بنطاق المنصة — يعمل على الهاتف والكمبيوتر ومتاح للنشر على المتجر
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="إغلاق نافذة التحميل"
                className="w-9 h-9 rounded-lg border border-[#CFE4E6] dark:border-[#244954] inline-flex items-center justify-center text-[#084F5A] dark:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="px-5 pt-4 flex items-center gap-2 border-b border-[#DCEBEB] dark:border-[#1B3A44] bg-[#F3F8F8] dark:bg-[#0B1B21]">
              <button
                type="button"
                onClick={() => setModalTab('install')}
                className={`px-4 py-2.5 text-xs sm:text-sm font-extrabold border-b-2 transition-colors cursor-pointer ${
                  modalTab === 'install'
                    ? 'border-[#0B6E7A] text-[#0B6E7A] dark:border-[#56C8CE] dark:text-[#56C8CE]'
                    : 'border-transparent text-[#35565E] dark:text-[#9FC2C7]'
                }`}
              >
                1. تثبيت فوري للزوار (أندرويد · آيفون · كمبيوتر)
              </button>
              <button
                type="button"
                onClick={() => setModalTab('playstore')}
                className={`px-4 py-2.5 text-xs sm:text-sm font-extrabold border-b-2 transition-colors cursor-pointer ${
                  modalTab === 'playstore'
                    ? 'border-[#0B6E7A] text-[#0B6E7A] dark:border-[#56C8CE] dark:text-[#56C8CE]'
                    : 'border-transparent text-[#35565E] dark:text-[#9FC2C7]'
                }`}
              >
                2. الرفع على Google Play (ملف AAB / APK)
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              {modalTab === 'install' ? (
                <div className="space-y-4">
                  {isInstallable && (
                    <div className="p-4 rounded-xl bg-[#ECFDF5] dark:bg-[#0F352A] border border-[#6EE7B7] dark:border-[#1E6B52] flex flex-wrap items-center justify-between gap-3">
                      <div className="text-sm font-bold text-[#064E3B] dark:text-[#CBE6DC]">
                        جهازك يدعم التثبيت الفوري بضغطة واحدة الآن:
                      </div>
                      <button
                        type="button"
                        onClick={install}
                        className="px-4 py-2 rounded-lg bg-[#059669] text-white text-sm font-extrabold hover:bg-[#047857] cursor-pointer"
                      >
                        تثبيت التطبيق الآن
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Android / Chrome / Desktop */}
                    <div className="p-4 rounded-xl bg-white dark:bg-[#0E2027] border border-[#CFE4E6] dark:border-[#1B3A44] space-y-2">
                      <div className="flex items-center gap-2 text-sm font-extrabold text-[#084F5A] dark:text-white">
                        <MonitorSmartphone className="w-4 h-4 text-[#0B6E7A] dark:text-[#56C8CE]" />
                        <span>أندرويد (Chrome) والكمبيوتر</span>
                      </div>
                      <ol className="space-y-1.5 text-xs sm:text-sm text-[#274F57] dark:text-[#C5E4E8] list-decimal list-inside leading-relaxed">
                        <li>افتح رابط المنصة الرسمي في متصفح Chrome أو Edge.</li>
                        <li>
                          ستظهر للزائر رسالة تلقائية أو أيقونة <strong>تثبيت مِحور (Install)</strong> أعلى المتصفح.
                        </li>
                        <li>
                          تتم إضافة أيقونة التطبيق مباشرة على شاشة الهاتف ويعمل بدون إنترنت للكتب والملخصات.
                        </li>
                      </ol>
                    </div>

                    {/* iPhone / iPad Safari */}
                    <div
                      className={`p-4 rounded-xl bg-white dark:bg-[#0E2027] border space-y-2 ${
                        isIOS
                          ? 'border-[#0B6E7A] dark:border-[#56C8CE]'
                          : 'border-[#CFE4E6] dark:border-[#1B3A44]'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-sm font-extrabold text-[#084F5A] dark:text-white">
                        <Share className="w-4 h-4 text-[#0B6E7A] dark:text-[#56C8CE]" />
                        <span>الآيفون والآيباد (Safari)</span>
                      </div>
                      <ol className="space-y-1.5 text-xs sm:text-sm text-[#274F57] dark:text-[#C5E4E8] list-decimal list-inside leading-relaxed">
                        <li>افتح المنصة من متصفح Safari على الآيفون.</li>
                        <li>
                          اضغط على زر <strong>المشاركة (Share ↑)</strong> في أسفل الشاشة.
                        </li>
                        <li>
                          اختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong> ليظهر كتطبيق مستقل.
                        </li>
                      </ol>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-[#EBF7F7] dark:bg-[#112E37] border border-[#BFE0E2] dark:border-[#1E404C] space-y-2 text-xs sm:text-sm text-[#12363E] dark:text-[#D5ECEE] leading-relaxed">
                    <div className="font-extrabold text-[#084F5A] dark:text-white">
                      خطوات رفع هذا التطبيق على Google Play في دقائق (بتقنية TWA الرسمية):
                    </div>
                    <ol className="list-decimal list-inside space-y-1.5">
                      <li>
                        التطبيق جاهز تقنيًا الآن بملف{' '}
                        <span className="font-mono font-bold">manifest.webmanifest</span> وخدمة{' '}
                        <span className="font-mono font-bold">Service Worker</span> وأيقونات{' '}
                        <span className="font-mono font-bold">192px / 512px / Maskable</span>.
                      </li>
                      <li>
                        ارفع النسخة المنشورة على دومين منصتك (مثل{' '}
                        <span className="font-mono font-bold">maharah-education.ae.com</span> أو{' '}
                        <span className="font-mono font-bold">mihwar-edu.com</span>).
                      </li>
                      <li>
                        افتح موقع <strong>PWABuilder.com</strong> وأدخل رابط الدومين ثم اضغط{' '}
                        <strong>Package For Stores → Android (Google Play)</strong> لتحميل ملف{' '}
                        <span className="font-mono font-bold">.aab</span> و{' '}
                        <span className="font-mono font-bold">.apk</span> فورًا.
                      </li>
                      <li>
                        ارفع ملف <span className="font-mono font-bold">.aab</span> على{' '}
                        <strong>Google Play Console</strong> وانسخ بصمة التوقيع{' '}
                        <span className="font-mono font-bold">SHA-256</span> في المولّد بالأسفل وارفعه داخل مجلد{' '}
                        <span className="font-mono font-bold">.well-known/assetlinks.json</span> ليفتح التطبيق بدون شريط متصفح نهائيًا.
                      </li>
                    </ol>
                  </div>

                  {/* Interactive assetlinks.json generator */}
                  <div className="p-4 rounded-xl bg-white dark:bg-[#0E2027] border border-[#CFE4E6] dark:border-[#1B3A44] space-y-3">
                    <div className="text-sm font-extrabold text-[#084F5A] dark:text-white">
                      تجهيز ملف ربط Google Play (<span className="font-mono">assetlinks.json</span>)
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        dir="ltr"
                        value={packageName}
                        onChange={(e) => setPackageName(e.target.value)}
                        placeholder="com.mihwar.education"
                        aria-label="اسم حزمة الأندرويد Package Name"
                        className="rounded-lg border border-[#CFE4E6] dark:border-[#244954] bg-[#FAF7F0] dark:bg-[#081418] px-3 py-2 text-xs sm:text-sm font-mono"
                      />
                      <input
                        type="text"
                        dir="ltr"
                        value={sha256Fingerprint}
                        onChange={(e) => setSha256Fingerprint(e.target.value)}
                        placeholder="بصمة SHA-256 من Google Play Console"
                        aria-label="بصمة SHA-256 للتطبيق"
                        className="rounded-lg border border-[#CFE4E6] dark:border-[#244954] bg-[#FAF7F0] dark:bg-[#081418] px-3 py-2 text-xs sm:text-sm font-mono"
                      />
                    </div>
                    <pre
                      dir="ltr"
                      className="p-3 rounded-lg bg-[#081418] text-[#7AD7DC] text-xs font-mono overflow-x-auto"
                    >
                      {generatedAssetLinksJson}
                    </pre>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopyAssetLinks}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B6E7A] text-white text-xs font-bold hover:bg-[#085964] cursor-pointer"
                      >
                        {copiedAssetLinks ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {copiedAssetLinks ? 'تم النسخ' : 'نسخ محتوى الملف'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadAssetLinks}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#0B6E7A] text-[#084F5A] dark:text-[#7AD7DC] text-xs font-bold hover:bg-[#EBF7F7] dark:hover:bg-[#13333D] cursor-pointer"
                      >
                        <FileDown className="w-3.5 h-3.5" />
                        <span>تحميل assetlinks.json</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      dir="rtl"
      role="status"
      className="no-print fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-[#92400E] text-white px-4 py-2 text-xs sm:text-sm font-bold shadow-lg"
    >
      <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>وضع عدم الاتصال — يتم التصفح من المحتوى المحفوظ</span>
    </div>
  );
};
