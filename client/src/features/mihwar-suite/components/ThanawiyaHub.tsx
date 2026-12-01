import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  Flame,
  GraduationCap,
  Layers,
  Moon,
  Printer,
  Sparkles,
  Square,
  Sun,
  Zap,
} from 'lucide-react';
import {
  CountryId,
  THANAWIYA_COUNTRIES,
  THANAWIYA_SUBJECTS,
  ThanawiyaSubject,
} from '../data/thanawiyaData';
import { MihwarBrandIcon } from './MihwarBrandIcon';
import { PlatformLauncherBar, PlatformMode } from './PlatformLauncherBar';
import { PWAInstallButton } from './PWAInstallButton';
import { LockedContentNotice } from '@/components/ContentAccessGate';

interface ThanawiyaHubProps {
  onSwitchMode: (mode: PlatformMode) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  initialCountry?: CountryId;
}

const CHECKLIST_STORAGE_KEY = 'mihwar_thanawiya_checklist';

function readChecklist(): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export const ThanawiyaHub: React.FC<ThanawiyaHubProps> = ({
  onSwitchMode,
  isDark,
  onToggleTheme,
  initialCountry = 'egypt',
}) => {
  const [selectedCountry, setSelectedCountry] = useState<CountryId>(initialCountry);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(() => {
    return (
      THANAWIYA_SUBJECTS.find((s) => s.countryId === initialCountry)?.id ??
      THANAWIYA_SUBJECTS[0].id
    );
  });
  const [revealedTraps, setRevealedTraps] = useState<Record<string, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [checkedTasks, setCheckedTasks] = useState<Record<string, boolean>>(readChecklist);

  useEffect(() => {
    setSelectedCountry(initialCountry);
  }, [initialCountry]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedTasks));
    } catch {
      // Ignore storage errors
    }
  }, [checkedTasks]);

  const countrySubjects = useMemo(
    () => THANAWIYA_SUBJECTS.filter((s) => s.countryId === selectedCountry),
    [selectedCountry]
  );

  const activeCountryObj = useMemo(
    () =>
      THANAWIYA_COUNTRIES.find((c) => c.id === selectedCountry) ??
      THANAWIYA_COUNTRIES[0],
    [selectedCountry]
  );

  const activeSubject: ThanawiyaSubject = useMemo(() => {
    return (
      countrySubjects.find((s) => s.id === selectedSubjectId) ??
      countrySubjects[0] ??
      THANAWIYA_SUBJECTS[0]
    );
  }, [countrySubjects, selectedSubjectId]);

  const handleSelectCountry = (country: CountryId) => {
    setSelectedCountry(country);
    const firstSub = THANAWIYA_SUBJECTS.find((s) => s.countryId === country);
    if (firstSub) setSelectedSubjectId(firstSub.id);
  };

  const quizStats = useMemo(() => {
    const total = activeSubject.quiz.length;
    let answered = 0;
    let correct = 0;
    for (const q of activeSubject.quiz) {
      if (quizAnswers[q.id] !== undefined) {
        answered += 1;
        if (quizAnswers[q.id] === q.correctIndex) correct += 1;
      }
    }
    return { total, answered, correct };
  }, [activeSubject, quizAnswers]);

  const toggleTask = (key: string) => {
    setCheckedTasks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div
      id="thanawiya-top"
      dir="rtl"
      className="min-h-screen flex flex-col bg-[#FAF7F0] text-[#12363E] dark:bg-[#081418] dark:text-[#E5F2F3] font-sans transition-colors duration-200"
    >
      {/* Top 3-Zone Navigation Bar */}
      <header className="no-print sticky top-0 z-40 bg-[#FAF8F2]/95 dark:bg-[#0B1B21]/95 backdrop-blur-md border-b border-[#D5E6E7] dark:border-[#1B3A44]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => onSwitchMode('literary')}
            title="العودة للرئيسية"
            className="inline-flex items-center gap-2.5 text-[#084F5A] dark:text-[#E5F2F3] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MihwarBrandIcon className="w-9 h-9" />
            <span className="font-editorial font-bold text-2xl tracking-tight">
              مِحور
            </span>
          </button>

          <nav
            aria-label="اختيار المنهج الدراسي للثانوية العامة"
            className="hidden md:flex items-center gap-5 text-sm font-bold text-[#1D4B54] dark:text-[#C5E4E8]"
          >
            <button
              type="button"
              onClick={() => handleSelectCountry('egypt')}
              className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                selectedCountry === 'egypt'
                  ? 'text-[#047857] dark:text-[#6EE7B7]'
                  : 'hover:text-[#0B6E7A]'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-lg inline-flex items-center justify-center ${
                  selectedCountry === 'egypt'
                    ? 'bg-[#059669] text-white'
                    : 'bg-[#ECFDF5] dark:bg-[#0F352A] text-[#059669] dark:text-[#6EE7B7]'
                }`}
              >
                <GraduationCap className="w-4 h-4" aria-hidden="true" />
              </span>
              <span>الثانوية المصرية</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectCountry('ksa')}
              className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                selectedCountry === 'ksa'
                  ? 'text-[#0B6E7A] dark:text-[#56C8CE]'
                  : 'hover:text-[#0B6E7A]'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-lg inline-flex items-center justify-center ${
                  selectedCountry === 'ksa'
                    ? 'bg-[#0B6E7A] text-white'
                    : 'bg-[#E3F5F6] dark:bg-[#13333D] text-[#0B6E7A] dark:text-[#56C8CE]'
                }`}
              >
                <Award className="w-4 h-4" aria-hidden="true" />
              </span>
              <span>السعودية والتحصيلي</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectCountry('uae')}
              className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                selectedCountry === 'uae'
                  ? 'text-[#8E6F3E] dark:text-[#FCD34D]'
                  : 'hover:text-[#0B6E7A]'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-lg inline-flex items-center justify-center ${
                  selectedCountry === 'uae'
                    ? 'bg-[#B45309] text-white'
                    : 'bg-[#FAF6EC] dark:bg-[#23251D] text-[#8E6F3E] dark:text-[#DEC28F]'
                }`}
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
              </span>
              <span>الإمارات · الثاني عشر</span>
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={() => onSwitchMode('literary')}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-lg bg-gradient-to-l from-[#0B6E7A] to-[#1D9BA6] text-white hover:from-[#085964] hover:to-[#178791] shadow-xs transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Layers className="w-4 h-4" aria-hidden="true" />
              <span>الكتب والإصدارات</span>
            </button>
          </div>
        </div>
      </header>

      {/* Responsive Full-Width Hub Launcher & Mobile App Grid */}
      <PlatformLauncherBar
        currentMode="thanawiya"
        onSwitchMode={onSwitchMode}
        onJumpToThanawiyaCountry={handleSelectCountry}
      />

      {/* High-Impact Marketing Hero for High School Students */}
      <section className="no-print border-b border-[#D5E6E7] dark:border-[#1B3A44] bg-gradient-to-l from-[#ECFDF5] via-[#FAF7F0] to-[#E6F7F8] dark:from-[#0A2620] dark:via-[#081418] dark:to-[#0C242B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-3xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#D1FAE5] dark:bg-[#0F352A] border border-[#6EE7B7]/60 dark:border-[#1E6B52] text-[#065F46] dark:text-[#6EE7B7] text-xs sm:text-sm font-extrabold">
                <Flame className="w-4 h-4" aria-hidden="true" />
                <span>الدرس الأول فقط متاح لكل مادة</span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#084F5A] dark:text-white leading-tight">
                ملخصات الثانوية العامة الذهبية — ليلة الامتحان في ورقة واحدة
              </h1>

              <p className="text-base sm:text-lg text-[#1D4B54] dark:text-[#C5E4E8] leading-relaxed">
                خلاصة القوانين، فخاخ الامتحان المتوقعة، وطرق الحل في 30 ثانية
                لمناهج <strong>مصر والسعودية والإمارات</strong> — جاهزة للمراجعة الفورية والطباعة مجانًا.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#059669] text-white text-sm font-bold hover:bg-[#047857] shadow-sm transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>طباعة الملخص PDF</span>
              </button>
              <button
                type="button"
                onClick={onToggleTheme}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-[#C6DEE0] dark:border-[#1E404C] bg-white dark:bg-[#0E2027] text-[#084F5A] dark:text-[#E5F2F3] text-sm font-bold hover:border-[#2CB1B8] cursor-pointer"
              >
                {isDark ? (
                  <Sun className="w-4 h-4 text-[#DEC28F]" />
                ) : (
                  <Moon className="w-4 h-4 text-[#0B6E7A]" />
                )}
                <span>{isDark ? 'الوضع النهاري' : 'الوضع الليلي'}</span>
              </button>
            </div>
          </div>

          {/* 3-Country Big Colorful Selector Cards */}
          <div className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-4">
            {THANAWIYA_COUNTRIES.map((country) => {
              const isSelected = country.id === selectedCountry;
              return (
                <button
                  key={country.id}
                  type="button"
                  onClick={() => handleSelectCountry(country.id)}
                  className={`text-right p-4 sm:p-5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                    isSelected
                      ? 'bg-white dark:bg-[#0E2229] border-[#059669] dark:border-[#34D399] shadow-md'
                      : 'bg-white/80 dark:bg-[#0E2027] border-[#DCEBEB] dark:border-[#1B3A44] hover:border-[#2CB1B8]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base sm:text-lg font-extrabold text-[#084F5A] dark:text-white">
                      {country.nameAr}
                    </span>
                    <span className="text-xs font-extrabold text-[#047857] dark:text-[#6EE7B7] bg-[#ECFDF5] dark:bg-[#0F352A] px-2.5 py-1 rounded-md">
                      الدرس الأول متاح
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#0B6E7A] dark:text-[#56C8CE]">
                    {country.gradeTitle}
                  </p>
                  <p className="text-sm text-[#35565E] dark:text-[#B4D3D8] leading-relaxed">
                    {country.highlightNote}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Subject Selector Strip */}
        <section className="no-print space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#084F5A] dark:text-white">
                مواد {activeCountryObj.nameAr}
              </h2>
              <p className="text-sm text-[#35565E] dark:text-[#B4D3D8]">
                {activeCountryObj.examSystem}
              </p>
            </div>
            <span className="text-sm font-bold text-[#047857] dark:text-[#6EE7B7]">
              ✓ الدرس الأول في كل مادة متاح
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {countrySubjects.map((subj) => {
              const isSelected = subj.id === activeSubject.id;
              const isLocked = countrySubjects[0]?.id !== subj.id;
              return (
                <button
                  key={subj.id}
                  type="button"
                  disabled={isLocked}
                  onClick={() => !isLocked && setSelectedSubjectId(subj.id)}
                  className={`text-right p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                    isSelected
                      ? 'bg-[#084F5A] text-white border-[#084F5A] dark:bg-[#123842] dark:border-[#56C8CE] shadow-md'
                      : 'bg-white dark:bg-[#0E2027] border-[#D5E6E7] dark:border-[#1B3A44] hover:border-[#2CB1B8]'
                  }`}
                >
                  <div className="space-y-1">
                    <div
                      className={`text-xs font-extrabold ${
                        isSelected
                          ? 'text-[#6EE7B7]'
                          : 'text-[#047857] dark:text-[#6EE7B7]'
                      }`}
                    >
                      {isLocked ? 'محتوى مقفل' : 'الدرس الأول · متاح'}
                    </div>
                    <h3
                      className={`text-base font-extrabold leading-snug ${
                        isSelected ? 'text-white' : 'text-[#084F5A] dark:text-white'
                      }`}
                    >
                      {subj.subjectName}
                    </h3>
                  </div>
                  <p
                    className={`text-xs sm:text-sm leading-relaxed ${
                      isSelected
                        ? 'text-[#DDF3F4]'
                        : 'text-[#35565E] dark:text-[#B4D3D8]'
                    }`}
                  >
                    {subj.summaryHook}
                  </p>
                  {isLocked && <LockedContentNotice lang="ar" compact />}
                </button>
              );
            })}
          </div>
        </section>

        {/* Active Subject Deep Revision Sheet */}
        <article className="bg-white dark:bg-[#0E2027] border border-[#CFE4E6] dark:border-[#1B3A44] rounded-2xl p-6 sm:p-8 space-y-8 shadow-xs">
          <div className="pb-5 border-b border-[#DCEBEB] dark:border-[#1B3A44] flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold text-[#047857] dark:text-[#6EE7B7] bg-[#ECFDF5] dark:bg-[#0F352A] px-3 py-1 rounded-md border border-[#A7F3D0] dark:border-[#1E6B52]">
                <span>الدرس الأول · متاح فقط</span>
                <span aria-hidden="true">·</span>
                <span>{activeSubject.trackLabel}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#084F5A] dark:text-white leading-snug">
                {activeSubject.subjectName}
              </h2>
              <p className="text-base text-[#23424A] dark:text-[#C5E4E8]">
                {activeSubject.summaryHook}
              </p>
            </div>

            <div className="text-sm font-bold text-[#084F5A] dark:text-[#7AD7DC] bg-[#F3F8F8] dark:bg-[#122A33] px-4 py-2.5 rounded-xl border border-[#CFE4E6] dark:border-[#1E404C] tabular-nums">
              نتيجة الاختبار السريع: {quizStats.correct} / {quizStats.total}
            </div>
          </div>

          {/* 1. Golden Laws & Rules */}
          <section className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0B6E7A] to-[#2CB1B8] text-white inline-flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5" aria-hidden="true" />
              </span>
              <h3 className="text-xl font-extrabold text-[#084F5A] dark:text-white">
                01. ورقة القوانين والمفاتيح الذهبية
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {activeSubject.laws.map((law, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-xl bg-[#F4FAFA] dark:bg-[#122A33] border border-[#CFE4E6] dark:border-[#1E404C] space-y-2.5 flex flex-col justify-between"
                >
                  {idx > 0 && <LockedContentNotice lang="ar" />}
                  {idx === 0 && (
                  <>
                  <div className="space-y-2">
                    <div className="text-sm font-extrabold text-[#0B6E7A] dark:text-[#56C8CE]">
                      {law.label}
                    </div>
                    <div
                      dir="ltr"
                      className="p-3 rounded-lg bg-white dark:bg-[#081418] border border-[#DCEBEB] dark:border-[#1B3A44] font-mono text-sm sm:text-base font-bold text-[#084F5A] dark:text-[#7AD7DC] text-center"
                    >
                      {law.formula}
                    </div>
                  </div>
                  <p className="text-sm text-[#1D4B54] dark:text-[#C5E4E8] leading-relaxed">
                    {law.note}
                  </p>
                  </>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* 2. Exam Traps & 30-Second Tricks */}
          <section className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#B45309] to-[#F59E0B] text-white inline-flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              </span>
              <h3 className="text-xl font-extrabold text-[#084F5A] dark:text-white">
                02. أشهر فخاخ الامتحان والحل الذكي السريع
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeSubject.traps.map((trap, idx) => {
                const key = `${activeSubject.id}-trap-${idx}`;
                if (idx > 0) {
                  return (
                    <div key={key} className="p-5 rounded-xl border border-[#D9C39E]">
                      <LockedContentNotice lang="ar" />
                    </div>
                  );
                }
                const isOpen = revealedTraps[key] ?? true;
                return (
                  <div
                    key={key}
                    className="p-5 rounded-xl bg-[#FAF6EC] dark:bg-[#1F1D14] border border-[#D9C39E] dark:border-[#4D4127] space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h4 className="text-base font-extrabold text-[#78531E] dark:text-[#FCD34D]">
                        {trap.title}
                      </h4>
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedTraps((prev) => ({ ...prev, [key]: !isOpen }))
                        }
                        className="px-3 py-1 rounded-lg bg-white dark:bg-[#0E2027] border border-[#D9C39E] text-xs font-bold text-[#8E6F3E] dark:text-[#DEC28F] cursor-pointer shrink-0"
                      >
                        {isOpen ? 'إخفاء' : 'اكشف الحل'}
                      </button>
                    </div>
                    <p className="text-sm text-[#524426] dark:text-[#E8D8B9] leading-relaxed">
                      <strong>الخطأ الشائع:</strong> {trap.mistake}
                    </p>
                    {isOpen && (
                      <div className="p-3.5 rounded-lg bg-white dark:bg-[#0E2027] border border-[#A7F3D0] dark:border-[#1E6B52] text-sm text-[#065F46] dark:text-[#6EE7B7] leading-relaxed">
                        <strong>مفتاح الحل السريع:</strong> {trap.shortcut}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* 3. Quick Interactive Quiz + 4. Checklist */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <section className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#059669] to-[#10B981] text-white inline-flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3 className="text-xl font-extrabold text-[#084F5A] dark:text-white">
                  03. اختبر نفسك الآن (تصحيح فوري)
                </h3>
              </div>

              <div className="space-y-4">
                {activeSubject.quiz.map((q, qIdx) => {
                  const picked = quizAnswers[q.id];
                  const hasPicked = picked !== undefined;
                  const isCorrect = picked === q.correctIndex;
                  if (qIdx > 0) {
                    return (
                      <div key={q.id} className="p-5 rounded-xl border border-[#DCEBEB] dark:border-[#1B3A44]">
                        <LockedContentNotice lang="ar" />
                      </div>
                    );
                  }
                  return (
                    <div
                      key={q.id}
                      className="p-5 rounded-xl bg-[#F3F8F8] dark:bg-[#122A33] border border-[#DCEBEB] dark:border-[#1B3A44] space-y-3"
                    >
                      <p className="text-base font-bold text-[#084F5A] dark:text-white leading-relaxed">
                        س{qIdx + 1}: {q.question}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {q.options.map((opt, oIdx) => {
                          const selected = picked === oIdx;
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() =>
                                setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                              }
                              className={`text-right px-4 py-2.5 rounded-xl border text-sm font-bold transition-colors cursor-pointer ${
                                selected
                                  ? oIdx === q.correctIndex
                                    ? 'bg-[#D1FAE5] border-[#059669] text-[#065F46]'
                                    : 'bg-[#FEE2E2] border-[#DC2626] text-[#991B1B]'
                                  : 'bg-white dark:bg-[#0E2027] border-[#CFE4E6] dark:border-[#1E404C] text-[#12363E] dark:text-[#E5F2F3] hover:border-[#2CB1B8]'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {hasPicked && (
                        <div
                          className={`p-3 rounded-lg text-sm leading-relaxed border ${
                            isCorrect
                              ? 'bg-[#ECFDF5] border-[#6EE7B7] text-[#065F46]'
                              : 'bg-[#FEF2F2] border-[#FCA5A5] text-[#991B1B]'
                          }`}
                        >
                          <strong>{isCorrect ? 'إجابة صحيحة ✓:' : 'راجع الفكرة:'}</strong>{' '}
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Revision Checklist */}
            <section className="lg:col-span-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0284C7] to-[#38BDF8] text-white inline-flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3 className="text-xl font-extrabold text-[#084F5A] dark:text-white">
                  04. قائمة إنقاذ المراجعة
                </h3>
              </div>

              <div className="p-5 rounded-xl bg-[#FAF7F0] dark:bg-[#10252C] border border-[#CFE4E6] dark:border-[#1B3A44] space-y-3">
                <p className="text-sm text-[#35565E] dark:text-[#B4D3D8]">
                  علّم على كل بند تنجزه (يُحفظ تقدمك تلقائيًا على جهازك):
                </p>
                <div className="space-y-2.5">
                  {activeSubject.checklist.map((item, idx) => {
                    const key = `${activeSubject.id}-chk-${idx}`;
                    const done = Boolean(checkedTasks[key]);
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => toggleTask(key)}
                        className="w-full text-right p-3.5 rounded-xl bg-white dark:bg-[#0E2027] border border-[#DCEBEB] dark:border-[#1E404C] hover:border-[#2CB1B8] flex items-start gap-3 cursor-pointer transition-colors"
                      >
                        {done ? (
                          <CheckSquare className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-5 h-5 text-[#5E7E86] shrink-0 mt-0.5" />
                        )}
                        <span
                          className={`text-sm sm:text-base font-medium leading-snug ${
                            done
                              ? 'line-through text-[#6E8D94]'
                              : 'text-[#12363E] dark:text-[#E5F2F3]'
                          }`}
                        >
                          {item}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
        </article>
      </main>

      <footer className="no-print border-t border-[#D5E6E7] dark:border-[#1B3A44] bg-[#FAF8F2] dark:bg-[#0B1B21] py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-[#35565E] dark:text-[#B4D3D8]">
          <span>
            منصة مِحور التعليمية — ملخصات الثانوية العامة (مصر · السعودية · الإمارات) مجانًا 100%
          </span>
          <button
            type="button"
            onClick={() => onSwitchMode('literary')}
            className="font-bold text-[#0B6E7A] dark:text-[#7AD7DC] hover:underline cursor-pointer"
          >
            العودة إلى المكتبة الأدبية والزراعية
          </button>
        </div>
      </footer>
    </div>
  );
};
