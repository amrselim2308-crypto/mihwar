import React, { useMemo, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { MihwarBrandIcon } from './MihwarBrandIcon';
import { LockedContentNotice } from '@/components/ContentAccessGate';
import { PlatformLauncherBar, type PlatformMode } from './PlatformLauncherBar';
import { PWAInstallButton } from './PWAInstallButton';
import {
  LIBRARIES_CATALOG,
  LIB01_GLOSSARY_EN_AR,
  LIB01_HOW_TO_USE,
  LIB01_LEARNING_PATH,
  LIB01_LESSONS,
  LIB01_LIMITS_OF_BOOK,
  LIB01_META,
  LIB01_MODULES,
  LIB01_QC_METRICS,
  LIB01_REFERENCES,
  LIB01_TEMPLATES,
  getLessonWordCount,
} from '../data/libraries/lib01';
import { LessonChapter } from '../data/libraries/lib01/types';

type HubTab = 'reader' | 'catalog' | 'glossary' | 'templates' | 'qc';
type DisciplineFilter = 'All' | LessonChapter['disciplineFocus'];

interface EngineeringLibraryHubProps {
  onSwitchToLiterary: () => void;
  onSwitchMode?: (mode: PlatformMode) => void;
}

export const EngineeringLibraryHub: React.FC<EngineeringLibraryHubProps> = ({
  onSwitchToLiterary,
  onSwitchMode,
}) => {
  const [activeTab, setActiveTab] = useState<HubTab>('reader');
  const [catalogFilter, setCatalogFilter] = useState<'all' | 'published' | 'planned'>('all');
  const [disciplineFilter, setDisciplineFilter] = useState<DisciplineFilter>('All');
  const [activeLessonNum, setActiveLessonNum] = useState<number>(1);
  const [revealedError, setRevealedError] = useState<Record<number, boolean>>({});
  const [revealedExercise, setRevealedExercise] = useState<Record<number, boolean>>({});
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [copiedPrompt, setCopiedPrompt] = useState<boolean>(false);

  const filteredLessons = useMemo(() => {
    if (disciplineFilter === 'All') return LIB01_LESSONS;
    return LIB01_LESSONS.filter((l) => l.disciplineFocus === disciplineFilter);
  }, [disciplineFilter]);

  const activeLesson = useMemo(() => {
    return (
      LIB01_LESSONS.find((l) => l.lessonNumber === activeLessonNum) ?? LIB01_LESSONS[0]
    );
  }, [activeLessonNum]);

  const activeWordCount = useMemo(
    () => getLessonWordCount(activeLesson),
    [activeLesson]
  );

  const filteredCatalog = useMemo(() => {
    if (catalogFilter === 'all') return LIBRARIES_CATALOG;
    return LIBRARIES_CATALOG.filter((item) => item.status === catalogFilter);
  }, [catalogFilter]);

  const handleCopyPrompt = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 1800);
    } catch {
      // Fallback ignored if clipboard permissions are restricted
    }
  };

  const toggleChecklist = (key: string) => {
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const goToLesson = (num: number) => {
    if (num > 1) return;
    setActiveLessonNum(num);
    setActiveTab('reader');
    const el = document.getElementById('eng-reader-stage');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div dir="ltr" className="min-h-screen bg-[#FAF7F0] text-[#173038] font-sans">
      {/* Top 3-Zone Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#FAF8F2]/95 backdrop-blur-md border-b border-[#D5E6E7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={onSwitchToLiterary}
            title="Back to Home · العودة للرئيسية"
            className="inline-flex items-center gap-2.5 text-[#084F5A] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MihwarBrandIcon className="w-9 h-9" />
            <span className="font-bold text-lg tracking-tight">
              MIHWAR · مِحور
            </span>
          </button>

          <nav
            aria-label="Engineering Libraries Navigation"
            className="hidden md:flex items-center gap-4 lg:gap-5 text-sm font-medium text-[#2A4E57]"
          >
            {(
              [
                ['reader', 'Student Book', BookOpen, 'bg-[#E3F5F6] text-[#0B6E7A]', 'bg-[#0B6E7A] text-white'],
                ['catalog', '10 Libraries', Layers, 'bg-[#DFF2F5] text-[#085A6B]', 'bg-[#085A6B] text-white'],
                ['glossary', 'Glossary', BookMarked, 'bg-[#F4ECE0] text-[#8E6F3E]', 'bg-[#8E6F3E] text-white'],
                ['templates', 'Templates', FileSpreadsheet, 'bg-[#E3F5F6] text-[#0B6E7A]', 'bg-[#1D9BA6] text-white'],
                ['qc', 'QC Report', ShieldCheck, 'bg-[#F4ECE0] text-[#8E6F3E]', 'bg-[#084F5A] text-white'],
              ] as const
            ).map(([key, label, Icon, idleBadge, activeBadge]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  activeTab === key
                    ? 'text-[#084F5A] font-bold'
                    : 'hover:text-[#0B6E7A]'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-md inline-flex items-center justify-center shrink-0 transition-colors ${
                    activeTab === key ? activeBadge : idleBadge
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <span>{label}</span>
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={onSwitchToLiterary}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-gradient-to-l from-[#0B6E7A] to-[#1D9BA6] text-white hover:from-[#085964] hover:to-[#178791] shadow-xs transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Layers className="w-4 h-4" aria-hidden="true" />
              <span>الكتب والإصدارات</span>
            </button>
          </div>
        </div>
      </header>

      {onSwitchMode && (
        <PlatformLauncherBar
          currentMode="engineering"
          onSwitchMode={onSwitchMode}
        />
      )}

      {/* Executive Hero — Ocean Sea, Light Turquoise & Maldives Sand */}
      <section
        id="eng-top"
        className="bg-gradient-to-br from-[#084F5A] via-[#0B6E7A] to-[#178E99] text-white border-b border-[#56C8CE]/40"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-8 flex flex-col justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#10B981]/25 border border-[#6EE7B7]/60 text-[#A7F3D0] text-xs sm:text-sm font-extrabold mb-3">
                  <span>★ OPEN SOURCE · FREE LIBRARY 01 + EXCEL TEMPLATES</span>
                </div>
                <p className="text-xs sm:text-sm font-mono tracking-wider text-[#F2DFBE] mb-2">
                  {LIB01_META.publisher} · Library 01 · {LIB01_META.docId} · {LIB01_META.edition}
                </p>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight max-w-3xl">
                  {LIB01_META.bookTitle}
                </h1>
                <p className="mt-4 text-base sm:text-lg text-[#DDF3F4] leading-relaxed max-w-2xl">
                  {LIB01_META.subtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={LIB01_META.pdfUrl}
                  download={`${LIB01_META.docId}.pdf`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#FAF4E8] text-[#084F5A] font-semibold text-sm hover:bg-white shadow-xs transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-4 h-4 text-[#0B6E7A]" />
                  Download Print A4 PDF
                </a>
                <a
                  href={LIB01_META.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-white/40 bg-white/10 text-white font-medium text-sm hover:bg-white/20 transition-colors whitespace-nowrap shrink-0"
                >
                  <ExternalLink className="w-4 h-4" />
                  Open Standalone HTML
                </a>
                <button
                  type="button"
                  onClick={() => setActiveTab('catalog')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-[#E6F7F8] hover:text-white hover:bg-white/10 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Layers className="w-4 h-4" />
                  View All 10 Libraries
                </button>
              </div>
            </div>

            {/* Philosophy & Identity Card */}
            <div className="lg:col-span-4 bg-[#063E47]/70 border border-[#7AD7DC]/35 rounded-xl p-6 flex flex-col justify-between gap-5 backdrop-blur-xs">
              <div>
                <p className="text-xs font-mono text-[#F2DFBE] mb-2">
                  GOVERNING PRINCIPLE
                </p>
                <p className="text-lg font-semibold text-white leading-snug">
                  “{LIB01_META.philosophy}”
                </p>
                <p
                  dir="rtl"
                  className="mt-3 text-sm text-[#DDF3F4] leading-relaxed text-right"
                >
                  {LIB01_META.philosophyAr}
                </p>
              </div>

              <div className="pt-4 border-t border-white/15 text-xs text-[#CFECEF] space-y-1.5">
                <div>
                  <span className="text-[#9FD6DB]">Author:</span>{' '}
                  <strong className="text-white">{LIB01_META.author}</strong> ·{' '}
                  <span dir="rtl">{LIB01_META.authorAr}</span>
                </div>
                <div>
                  <span className="text-[#9FD6DB]">Scope:</span> MEP · Landscape · Irrigation · Infrastructure
                </div>
                <div>
                  <span className="text-[#9FD6DB]">Brand:</span> {LIB01_META.brandEn} ·{' '}
                  <span dir="rtl">{LIB01_META.brandAr}</span> ({LIB01_META.publisher})
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Tabular Proof Strip */}
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-white/20 tabular-nums">
            <div className="bg-[#063E47]/55 border border-white/15 rounded-lg p-4">
              <div className="text-2xl font-bold text-white">10 / 30</div>
              <div className="text-xs text-[#D5F0F2] mt-1">Modules &amp; Full Chapters</div>
            </div>
            <div className="bg-[#063E47]/55 border border-white/15 rounded-lg p-4">
              <div className="text-2xl font-bold text-white">
                {LIB01_QC_METRICS.totalLessonWords.toLocaleString()}
              </div>
              <div className="text-xs text-[#D5F0F2] mt-1">Lesson Words Authored</div>
            </div>
            <div className="bg-[#063E47]/55 border border-white/15 rounded-lg p-4">
              <div className="text-2xl font-bold text-white">30 / 30</div>
              <div className="text-xs text-[#D5F0F2] mt-1">Worked Examples &amp; Exercises</div>
            </div>
            <div className="bg-[#063E47]/55 border border-white/15 rounded-lg p-4">
              <div className="text-2xl font-bold text-[#F2DFBE]">
                {LIB01_QC_METRICS.totalQuizQuestions}
              </div>
              <div className="text-xs text-[#D5F0F2] mt-1">Self-Check Questions + Key</div>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile / Workspace Section Navigation */}
      <div className="bg-white border-b border-[#D5E6E7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EFF6F6] rounded-xl">
            {(
              [
                ['reader', 'Student Book (30 Lessons)', BookOpen],
                ['catalog', '10 Engineering Libraries', Layers],
                ['glossary', 'EN–AR Glossary', BookMarked],
                ['templates', 'Templates & Standards', FileSpreadsheet],
                ['qc', 'QC Report & Limits', ShieldCheck],
              ] as [HubTab, string, React.ComponentType<{ className?: string }>][]
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === key
                    ? 'bg-white text-[#084F5A] shadow-xs font-semibold'
                    : 'text-[#3F636B] hover:text-[#084F5A]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 shrink-0 ${activeTab === key ? 'text-[#0B6E7A]' : 'text-[#56A8AE]'}`} />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div className="text-xs text-[#4C6D75] font-mono tabular-nums">
            {LIB01_META.docId} · {LIB01_META.language}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'catalog' && (
          <section className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-[#084F5A]">
                  Mihwar Engineering Reference Series — 10 Libraries
                </h2>
                <p className="mt-1 text-sm text-[#4C6D75] max-w-2xl">
                  Practical field-tested handbooks and toolkits for MEP, Landscape, and Irrigation technical-office teams across the Gulf, Egypt, and MENA region.
                </p>
              </div>
              <div className="flex items-center gap-1 p-1 bg-[#EFF6F6] rounded-lg self-start">
                {(
                  [
                    ['all', 'All (10)'],
                    ['published', 'Published'],
                    ['planned', 'Planned'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setCatalogFilter(k)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      catalogFilter === k
                        ? 'bg-white text-[#084F5A] shadow-xs'
                        : 'text-[#4C6D75] hover:text-[#0B6E7A]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredCatalog.map((lib) => {
                const isPublished = lib.status === 'published';
                return (
                  <article
                    key={lib.id}
                    className={`rounded-lg border p-6 flex flex-col justify-between gap-4 ${
                      isPublished
                        ? 'bg-[#F1FAFA] border-[#2CB1B8]'
                        : 'bg-white border-[#CFE3E5]'
                    }`}
                  >
                    <div className="space-y-2">
                      {isPublished && (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-600 text-white text-xs font-extrabold tracking-wide">
                          <span>★ OPEN SOURCE · FREE TO READ & DOWNLOAD</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-3 text-xs font-medium text-[#2E545D] font-mono">
                        <span>
                          Library {lib.number} · Code {lib.code} ·{' '}
                          {isPublished ? 'Published REV00' : 'Series Roadmap'}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-[#084F5A]">
                        {lib.number}. {lib.titleEn}
                      </h3>
                      <p dir="rtl" className="text-sm font-semibold text-[#173038] text-right">
                        {lib.titleAr}
                      </p>
                      <p className="text-sm text-[#4C6D75] leading-relaxed">
                        {lib.deliverablesSummary}
                      </p>
                      <div className="text-xs font-mono text-[#4C6D75] pt-1">
                        {lib.folderName}
                      </div>
                    </div>

                    {isPublished ? (
                      <div className="pt-4 border-t border-[#D9C39E] flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setActiveTab('reader')}
                          className="px-4 py-2 rounded-md bg-[#0B6E7A] text-white text-xs font-semibold hover:bg-[#084F5A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Read Student Book
                        </button>
                        {lib.pdfUrlEn && (
                          <a
                            href={lib.pdfUrlEn}
                            download={`${lib.docIdEn ?? 'AS-AI-TO-01-EN-REV00'}.pdf`}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[#0B6E7A] text-[#084F5A] text-xs font-semibold hover:bg-white transition-colors whitespace-nowrap shrink-0"
                          >
                            <Download className="w-3.5 h-3.5" />
                            PDF
                          </a>
                        )}
                        {lib.htmlUrlEn && (
                          <a
                            href={lib.htmlUrlEn}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#0B6E7A] hover:underline whitespace-nowrap shrink-0"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            HTML
                          </a>
                        )}
                      </div>
                    ) : (
                      <div className="pt-3 border-t border-[#E3EFEF] text-xs text-[#6E8D94]">
                        Scheduled under unified mihwar ed engineering production standards
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {activeTab === 'reader' && (
          <section id="eng-reader-stage" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Lesson Index Sidebar */}
            <aside className="lg:col-span-4 bg-white border border-[#CFE3E5] rounded-lg p-5 lg:sticky lg:top-20 max-h-[82vh] overflow-y-auto">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E3EFEF]">
                <h2 className="text-sm font-bold text-[#084F5A]">
                  Curriculum Index (30 Lessons)
                </h2>
                <span className="text-xs font-mono text-[#4C6D75] tabular-nums">
                  {filteredLessons.length}/30
                </span>
              </div>

              <div className="flex flex-wrap gap-1 mt-3 pb-3 border-b border-[#E3EFEF]">
                {(
                  ['All', 'Cross-Discipline', 'MEP', 'Irrigation', 'Landscape'] as DisciplineFilter[]
                ).map((disc) => (
                  <button
                    key={disc}
                    type="button"
                    onClick={() => setDisciplineFilter(disc)}
                    className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      disciplineFilter === disc
                        ? 'bg-[#0B6E7A] text-white'
                        : 'bg-[#EFF6F6] text-[#4C6D75] hover:text-[#0B6E7A]'
                    }`}
                  >
                    {disc}
                  </button>
                ))}
              </div>

              <div className="mt-4 space-y-4">
                {LIB01_MODULES.map((mod) => {
                  const modLessons = mod.lessons.filter(
                    (l) =>
                      disciplineFilter === 'All' || l.disciplineFocus === disciplineFilter
                  );
                  if (modLessons.length === 0) return null;
                  return (
                    <div key={mod.moduleNumber}>
                      <div className="text-xs font-bold text-[#084F5A] bg-[#FAF6EC] px-2.5 py-1.5 rounded-sm mb-1.5">
                        Module {String(mod.moduleNumber).padStart(2, '0')} · {mod.moduleTitle}
                      </div>
                      <div className="space-y-1">
                        {modLessons.map((lesson) => {
                          const isActive = lesson.lessonNumber === activeLesson.lessonNumber;
                          return (
                            <button
                              key={lesson.lessonNumber}
                              type="button"
                              onClick={() => goToLesson(lesson.lessonNumber)}
                              disabled={lesson.lessonNumber > 1}
                              className={`w-full text-left px-2.5 py-2 rounded-md text-xs transition-colors cursor-pointer flex items-start gap-2 ${
                                isActive
                                  ? 'bg-[#0B6E7A] text-white font-semibold'
                                  : 'text-[#173038] hover:bg-[#EFF6F6]'
                              } ${lesson.lessonNumber > 1 ? 'opacity-70 cursor-not-allowed' : ''}`}
                            >
                              <span className="font-mono shrink-0 tabular-nums opacity-80">
                                {String(lesson.lessonNumber).padStart(2, '0')}.
                              </span>
                              <span className="leading-snug">{lesson.title}</span>
                              {lesson.lessonNumber > 1 && (
                                <LockedContentNotice lang="en" compact />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </aside>

            {/* Active Lesson Content */}
            <article className="lg:col-span-8 bg-white border border-[#CFE3E5] rounded-lg p-6 sm:p-8 space-y-8">
              {/* Header */}
              <div className="pb-6 border-b border-[#CFE3E5] space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#4C6D75]">
                  <span className="text-[#084F5A] font-semibold">
                    Module {String(activeLesson.moduleNumber).padStart(2, '0')}:{' '}
                    {activeLesson.moduleTitle}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Lesson {String(activeLesson.lessonNumber).padStart(2, '0')} of 30</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeLesson.disciplineFocus}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{activeWordCount.toLocaleString()} words</span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-bold text-[#084F5A] leading-tight">
                  {activeLesson.title}
                </h2>

                <div className="bg-[#FAF6EC] border border-[#D9C39E] rounded-md p-4 text-sm text-[#173038]">
                  <strong className="text-[#084F5A]">Outcome Promise:</strong>{' '}
                  {activeLesson.promise}
                </div>
              </div>

              {/* 1. Site Hook */}
              <section className="space-y-3">
                <h3 className="text-lg font-bold text-[#084F5A]">
                  01. Field Reality Hook — {activeLesson.siteHookTitle}
                </h3>
                {activeLesson.siteHook.map((p, idx) => (
                  <p key={idx} className="text-sm sm:text-base leading-relaxed text-[#173038]">
                    {p}
                  </p>
                ))}
              </section>

              {/* 2. Decision Point */}
              <section className="bg-[#FAF6EC] border border-[#D9C39E] rounded-lg p-5 space-y-3">
                <div className="text-xs font-mono font-bold text-[#084F5A]">
                  02. ENGINEERING DECISION POINT — PAUSE BEFORE PROCEEDING
                </div>
                <p className="text-sm font-semibold text-[#084F5A]">
                  {activeLesson.decisionPoint.prompt}
                </p>
                <ol className="list-decimal list-inside space-y-1.5 text-sm text-[#173038]">
                  {activeLesson.decisionPoint.options.map((opt, idx) => (
                    <li key={idx}>{opt}</li>
                  ))}
                </ol>
                <p className="pt-3 border-t border-[#D9C39E] text-sm text-[#173038]">
                  <strong className="text-[#084F5A]">Senior Engineering Guidance:</strong>{' '}
                  {activeLesson.decisionPoint.guidance}
                </p>
              </section>

              {/* 3. Core Concepts & Table */}
              <section className="space-y-4">
                <h3 className="text-lg font-bold text-[#084F5A]">
                  03. {activeLesson.coreConcepts.heading}
                </h3>
                {activeLesson.coreConcepts.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-sm sm:text-base leading-relaxed text-[#173038]">
                    {p}
                  </p>
                ))}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {activeLesson.coreConcepts.definitions.map((d, idx) => (
                    <div
                      key={idx}
                      className="bg-[#FAF7F0] border border-[#CFE3E5] rounded-md p-3.5"
                    >
                      <div className="text-sm font-bold text-[#084F5A]">{d.term}</div>
                      <div className="mt-1 text-xs sm:text-sm text-[#4C6D75] leading-relaxed">
                        {d.definition}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Method Diagram Summary Box */}
                <div className="border border-[#CFE3E5] rounded-lg overflow-hidden">
                  <div className="bg-[#0B6E7A] text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold">
                      {activeLesson.coreConcepts.diagram.figureNumber} ·{' '}
                      {activeLesson.coreConcepts.diagram.title}
                    </span>
                    <span className="font-mono text-[#7AD7DC]">
                      {activeLesson.coreConcepts.diagram.dataStamp} ·{' '}
                      {activeLesson.coreConcepts.diagram.drawingStamp}
                    </span>
                  </div>
                  <div className="p-4 bg-[#FAF7F0] grid grid-cols-1 sm:grid-cols-4 gap-3">
                    {activeLesson.coreConcepts.diagram.labels.map((lbl, idx) => (
                      <div
                        key={idx}
                        className="bg-white border border-[#CFE3E5] rounded-md p-3 text-xs"
                      >
                        <div className="font-mono text-[#0B6E7A] font-bold mb-1">
                          Stage {String(idx + 1).padStart(2, '0')}
                        </div>
                        <div className="font-semibold text-[#084F5A]">{lbl}</div>
                      </div>
                    ))}
                  </div>
                  <div className="px-4 py-2.5 bg-white border-t border-[#E3EFEF] text-xs text-[#4C6D75]">
                    {activeLesson.coreConcepts.diagram.caption}
                  </div>
                </div>

                {/* Reference Table */}
                <div className="border border-[#CFE3E5] rounded-lg overflow-hidden">
                  <div className="bg-[#EFF6F6] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs border-b border-[#CFE3E5]">
                    <span className="font-bold text-[#084F5A]">
                      {activeLesson.coreConcepts.table.tableNumber} ·{' '}
                      {activeLesson.coreConcepts.table.title}
                    </span>
                    <span className="font-mono text-[#4C6D75]">
                      {activeLesson.coreConcepts.table.stamp}
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm border-collapse">
                      <thead>
                        <tr className="bg-[#FAF7F0] border-b border-[#CFE3E5]">
                          {activeLesson.coreConcepts.table.headers.map((h, i) => (
                            <th key={i} className="p-3 font-bold text-[#084F5A]">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {activeLesson.coreConcepts.table.rows.map((row, ri) => (
                          <tr key={ri} className="border-b border-[#E3EFEF] last:border-b-0">
                            {row.map((cell, ci) => (
                              <td key={ci} className="p-3 align-top text-[#173038]">
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {activeLesson.coreConcepts.table.footnote && (
                    <div className="px-4 py-2 bg-[#FAF7F0] border-t border-[#E3EFEF] text-xs text-[#4C6D75]">
                      {activeLesson.coreConcepts.table.footnote}
                    </div>
                  )}
                </div>
              </section>

              {/* 4. Step-by-Step Method */}
              <section className="space-y-3">
                <h3 className="text-lg font-bold text-[#084F5A]">
                  04. {activeLesson.stepByStepMethod.heading}
                </h3>
                <p className="text-sm text-[#4C6D75]">{activeLesson.stepByStepMethod.intro}</p>
                <div className="space-y-3 pt-1">
                  {activeLesson.stepByStepMethod.steps.map((st, idx) => (
                    <div
                      key={idx}
                      className="flex gap-3 items-start border border-[#E3EFEF] rounded-md p-3.5 bg-[#FAF7F0]"
                    >
                      <div className="w-8 h-7 rounded-sm bg-[#0B6E7A] text-[#F2DFBE] font-mono text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-[#084F5A]">{st.title}</div>
                        <div className="text-sm text-[#173038] mt-0.5 leading-relaxed">
                          {st.detail}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* 5. Worked Engineering Example */}
              <section className="bg-[#F3F9F9] border border-[#B9DFE2] rounded-lg p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#B9DFE2]">
                  <h3 className="text-base font-bold text-[#084F5A]">
                    05. Worked Example — {activeLesson.workedExample.title}
                  </h3>
                  <span className="text-xs font-mono text-[#0B6E7A]">
                    {activeLesson.workedExample.stamp}
                  </span>
                </div>
                <p className="text-sm text-[#173038]">{activeLesson.workedExample.context}</p>
                <div className="overflow-x-auto border border-[#CFE3E5] rounded-md bg-white">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-[#EFF6F6] border-b border-[#CFE3E5]">
                        <th className="p-2.5 font-bold text-[#084F5A]">Parameter</th>
                        <th className="p-2.5 font-bold text-[#084F5A]">Training Value</th>
                        <th className="p-2.5 font-bold text-[#084F5A]">Contract Source</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeLesson.workedExample.inputs.map((inp, i) => (
                        <tr key={i} className="border-b border-[#E3EFEF] last:border-b-0">
                          <td className="p-2.5 font-semibold text-[#084F5A]">
                            {inp.symbolOrField}
                          </td>
                          <td className="p-2.5 font-mono text-[#173038]">{inp.value}</td>
                          <td className="p-2.5 text-[#4C6D75]">{inp.source}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <ol className="list-decimal list-inside space-y-1.5 text-sm text-[#173038]">
                  {activeLesson.workedExample.steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
                <div className="bg-[#EFF7F2] border border-[#3F7D5C]/40 rounded-md p-3 text-sm text-[#173038]">
                  <strong className="text-[#2D5C43]">Output Summary:</strong>{' '}
                  {activeLesson.workedExample.outputSummary}
                </div>
                <div className="text-xs text-[#4C6D75]">
                  <strong>Mandatory Verification:</strong>{' '}
                  {activeLesson.workedExample.verificationNote}
                </div>
              </section>

              {/* 6. Spot the Error Challenge */}
              <section className="bg-[#FDF6F5] border border-[#E5C5C2] rounded-lg p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-[#9C3B32]">
                    06. Spot the Error — {activeLesson.spotTheError.title}
                  </h3>
                  <span className="text-xs font-mono text-[#9C3B32]">
                    {activeLesson.spotTheError.stamp}
                  </span>
                </div>
                <div className="bg-white border border-[#E5C5C2] rounded-md p-3.5 font-mono text-xs space-y-1 text-[#084F5A]">
                  {activeLesson.spotTheError.snippet.map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setRevealedError((prev) => ({
                      ...prev,
                      [activeLesson.lessonNumber]: !prev[activeLesson.lessonNumber],
                    }))
                  }
                  className="px-3.5 py-1.5 rounded-md bg-[#9C3B32] text-white text-xs font-semibold hover:bg-[#822F27] transition-colors cursor-pointer"
                >
                  {revealedError[activeLesson.lessonNumber]
                    ? 'Hide Diagnosis'
                    : 'Reveal Hidden Flaw & Correction'}
                </button>
                {revealedError[activeLesson.lessonNumber] && (
                  <div className="space-y-2 pt-2 border-t border-[#E5C5C2] text-sm text-[#173038]">
                    <p>
                      <strong className="text-[#9C3B32]">Hidden Flaw:</strong>{' '}
                      {activeLesson.spotTheError.hiddenFlaw}
                    </p>
                    <p>
                      <strong className="text-[#2D5C43]">Controlled Correction:</strong>{' '}
                      {activeLesson.spotTheError.correction}
                    </p>
                  </div>
                )}
              </section>

              {/* 7. Common Mistakes & 8. Verification */}
              <section className="space-y-4">
                <h3 className="text-lg font-bold text-[#084F5A]">
                  07. Common Mistakes &amp; Verification Protocol
                </h3>
                <div className="overflow-x-auto border border-[#CFE3E5] rounded-lg">
                  <table className="w-full text-left text-xs sm:text-sm border-collapse">
                    <thead>
                      <tr className="bg-[#EFF6F6] border-b border-[#CFE3E5]">
                        <th className="p-3 font-bold text-[#084F5A]">Common Mistake</th>
                        <th className="p-3 font-bold text-[#084F5A]">Field Consequence</th>
                        <th className="p-3 font-bold text-[#084F5A]">Engineering Control</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeLesson.commonMistakes.map((m, i) => (
                        <tr key={i} className="border-b border-[#E3EFEF] last:border-b-0">
                          <td className="p-3 font-semibold text-[#084F5A] align-top">
                            {m.mistake}
                          </td>
                          <td className="p-3 text-[#173038] align-top">{m.consequence}</td>
                          <td className="p-3 text-[#2D5C43] align-top">{m.fix}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="bg-[#F4F9F6] border border-[#BDD8C8] rounded-lg p-4 space-y-2">
                  <div className="text-xs font-mono font-bold text-[#2D5C43]">
                    08. ENGINEERING VERIFICATION PROTOCOL (NON-DELEGABLE GATE)
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-sm text-[#173038]">
                    {activeLesson.engineeringVerification.map((v, i) => (
                      <li key={i}>{v}</li>
                    ))}
                  </ul>
                </div>
              </section>

              {/* 9. AI-Assisted Prompt Block */}
              <section className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-[#084F5A]">
                    09. Controlled AI Prompt — {activeLesson.aiAssistedVersion.promptTitle}
                  </h3>
                  <button
                    type="button"
                    onClick={() => handleCopyPrompt(activeLesson.aiAssistedVersion.promptText)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#0B6E7A] text-[#084F5A] text-xs font-semibold hover:bg-[#EFF6F6] transition-colors cursor-pointer"
                  >
                    {copiedPrompt ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#3F7D5C]" />
                        Copied Prompt
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy Prompt
                      </>
                    )}
                  </button>
                </div>

                <pre className="bg-[#083B44] text-[#FAF7F0] rounded-lg p-4 text-xs font-mono whitespace-pre-wrap leading-relaxed overflow-x-auto">
                  {activeLesson.aiAssistedVersion.promptText}
                </pre>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="bg-[#F4F9F6] border border-[#BDD8C8] rounded-md p-3.5">
                    <div className="font-bold text-[#2D5C43] mb-1.5">What AI Does Well</div>
                    <ul className="list-disc list-inside space-y-1 text-[#173038]">
                      {activeLesson.aiAssistedVersion.whatAiDoesWell.map((x, i) => (
                        <li key={i}>{x}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-[#FDF6F5] border border-[#E5C5C2] rounded-md p-3.5">
                    <div className="font-bold text-[#9C3B32] mb-1.5">Where AI Fails</div>
                    <ul className="list-disc list-inside space-y-1 text-[#173038]">
                      {activeLesson.aiAssistedVersion.whereAiFails.map((x, i) => (
                        <li key={i}>{x}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-[#FAF6EC] border border-[#D9C39E] rounded-md p-3.5">
                    <div className="font-bold text-[#084F5A] mb-1.5">Engineer Must Verify</div>
                    <ul className="list-disc list-inside space-y-1 text-[#173038]">
                      {activeLesson.aiAssistedVersion.mustVerify.map((x, i) => (
                        <li key={i}>{x}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>

              {/* 10. Senior Engineer Note */}
              <section className="bg-[#0B6E7A] text-white rounded-lg p-5 space-y-1.5">
                <div className="text-xs font-mono text-[#7AD7DC] font-bold">
                  10. SENIOR ENGINEER&rsquo;S NOTE — {LIB01_META.author}
                </div>
                <p className="text-sm sm:text-base italic leading-relaxed text-[#EDF8F8]">
                  “{activeLesson.seniorEngineerNote}”
                </p>
              </section>

              {/* 11. Interactive Field Checklist */}
              <section className="space-y-3">
                <h3 className="text-lg font-bold text-[#084F5A]">
                  11. Interactive Field Verification Checklist
                </h3>
                <div className="divide-y divide-[#E3EFEF] border border-[#CFE3E5] rounded-lg">
                  {activeLesson.fieldChecklist.map((item, idx) => {
                    const key = `${activeLesson.lessonNumber}-${idx}`;
                    const checked = Boolean(checkedItems[key]);
                    return (
                      <label
                        key={key}
                        className="flex items-start gap-3 p-3 text-sm cursor-pointer hover:bg-[#FAF7F0]"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleChecklist(key)}
                          className="mt-1 h-4 w-4 accent-[#0B6E7A] cursor-pointer"
                        />
                        <span className={checked ? 'line-through text-[#6E8D94]' : 'text-[#173038]'}>
                          {item}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </section>

              {/* 12. Practice Exercise + Self-Check Quiz */}
              <section className="space-y-5 pt-2 border-t border-[#CFE3E5]">
                <div className="bg-[#FAF6EC] border border-[#D9C39E] rounded-lg p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-[#084F5A]">
                      12A. Practice Exercise — {activeLesson.practiceExercise.title}
                    </h3>
                    <span className="text-xs font-mono text-[#8E6F3E]">
                      {activeLesson.practiceExercise.stamp}
                    </span>
                  </div>
                  <p className="text-sm text-[#173038]">
                    <strong>Scenario:</strong> {activeLesson.practiceExercise.scenario}
                  </p>
                  <p className="text-sm text-[#173038]">
                    <strong>Deliverable Task:</strong> {activeLesson.practiceExercise.task}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedExercise((prev) => ({
                        ...prev,
                        [activeLesson.lessonNumber]: !prev[activeLesson.lessonNumber],
                      }))
                    }
                    className="px-3.5 py-1.5 rounded-md bg-[#0B6E7A] text-white text-xs font-semibold hover:bg-[#084F5A] transition-colors cursor-pointer"
                  >
                    {revealedExercise[activeLesson.lessonNumber]
                      ? 'Hide Model Answer'
                      : 'Show Model Answer'}
                  </button>
                  {revealedExercise[activeLesson.lessonNumber] && (
                    <ol className="list-decimal list-inside space-y-1.5 pt-2 border-t border-[#D9C39E] text-sm text-[#173038]">
                      {activeLesson.practiceExercise.modelAnswer.map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ol>
                  )}
                </div>

                {/* Self Check Quiz */}
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-[#084F5A]">
                    12B. Interactive Self-Check Quiz (5 Questions)
                  </h3>
                  {activeLesson.selfCheckQuiz.map((q) => {
                    const qKey = `${activeLesson.lessonNumber}-${q.id}`;
                    const picked = quizAnswers[qKey];
                    const hasPicked = picked !== undefined;
                    const isCorrect = picked === q.correctIndex;
                    return (
                      <div
                        key={qKey}
                        className="border border-[#CFE3E5] rounded-lg p-4 space-y-2.5 bg-[#FAF7F0]"
                      >
                        <div className="text-sm font-semibold text-[#084F5A]">
                          Q{activeLesson.lessonNumber}.{q.id}. {q.question}
                        </div>
                        <div className="grid grid-cols-1 gap-2">
                          {q.options.map((opt, idx) => {
                            const selected = picked === idx;
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() =>
                                  setQuizAnswers((prev) => ({ ...prev, [qKey]: idx }))
                                }
                                className={`text-left px-3 py-2 rounded-md border text-xs sm:text-sm transition-colors cursor-pointer ${
                                  selected
                                    ? idx === q.correctIndex
                                      ? 'bg-[#EFF7F2] border-[#3F7D5C] text-[#2D5C43] font-semibold'
                                      : 'bg-[#FDF6F5] border-[#9C3B32] text-[#9C3B32] font-semibold'
                                    : 'bg-white border-[#CFE3E5] text-[#173038] hover:border-[#0B6E7A]'
                                }`}
                              >
                                <span className="font-mono font-bold mr-2">
                                  {String.fromCharCode(65 + idx)})
                                </span>
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {hasPicked && (
                          <div
                            className={`text-xs p-2.5 rounded-md border ${
                              isCorrect
                                ? 'bg-[#EFF7F2] border-[#BDD8C8] text-[#2D5C43]'
                                : 'bg-[#FDF6F5] border-[#E5C5C2] text-[#9C3B32]'
                            }`}
                          >
                            <strong>{isCorrect ? 'Correct:' : 'Review:'}</strong> {q.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Next / Prev Navigation */}
              <div className="pt-6 border-t border-[#CFE3E5] flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  disabled={activeLesson.lessonNumber <= 1}
                  onClick={() => goToLesson(activeLesson.lessonNumber - 1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[#CFE3E5] text-xs sm:text-sm font-medium text-[#084F5A] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:bg-[#EFF6F6]"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous Lesson
                </button>
                <div className="text-xs text-[#4C6D75] max-w-md text-center">
                  {activeLesson.nextLessonTeaser}
                </div>
                <button
                  type="button"
                  disabled={activeLesson.lessonNumber >= 30}
                  onClick={() => goToLesson(activeLesson.lessonNumber + 1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#0B6E7A] text-white text-xs sm:text-sm font-medium disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:bg-[#084F5A]"
                >
                  Next Lesson
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          </section>
        )}

        {activeTab === 'glossary' && (
          <section className="bg-white border border-[#CFE3E5] rounded-lg p-6 space-y-5">
            <div>
              <h2 className="text-2xl font-bold text-[#084F5A]">
                Bilingual Technical-Office Glossary (EN – AR)
              </h2>
              <p className="text-sm text-[#4C6D75] mt-1">
                Core commercial, drawing, coordination, and verification terminology across Gulf and MENA infrastructure projects.
              </p>
            </div>
            <div className="overflow-x-auto border border-[#CFE3E5] rounded-lg">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-[#EFF6F6] border-b border-[#CFE3E5]">
                    <th className="p-3 font-bold text-[#084F5A]">English Term</th>
                    <th className="p-3 font-bold text-[#084F5A] text-right">المصطلح العربي</th>
                    <th className="p-3 font-bold text-[#084F5A]">Technical-Office Definition</th>
                  </tr>
                </thead>
                <tbody>
                  {LIB01_GLOSSARY_EN_AR.map((g, i) => (
                    <tr key={i} className="border-b border-[#E3EFEF] last:border-b-0">
                      <td className="p-3 font-semibold text-[#084F5A]">{g.en}</td>
                      <td dir="rtl" className="p-3 font-bold text-[#173038] text-right">
                        {g.ar}
                      </td>
                      <td className="p-3 text-[#4C6D75]">{g.definition}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === 'templates' && (
          <section className="space-y-6">
            <div className="bg-white border border-[#CFE3E5] rounded-lg p-6 space-y-5">
              <div>
                <h2 className="text-2xl font-bold text-[#084F5A]">
                  How to Use &amp; 5-Phase Learning Path
                </h2>
                <p className="text-sm text-[#4C6D75] mt-1">{LIB01_HOW_TO_USE.intro}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {LIB01_HOW_TO_USE.pillars.map((p, i) => (
                  <div key={i} className="bg-[#FAF7F0] border border-[#CFE3E5] rounded-md p-4">
                    <div className="font-bold text-sm text-[#084F5A]">{p.label}</div>
                    <p className="text-xs sm:text-sm text-[#4C6D75] mt-1 leading-relaxed">
                      {p.detail}
                    </p>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                {LIB01_LEARNING_PATH.map((lp, i) => (
                  <div
                    key={i}
                    className="border border-[#E3EFEF] rounded-md p-3.5 bg-[#FAF6EC]/80"
                  >
                    <div className="font-bold text-sm text-[#084F5A]">{lp.phase}</div>
                    <div className="text-xs sm:text-sm text-[#173038] mt-0.5">{lp.focus}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-[#CFE3E5] rounded-lg p-6 space-y-4">
              <h2 className="text-xl font-bold text-[#084F5A]">
                Reusable Technical-Office Control Templates (TPL-01 to TPL-05)
              </h2>
              <div className="space-y-4">
                {LIB01_TEMPLATES.map((t) => (
                  <div key={t.id} className="border border-[#CFE3E5] rounded-lg p-4 bg-[#FAF7F0]">
                    <div className="font-bold text-sm text-[#084F5A]">
                      {t.id} — {t.title}
                    </div>
                    <div className="text-xs sm:text-sm text-[#4C6D75] mt-1">{t.purpose}</div>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs font-mono text-[#084F5A]">
                      {t.columnsOrFields.map((c, idx) => (
                        <span
                          key={idx}
                          className="bg-white border border-[#B4D3D6] px-2.5 py-1 rounded-sm"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-[#CFE3E5] rounded-lg p-6 space-y-4">
              <h2 className="text-xl font-bold text-[#084F5A]">
                Authoritative Frameworks &amp; Verification Rules
              </h2>
              <div className="overflow-x-auto border border-[#CFE3E5] rounded-lg">
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="bg-[#EFF6F6] border-b border-[#CFE3E5]">
                      <th className="p-3 font-bold text-[#084F5A]">Standard Family</th>
                      <th className="p-3 font-bold text-[#084F5A]">Engineering Domain</th>
                      <th className="p-3 font-bold text-[#084F5A]">Verification Gate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {LIB01_REFERENCES.map((r, i) => (
                      <tr key={i} className="border-b border-[#E3EFEF] last:border-b-0">
                        <td className="p-3 font-semibold text-[#084F5A]">{r.organization}</td>
                        <td className="p-3 text-[#173038]">{r.domain}</td>
                        <td className="p-3 text-[#8E6F3E]">{r.verificationNote}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {activeTab === 'qc' && (
          <section className="space-y-6">
            <div className="bg-white border border-[#CFE3E5] rounded-lg p-6 space-y-4">
              <h2 className="text-2xl font-bold text-[#084F5A]">
                Library 01 Production Quality Control (QC) Report
              </h2>
              <p className="text-sm text-[#4C6D75]">
                Complete structural inventory confirming chapter depth, verification safeguards, worked examples, and zero invented client/project data.
              </p>
              <div className="overflow-x-auto border border-[#CFE3E5] rounded-lg">
                <table className="w-full text-left text-xs sm:text-sm border-collapse tabular-nums">
                  <thead>
                    <tr className="bg-[#EFF6F6] border-b border-[#CFE3E5]">
                      <th className="p-2.5 font-bold text-[#084F5A]">Lesson</th>
                      <th className="p-2.5 font-bold text-[#084F5A]">Module</th>
                      <th className="p-2.5 font-bold text-[#084F5A]">Title</th>
                      <th className="p-2.5 font-bold text-[#084F5A]">Focus</th>
                      <th className="p-2.5 font-bold text-[#084F5A] text-right">Words</th>
                    </tr>
                  </thead>
                  <tbody>
                    {LIB01_QC_METRICS.perLessonWords.map((row) => (
                      <tr
                        key={row.lessonNumber}
                        className="border-b border-[#E3EFEF] last:border-b-0 hover:bg-[#FAF7F0]"
                      >
                        <td className="p-2.5 font-mono text-[#084F5A]">
                          L{String(row.lessonNumber).padStart(2, '0')}
                        </td>
                        <td className="p-2.5 font-mono text-[#4C6D75]">
                          M{String(row.moduleNumber).padStart(2, '0')}
                        </td>
                        <td className="p-2.5 font-medium text-[#173038]">{row.title}</td>
                        <td className="p-2.5 text-[#4C6D75]">{row.disciplineFocus}</td>
                        <td className="p-2.5 text-right font-mono font-semibold text-[#084F5A]">
                          {row.actualWords.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-[#FAF6EC] border border-[#D9C39E] rounded-lg p-6 space-y-4">
              <h2 className="text-xl font-bold text-[#084F5A]">
                {LIB01_LIMITS_OF_BOOK.title}
              </h2>
              <p className="text-sm text-[#173038]">{LIB01_LIMITS_OF_BOOK.intro}</p>
              <div className="space-y-3">
                {LIB01_LIMITS_OF_BOOK.limits.map((lim, i) => (
                  <div key={i} className="bg-white border border-[#D9C39E] rounded-md p-4">
                    <div className="font-bold text-sm text-[#084F5A]">{lim.heading}</div>
                    <p className="text-xs sm:text-sm text-[#4C6D75] mt-1 leading-relaxed">
                      {lim.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-[#D5E6E7] bg-[#FAF8F2] mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#4C6D75]">
          <div>
            © {LIB01_META.publisher} · {LIB01_META.brandEn} (<span dir="rtl">{LIB01_META.brandAr}</span>) · Authored by {LIB01_META.author}
          </div>
          <div className="font-medium text-[#084F5A]">
            {LIB01_META.philosophy}
          </div>
        </div>
      </footer>
    </div>
  );
};
