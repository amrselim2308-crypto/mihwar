import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Compass,
  Copy,
  GraduationCap,
  Layers,
  Moon,
  Search,
  Square,
  Sun,
  X,
} from 'lucide-react';
import { MihwarBrandIcon } from './MihwarBrandIcon';
import { LockedContentNotice } from '@/components/ContentAccessGate';
import { PlatformLauncherBar, type PlatformMode } from './PlatformLauncherBar';
import { PWAInstallButton } from './PWAInstallButton';
import {
  ACADEMY_STATS,
  ACADEMY_TRACKS,
  ALL_ACADEMY_COURSES,
  B2B_ENTERPRISE_PROGRAMS,
  CAREER_ROLE_MAPPINGS,
  CourseLevel,
  CourseSpec,
  ENTERPRISE_DELIVERY_CYCLE,
  FIVE_LEVEL_METHODOLOGY,
  TRAINER_PROFILE,
  getCourseById,
} from '../data/academy';

export type AcademyTab = 'courses' | 'b2b' | 'careers' | 'methodology';
type CourseInnerTab = 'syllabus' | 'practice' | 'assessment';

interface AcademyHubProps {
  onSwitchMode: (mode: PlatformMode) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  initialTab?: AcademyTab;
  initialCourseId?: number;
}

const STORAGE_KEYS = {
  completedLessons: 'mihwar_academy_completed_lessons',
  completedDeliverables: 'mihwar_academy_completed_deliverables',
};

function readBoolMap(key: string): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, boolean>;
  } catch {
    return {};
  }
}

function writeBoolMap(key: string, map: Record<string, boolean>): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

export const AcademyHub: React.FC<AcademyHubProps> = ({
  onSwitchMode,
  isDark,
  onToggleTheme,
  initialTab = 'courses',
  initialCourseId = 1,
}) => {
  const [activeTab, setActiveTab] = useState<AcademyTab>(initialTab);
  const [selectedTrackId, setSelectedTrackId] = useState<number | 'all'>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | CourseLevel>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCourseId, setSelectedCourseId] = useState<number>(initialCourseId);
  const [courseInnerTab, setCourseInnerTab] =
    useState<CourseInnerTab>('syllabus');
  const [expandedLessons, setExpandedLessons] = useState<
    Record<string, boolean>
  >({});

  const [completedLessons, setCompletedLessons] = useState<
    Record<string, boolean>
  >(() => readBoolMap(STORAGE_KEYS.completedLessons));
  const [completedDeliverables, setCompletedDeliverables] = useState<
    Record<string, boolean>
  >(() => readBoolMap(STORAGE_KEYS.completedDeliverables));

  // B2B interactive states
  const [selectedB2BId, setSelectedB2BId] = useState<number>(1);
  const [selectedCycleStage, setSelectedCycleStage] = useState<number>(1);
  const [cohortSize, setCohortSize] = useState<number>(10);
  const [workEnvironment, setWorkEnvironment] = useState<
    'مكتب فني' | 'تنفيذ وموقع' | 'فريق هجين (مكتب + موقع)'
  >('فريق هجين (مكتب + موقع)');
  const [copiedScope, setCopiedScope] = useState<boolean>(false);

  // Career & Methodology interactive states
  const [selectedCareerId, setSelectedCareerId] = useState<string>(
    CAREER_ROLE_MAPPINGS[0].id
  );
  const [selectedMethodStep, setSelectedMethodStep] = useState<number>(1);

  useEffect(() => {
    writeBoolMap(STORAGE_KEYS.completedLessons, completedLessons);
  }, [completedLessons]);

  useEffect(() => {
    writeBoolMap(STORAGE_KEYS.completedDeliverables, completedDeliverables);
  }, [completedDeliverables]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_ACADEMY_COURSES.filter((course) => {
      if (selectedTrackId !== 'all' && course.trackId !== selectedTrackId) {
        return false;
      }
      if (levelFilter !== 'all' && course.level !== levelFilter) {
        return false;
      }
      if (!q) return true;
      return (
        course.titleAr.toLowerCase().includes(q) ||
        course.titleEn.toLowerCase().includes(q) ||
        course.code.toLowerCase().includes(q) ||
        course.definition.toLowerCase().includes(q) ||
        course.competencies.some((c) => c.toLowerCase().includes(q)) ||
        course.modules.some((m) =>
          m.lessons.some(
            (l) =>
              l.title.toLowerCase().includes(q) ||
              l.keyTerms.some((t) => t.term.toLowerCase().includes(q))
          )
        )
      );
    });
  }, [selectedTrackId, levelFilter, searchQuery]);

  const activeCourse: CourseSpec = useMemo(() => {
    return (
      filteredCourses.find((c) => c.id === selectedCourseId) ??
      filteredCourses[0] ??
      getCourseById(selectedCourseId) ??
      ALL_ACADEMY_COURSES[0]
    );
  }, [filteredCourses, selectedCourseId]);

  const activeTrack = useMemo(() => {
    return (
      ACADEMY_TRACKS.find((t) => t.id === activeCourse.trackId) ??
      ACADEMY_TRACKS[0]
    );
  }, [activeCourse.trackId]);

  const openLessonId = useMemo(
    () => activeCourse.modules.flatMap((module) => module.lessons)[0]?.id ?? null,
    [activeCourse]
  );

  const activeCourseIndex = useMemo(() => {
    return filteredCourses.findIndex((c) => c.id === activeCourse.id);
  }, [filteredCourses, activeCourse.id]);

  const activeB2B = useMemo(() => {
    return (
      B2B_ENTERPRISE_PROGRAMS.find((p) => p.id === selectedB2BId) ??
      B2B_ENTERPRISE_PROGRAMS[0]
    );
  }, [selectedB2BId]);

  const activeCycleStageObj = useMemo(() => {
    return (
      ENTERPRISE_DELIVERY_CYCLE.find(
        (s) => s.stageNumber === selectedCycleStage
      ) ?? ENTERPRISE_DELIVERY_CYCLE[0]
    );
  }, [selectedCycleStage]);

  const activeCareer = useMemo(() => {
    return (
      CAREER_ROLE_MAPPINGS.find((r) => r.id === selectedCareerId) ??
      CAREER_ROLE_MAPPINGS[0]
    );
  }, [selectedCareerId]);

  const activeMethodObj = useMemo(() => {
    return (
      FIVE_LEVEL_METHODOLOGY.find((m) => m.step === selectedMethodStep) ??
      FIVE_LEVEL_METHODOLOGY[0]
    );
  }, [selectedMethodStep]);

  const toggleLessonComplete = (lessonId: string) => {
    setCompletedLessons((prev) => ({
      ...prev,
      [lessonId]: !prev[lessonId],
    }));
  };

  const toggleDeliverableComplete = (key: string) => {
    setCompletedDeliverables((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const toggleLessonExpand = (lessonId: string) => {
    setExpandedLessons((prev) => ({
      ...prev,
      [lessonId]: prev[lessonId] === undefined ? false : !prev[lessonId],
    }));
  };

  const jumpToCourse = (courseId: number) => {
    const target = getCourseById(courseId);
    if (!target) return;
    setSearchQuery('');
    setLevelFilter('all');
    setSelectedTrackId('all');
    setSelectedCourseId(target.id);
    setCourseInnerTab('syllabus');
    setActiveTab('courses');
    requestAnimationFrame(() => {
      const el = document.getElementById('academy-course-dossier');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const courseLessonStats = (course: CourseSpec) => {
    const allIds = course.modules.flatMap((m) => m.lessons.map((l) => l.id));
    const done = allIds.filter((id) => completedLessons[id]).length;
    return { done, total: allIds.length };
  };

  const totalCompletedLessonsCount = useMemo(() => {
    return Object.values(completedLessons).filter(Boolean).length;
  }, [completedLessons]);

  const b2bScopeBrief = useMemo(() => {
    return [
      `البرنامج المؤسسي: ${activeB2B.titleAr} (${activeB2B.code})`,
      `الفئة المستهدفة: ${activeB2B.targetTeam}`,
      `طبيعة التشغيل: ${workEnvironment} | عدد المشاركين: ${cohortSize} متدربًا`,
      `المدة والإيقاع: ${activeB2B.durationLabel} (${activeB2B.cohortFormat})`,
      `الفجوة التشغيلية المستهدفة: ${activeB2B.operationalGap}`,
      `أبرز المخرجات: ${activeB2B.practicalOutputs.join(' — ')}`,
      `مؤشرات الأداء المستهدفة: ${activeB2B.targetKPIs.join(' — ')}`,
    ].join('\n');
  }, [activeB2B, cohortSize, workEnvironment]);

  const handleCopyScope = async () => {
    try {
      await navigator.clipboard.writeText(b2bScopeBrief);
      setCopiedScope(true);
      setTimeout(() => setCopiedScope(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  return (
    <div
      id="academy-top"
      dir="rtl"
      className="min-h-screen flex flex-col bg-[#FAF7F0] text-[#173038] dark:bg-[#081418] dark:text-[#E5F2F3] font-sans transition-colors duration-200"
    >
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#FAF8F2]/95 dark:bg-[#0B1B21]/95 backdrop-blur-md border-b border-[#D5E6E7] dark:border-[#1B3A44]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => onSwitchMode('literary')}
            title="العودة للرئيسية"
            className="inline-flex items-center gap-2.5 text-[#084F5A] dark:text-[#E5F2F3] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MihwarBrandIcon className="w-9 h-9" />
            <span className="font-editorial font-bold text-xl tracking-tight">
              مِحور
            </span>
          </button>

          <nav
            aria-label="التنقل الرئيسي للمنظومة التدريبية"
            className="hidden md:flex items-center gap-4 lg:gap-6 text-sm font-medium text-[#2A4E57] dark:text-[#B4D3D8]"
          >
            <button
              type="button"
              onClick={() => setActiveTab('courses')}
              className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeTab === 'courses'
                  ? 'text-[#084F5A] dark:text-[#7AD7DC] font-bold'
                  : 'hover:text-[#0B6E7A] dark:hover:text-[#7AD7DC]'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-md inline-flex items-center justify-center shrink-0 transition-colors ${
                  activeTab === 'courses'
                    ? 'bg-[#0B6E7A] text-white'
                    : 'bg-[#E3F5F6] dark:bg-[#13333D] text-[#0B6E7A] dark:text-[#56C8CE]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span>المسارات والكورسات (60)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('b2b')}
              className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeTab === 'b2b'
                  ? 'text-[#8E6F3E] dark:text-[#DEC28F] font-bold'
                  : 'hover:text-[#0B6E7A] dark:hover:text-[#7AD7DC]'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-md inline-flex items-center justify-center shrink-0 transition-colors ${
                  activeTab === 'b2b'
                    ? 'bg-[#8E6F3E] text-white'
                    : 'bg-[#F4ECE0] dark:bg-[#23251D] text-[#8E6F3E] dark:text-[#DEC28F]'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span>برامج الشركات B2B</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('careers')}
              className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeTab === 'careers'
                  ? 'text-[#085A6B] dark:text-[#7AD7DC] font-bold'
                  : 'hover:text-[#0B6E7A] dark:hover:text-[#7AD7DC]'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-md inline-flex items-center justify-center shrink-0 transition-colors ${
                  activeTab === 'careers'
                    ? 'bg-[#085A6B] text-white'
                    : 'bg-[#DFF2F5] dark:bg-[#143742] text-[#085A6B] dark:text-[#7AD7DC]'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span>المسارات الوظيفية</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('methodology')}
              className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeTab === 'methodology'
                  ? 'text-[#0B6E7A] dark:text-[#56C8CE] font-bold'
                  : 'hover:text-[#0B6E7A] dark:hover:text-[#7AD7DC]'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-md inline-flex items-center justify-center shrink-0 transition-colors ${
                  activeTab === 'methodology'
                    ? 'bg-[#1D9BA6] text-white'
                    : 'bg-[#E3F5F6] dark:bg-[#13333D] text-[#0B6E7A] dark:text-[#56C8CE]'
                }`}
              >
                <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span>المنهجية والهوية</span>
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={() => onSwitchMode('literary')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-gradient-to-l from-[#0B6E7A] to-[#1D9BA6] text-white hover:from-[#085964] hover:to-[#178791] shadow-xs transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Layers className="w-4 h-4" aria-hidden="true" />
              <span>الكتب والإصدارات</span>
            </button>
          </div>
        </div>

        {/* Mobile Tab Navigation */}
        <div className="md:hidden border-t border-[#DCEBEB] dark:border-[#1B3A44] px-4 py-2 flex items-center gap-2 overflow-x-auto text-xs bg-[#F3F8F8] dark:bg-[#0B1B21]">
          {(
            [
              { id: 'courses', label: 'الكورسات (60)', Icon: BookOpen },
              { id: 'b2b', label: 'برامج الشركات B2B', Icon: Building2 },
              { id: 'careers', label: 'المسارات الوظيفية', Icon: Briefcase },
              { id: 'methodology', label: 'المنهجية والهوية', Icon: Compass },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeTab === id
                  ? 'bg-[#0B6E7A] text-white font-semibold shadow-xs'
                  : 'text-[#2A4E57] dark:text-[#B4D3D8] bg-white/70 dark:bg-[#122A33]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </header>

      <PlatformLauncherBar
        currentMode="academy"
        onSwitchMode={onSwitchMode}
        onJumpToAcademyTab={(t) => setActiveTab(t)}
      />

      {/* Editorial Context Header & Distinct Academy Offers */}
      <section className="border-b border-[#D5E6E7] dark:border-[#1B3A44] bg-gradient-to-l from-[#FFFFFF] via-[#FAF7F0] to-[#F1FAFA] dark:from-[#0B1B21] dark:via-[#081418] dark:to-[#0C2128]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-bold text-[#0B6E7A] dark:text-[#56C8CE]">
              {TRAINER_PROFILE.platformNameAr} · إعداد وتصميم المنهجية:{' '}
              {TRAINER_PROFILE.authorNameAr} ({TRAINER_PROFILE.authorNameEn})
            </p>
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-[#274F57] dark:text-[#B4D3D8] tabular-nums hidden sm:inline">
                الإنجاز الشخصي: {totalCompletedLessonsCount} /{' '}
                {ACADEMY_STATS.totalLessons} درسًا
              </span>
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={isDark ? 'التبديل للوضع النهاري' : 'التبديل للوضع الليلي'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-bold rounded-lg border border-[#C6DEE0] dark:border-[#1E404C] bg-white dark:bg-[#0E2027] text-[#084F5A] dark:text-[#E5F2F3] hover:border-[#2CB1B8] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                {isDark ? <Sun className="w-4 h-4 text-[#DEC28F]" /> : <Moon className="w-4 h-4 text-[#0B6E7A]" />}
                <span>{isDark ? 'الوضع النهاري' : 'الوضع الليلي'}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl space-y-2.5">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#084F5A] dark:text-white leading-tight">
                المنظومة الأكاديمية والعملية للتأهيل الهندسي والإداري
              </h1>
              <p className="text-base text-[#274F57] dark:text-[#C5E4E8] leading-relaxed">
                بنية معرفية متكاملة تربط الفهم العلمي بالتحليل الهندسي والتنفيذ
                الميداني وإثبات المهارة عبر {ACADEMY_STATS.totalCourses} كورسًا
                تدريبيًا مستقلًا، و{ACADEMY_STATS.totalB2BPrograms} برامج
                تدريب مؤسسي للشركات.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#DCEBEB] dark:border-[#1B3A44] shrink-0">
              <div>
                <div className="text-2xl font-extrabold text-[#084F5A] dark:text-[#7AD7DC] tabular-nums">
                  {ACADEMY_STATS.totalCourses}
                </div>
                <div className="text-xs sm:text-sm font-medium text-[#35565E] dark:text-[#B4D3D8]">
                  كورسًا تدريبيًا
                </div>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-[#0B6E7A] dark:text-[#56C8CE] tabular-nums">
                  {ACADEMY_STATS.totalTracks}
                </div>
                <div className="text-xs sm:text-sm font-medium text-[#35565E] dark:text-[#B4D3D8]">
                  مسارات تخصصية
                </div>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-[#084F5A] dark:text-white tabular-nums">
                  {ACADEMY_STATS.totalHours}
                </div>
                <div className="text-xs sm:text-sm font-medium text-[#35565E] dark:text-[#B4D3D8]">
                  ساعة تدريبية
                </div>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-[#B45309] dark:text-[#FCD34D] tabular-nums">
                  {ACADEMY_STATS.totalB2BPrograms}
                </div>
                <div className="text-xs sm:text-sm font-medium text-[#35565E] dark:text-[#B4D3D8]">
                  برامج مؤسسية B2B
                </div>
              </div>
            </div>
          </div>

          {/* 3 Highlighted Academy & B2B Offers Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab('courses');
                setLevelFilter('تأسيسي');
              }}
              className="text-right p-4 rounded-xl bg-[#ECFDF5] dark:bg-[#0F352A] border border-[#6EE7B7] dark:border-[#1E6B52] hover:shadow-sm transition-all cursor-pointer space-y-1"
            >
              <div className="text-xs font-extrabold text-[#047857] dark:text-[#6EE7B7]">
                ★ مفتوح التصفح · المستوى التأسيسي
              </div>
              <div className="text-base font-extrabold text-[#064E3B] dark:text-white">
                تصفح المسارات التأسيسية والمحتوى الكامل مجانًا
              </div>
              <div className="text-xs sm:text-sm text-[#1F4E43] dark:text-[#CBE6DC]">
                جميع خطط الدروس والمشاريع التطبيقية ومعايير التقييم متاحة للمعاينة الفورية.
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('b2b')}
              className="text-right p-4 rounded-xl bg-[#FAF6EC] dark:bg-[#231D12] border border-[#D9C39E] dark:border-[#4D4127] hover:shadow-sm transition-all cursor-pointer space-y-1"
            >
              <div className="text-xs font-extrabold text-[#92400E] dark:text-[#FCD34D]">
                ◆ عروض باقات الشركات والمكاتب الهندسية (B2B)
              </div>
              <div className="text-base font-extrabold text-[#78531E] dark:text-white">
                برامج تأهيل الفرق (8 أسابيع · 5–15 مهندسًا)
              </div>
              <div className="text-xs sm:text-sm text-[#524426] dark:text-[#E8D8B9]">
                صمّم نطاق الدفعة التدريبية لشركتك مع مخرجات تشغيلية ومؤشرات KPIs جاهزة.
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('careers')}
              className="text-right p-4 rounded-xl bg-white dark:bg-[#0E2027] border border-[#CFE4E6] dark:border-[#1B3A44] hover:border-[#2CB1B8] hover:shadow-sm transition-all cursor-pointer space-y-1"
            >
              <div className="text-xs font-extrabold text-[#0B6E7A] dark:text-[#56C8CE]">
                ◆ خريطة التأهيل الوظيفي
              </div>
              <div className="text-base font-extrabold text-[#084F5A] dark:text-white">
                مسارات متخصصة من المبتدئ حتى مدير المشروع
              </div>
              <div className="text-xs sm:text-sm text-[#274F57] dark:text-[#B4D3D8]">
                اربط الكورسات الأساسية والداعمة بالملف المهني المطلوب في السوق.
              </div>
            </button>
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* ================= TAB 1: 60 COURSES & 10 TRACKS ================= */}
        {activeTab === 'courses' && (
          <div className="space-y-6">
            {/* Search & Filters */}
            <div className="bg-white dark:bg-[#0E2027] border border-[#D5E6E7] dark:border-[#1B3A44] rounded-xl p-4 sm:p-5 space-y-4">
              <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#5E7E86] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ابحث باسم الكورس، الكود (MIH-15)، المصطلح الفني أو المهارة..."
                    className="w-full pr-10 pl-9 py-2.5 text-sm rounded-lg border border-[#C6DEE0] dark:border-[#1E404C] bg-[#FAF7F0] dark:bg-[#081418] text-[#173038] dark:text-white placeholder:text-[#5E7E86] focus:outline-none focus:border-[#0B6E7A]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="مسح البحث"
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5E7E86] hover:text-[#0B6E7A] dark:hover:text-[#7AD7DC] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1 p-1 rounded-lg bg-[#EFF6F6] dark:bg-[#081418] border border-[#DCEBEB] dark:border-[#1B3A44] overflow-x-auto">
                  {(['all', 'تأسيسي', 'متوسط', 'متقدم'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setLevelFilter(lvl)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                        levelFilter === lvl
                          ? 'bg-[#0B6E7A] text-white dark:bg-[#2CB1B8] dark:text-[#062E35]'
                          : 'text-[#3F636B] dark:text-[#9FC2C7] hover:text-[#0B6E7A] dark:hover:text-[#7AD7DC]'
                      }`}
                    >
                      {lvl === 'all' ? 'كل المستويات' : lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Track Filter Grid */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedTrackId('all')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    selectedTrackId === 'all'
                      ? 'bg-[#0B6E7A] text-white border-[#0B6E7A] dark:bg-[#2CB1B8] dark:text-[#062E35] dark:border-[#2CB1B8]'
                      : 'bg-[#FAF7F0] dark:bg-[#081418] text-[#2F535C] dark:text-[#C5DFE3] border-[#D5E6E7] dark:border-[#1B3A44] hover:border-[#2CB1B8]'
                  }`}
                >
                  جميع المسارات (60)
                </button>
                {ACADEMY_TRACKS.map((track) => {
                  const isActive = selectedTrackId === track.id;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => {
                        setSelectedTrackId(track.id);
                        const firstInTrack = ALL_ACADEMY_COURSES.find(
                          (c) => c.trackId === track.id
                        );
                        if (firstInTrack) setSelectedCourseId(firstInTrack.id);
                      }}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-[#0B6E7A] text-white border-[#0B6E7A] dark:bg-[#2CB1B8] dark:text-[#062E35] dark:border-[#2CB1B8]'
                          : 'bg-[#FAF7F0] dark:bg-[#081418] text-[#2F535C] dark:text-[#C5DFE3] border-[#D5E6E7] dark:border-[#1B3A44] hover:border-[#2CB1B8]'
                      }`}
                    >
                      {String(track.id).padStart(2, '0')}. {track.titleAr}
                    </button>
                  );
                })}
              </div>

              {selectedTrackId !== 'all' && (
                <div className="pt-2 border-t border-[#DCEBEB] dark:border-[#1B3A44] text-xs sm:text-sm text-[#3F636B] dark:text-[#9FC2C7] flex flex-wrap items-center justify-between gap-2">
                  <span>
                    <strong className="text-[#084F5A] dark:text-white">
                      {ACADEMY_TRACKS.find((t) => t.id === selectedTrackId)?.titleAr}:
                    </strong>{' '}
                    {ACADEMY_TRACKS.find((t) => t.id === selectedTrackId)?.summary}
                  </span>
                  <span className="text-xs text-[#0B6E7A] dark:text-[#56C8CE] tabular-nums">
                    {filteredCourses.length} كورسات مطابقة
                  </span>
                </div>
              )}
            </div>

            {/* Two-Pane Course Selector + Deep Dossier Reader */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Course Index List */}
              <aside className="lg:col-span-4 bg-white dark:bg-[#0E2027] border border-[#D5E6E7] dark:border-[#1B3A44] rounded-xl overflow-hidden lg:sticky lg:top-20">
                <div className="px-4 py-3 border-b border-[#DCEBEB] dark:border-[#1B3A44] flex items-center justify-between bg-[#F3F8F8] dark:bg-[#122A33]">
                  <span className="text-xs font-bold text-[#084F5A] dark:text-white">
                    فهرس الكورسات المطابقة
                  </span>
                  <span className="text-xs text-[#4C6D75] dark:text-[#9FC2C7] tabular-nums">
                    {filteredCourses.length} / {ALL_ACADEMY_COURSES.length}
                  </span>
                </div>

                {filteredCourses.length === 0 ? (
                  <div className="p-6 text-center space-y-3">
                    <p className="text-sm text-[#3F636B] dark:text-[#9FC2C7]">
                      لا توجد كورسات تطابق معايير البحث الحالية.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setLevelFilter('all');
                        setSelectedTrackId('all');
                      }}
                      className="px-3 py-1.5 text-xs font-semibold rounded-md bg-[#0B6E7A] text-white cursor-pointer"
                    >
                      إعادة ضبط الفلاتر
                    </button>
                  </div>
                ) : (
                  <div className="max-h-[620px] overflow-y-auto divide-y divide-[#E5F1F2] dark:divide-[#1B3A44]">
                    {filteredCourses.map((course) => {
                      const isSelected = course.id === activeCourse.id;
                      const stats = courseLessonStats(course);
                      const isFoundation = course.level === 'تأسيسي';
                      return (
                        <button
                          key={course.id}
                          type="button"
                          onClick={() => {
                            setSelectedCourseId(course.id);
                            setCourseInnerTab('syllabus');
                          }}
                          className={`w-full text-right px-4 py-3.5 transition-colors cursor-pointer block ${
                            isSelected
                              ? 'bg-[#0B6E7A] text-white dark:bg-[#133843]'
                              : 'hover:bg-[#F3F8F8] dark:hover:bg-[#122A33]'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1">
                            <span
                              className={`text-xs font-semibold tabular-nums ${
                                isSelected
                                  ? 'text-[#F2DFBE]'
                                  : 'text-[#2E545D] dark:text-[#9FC2C7]'
                              }`}
                            >
                              {course.code} · {course.level} · {course.hours} ساعة
                              {stats.done > 0
                                ? ` · منجز ${stats.done}/${stats.total}`
                                : ''}
                            </span>
                            {isFoundation && (
                              <span
                                className={`text-xs font-extrabold px-2 py-0.5 rounded ${
                                  isSelected
                                    ? 'bg-emerald-500 text-white'
                                    : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                }`}
                              >
                                مفتوح مجانًا
                              </span>
                            )}
                          </div>
                          <div
                            className={`text-sm font-bold leading-snug ${
                              isSelected
                                ? 'text-white'
                                : 'text-[#084F5A] dark:text-white'
                            }`}
                          >
                            {course.titleAr}
                          </div>
                          <div
                            dir="ltr"
                            className={`text-xs mt-0.5 text-right truncate ${
                              isSelected
                                ? 'text-[#DDF3F4]'
                                : 'text-[#3F636B] dark:text-[#9FC2C7]'
                            }`}
                          >
                            {course.titleEn}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </aside>

              {/* Active Course Full Dossier */}
              <article
                id="academy-course-dossier"
                className="lg:col-span-8 bg-white dark:bg-[#0E2027] border border-[#D5E6E7] dark:border-[#1B3A44] rounded-xl overflow-hidden"
              >
                {/* Course Header */}
                <div className="p-6 sm:p-8 border-b border-[#DCEBEB] dark:border-[#1B3A44] space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#2E545D] dark:text-[#9FC2C7] tabular-nums">
                    <span className="flex flex-wrap items-center gap-2">
                      <span>
                        {activeCourse.code} · المسار {activeTrack.id}:{' '}
                        {activeTrack.titleAr} · {activeCourse.level} ·{' '}
                        {activeCourse.hours} ساعة مقترحة
                      </span>
                      {activeCourse.level === 'تأسيسي' && (
                        <span className="px-2.5 py-0.5 rounded bg-emerald-600 text-white font-extrabold">
                          ★ مسار تأسيسي مفتوح مجانًا
                        </span>
                      )}
                    </span>
                    <span className="font-semibold text-[#0B6E7A] dark:text-[#56C8CE]">
                      إنجاز الدروس: {courseLessonStats(activeCourse).done} /{' '}
                      {courseLessonStats(activeCourse).total}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#084F5A] dark:text-white leading-snug">
                      {activeCourse.titleAr}
                    </h2>
                    <p
                      dir="ltr"
                      className="text-sm font-medium text-[#4C6D75] dark:text-[#9FC2C7] text-right"
                    >
                      {activeCourse.titleEn}
                    </p>
                  </div>

                  <p className="text-sm sm:text-base text-[#23424A] dark:text-[#D5ECEE] leading-relaxed">
                    {activeCourse.definition}
                  </p>

                  {/* Problem & Objective 2-column executive block */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                    <div className="p-4 rounded-lg bg-[#F3F8F8] dark:bg-[#122A33] border border-[#DCEBEB] dark:border-[#1B3A44] space-y-1.5">
                      <h3 className="text-xs font-bold text-[#0B6E7A] dark:text-[#56C8CE]">
                        الفجوة والمشكلة التي يعالجها الكورس
                      </h3>
                      <p className="text-xs sm:text-sm text-[#23424A] dark:text-[#D5ECEE] leading-relaxed">
                        {activeCourse.problemAddressed}
                      </p>
                    </div>
                    <div className="p-4 rounded-lg bg-[#F3F8F8] dark:bg-[#122A33] border border-[#DCEBEB] dark:border-[#1B3A44] space-y-1.5">
                      <h3 className="text-xs font-bold text-[#084F5A] dark:text-[#56C8CE]">
                        الهدف التعليمي العام
                      </h3>
                      <p className="text-xs sm:text-sm text-[#23424A] dark:text-[#D5ECEE] leading-relaxed">
                        {activeCourse.generalObjective}
                      </p>
                    </div>
                  </div>

                  {/* Audience, Prerequisites & Competencies */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                    <div className="space-y-1">
                      <span className="font-bold text-[#084F5A] dark:text-white">
                        الفئة المستهدفة:{' '}
                      </span>
                      <span className="text-[#3F636B] dark:text-[#B4D3D8]">
                        {activeCourse.targetAudience}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <span className="font-bold text-[#084F5A] dark:text-white">
                        المتطلبات المسبقة:{' '}
                      </span>
                      <span className="text-[#3F636B] dark:text-[#B4D3D8]">
                        {activeCourse.prerequisites}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xs font-bold text-[#084F5A] dark:text-white">
                      الكفاءات المهنية المكتسبة
                    </h3>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm text-[#2F535C] dark:text-[#C5DFE3]">
                      {activeCourse.competencies.map((comp, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-[#0B6E7A] dark:text-[#56C8CE] font-bold tabular-nums shrink-0">
                            {String(idx + 1).padStart(2, '0')}.
                          </span>
                          <span>{comp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Inner Dossier Tabs */}
                  <div className="pt-3 border-t border-[#DCEBEB] dark:border-[#1B3A44] flex flex-wrap gap-2">
                    {(
                      [
                        { id: 'syllabus', label: 'الوحدات والدروس التفصيلية' },
                        { id: 'practice', label: 'التمارين والمشروع التطبيقي' },
                        { id: 'assessment', label: 'التقييم ومخرجات التعلم' },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setCourseInnerTab(t.id)}
                        className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                          courseInnerTab === t.id
                            ? 'bg-[#0B6E7A] text-white dark:bg-[#2CB1B8] dark:text-[#062E35]'
                            : 'bg-[#EFF6F6] dark:bg-[#122A33] text-[#2F535C] dark:text-[#C5DFE3] hover:text-[#0B6E7A] dark:hover:text-[#7AD7DC]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Inner Dossier Content */}
                <div className="p-6 sm:p-8 space-y-6">
                  {courseInnerTab === 'syllabus' && (
                    <div className="space-y-8">
                      {activeCourse.modules.map((mod) => (
                        <section key={mod.moduleNumber} className="space-y-4">
                          <div className="pb-3 border-b border-[#DCEBEB] dark:border-[#1B3A44]">
                            <div className="text-xs font-bold text-[#0B6E7A] dark:text-[#56C8CE] tabular-nums">
                              الوحدة {String(mod.moduleNumber).padStart(2, '0')}
                            </div>
                            <h3 className="font-serif text-xl font-bold text-[#084F5A] dark:text-white mt-0.5">
                              {mod.title}
                            </h3>
                            <p className="text-xs sm:text-sm text-[#3F636B] dark:text-[#9FC2C7] mt-1">
                              {mod.summary}
                            </p>
                          </div>

                          <div className="space-y-4">
                            {mod.lessons.map((lesson, lIdx) => {
                              const isExpanded =
                                expandedLessons[lesson.id] ?? true;
                              const isDone = Boolean(
                                completedLessons[lesson.id]
                              );
                              const isLocked = lesson.id !== openLessonId;
                              return (
                                <div
                                  key={lesson.id}
                                  className="rounded-xl border border-[#D9E1EC] dark:border-[#25354D] bg-[#FAF7F0] dark:bg-[#0A1A20] overflow-hidden"
                                >
                                  <div className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 bg-[#EFF6F6] dark:bg-[#122A33]">
                                    <div className="flex items-center gap-3 min-w-0">
                                      <button
                                        type="button"
                                        disabled={isLocked}
                                        onClick={() =>
                                          !isLocked && toggleLessonComplete(lesson.id)
                                        }
                                        aria-label={
                                          isDone
                                            ? 'إلغاء تحديد الدرس كمكتمل'
                                            : 'تحديد الدرس كمكتمل'
                                        }
                                        className="text-[#084F5A] dark:text-[#56C8CE] shrink-0 cursor-pointer"
                                      >
                                        {isDone ? (
                                          <CheckSquare className="w-4 h-4 text-[#0B6E7A] dark:text-[#56C8CE]" />
                                        ) : (
                                          <Square className="w-4 h-4 text-[#5E7E86]" />
                                        )}
                                      </button>
                                      <button
                                        type="button"
                                        disabled={isLocked}
                                        onClick={() =>
                                          !isLocked && toggleLessonExpand(lesson.id)
                                        }
                                        className="text-right min-w-0 cursor-pointer"
                                      >
                                        <span className="text-xs font-semibold text-[#5E7E86] dark:text-[#8AB4BA] tabular-nums ml-2">
                                          الدرس {mod.moduleNumber}.{lIdx + 1} ·{' '}
                                          {lesson.durationMinutes} دقيقة
                                        </span>
                                        <h4 className="text-sm sm:text-base font-bold text-[#084F5A] dark:text-white leading-snug">
                                          {lesson.title}
                                        </h4>
                                      </button>
                                    </div>
                                    {isLocked && (
                                      <div className="px-4 sm:px-5 pb-4">
                                        <LockedContentNotice lang="ar" />
                                      </div>
                                    )}
                                    <button
                                      type="button"
                                      disabled={isLocked}
                                      onClick={() =>
                                        !isLocked && toggleLessonExpand(lesson.id)
                                      }
                                      aria-label={
                                        isExpanded ? 'طي الدرس' : 'فتح الدرس'
                                      }
                                      className="p-1.5 text-[#3F636B] dark:text-[#9FC2C7] hover:text-[#0B6E7A] dark:hover:text-[#7AD7DC] shrink-0 cursor-pointer"
                                    >
                                      {isExpanded ? (
                                        <ChevronUp className="w-4 h-4" />
                                      ) : (
                                        <ChevronDown className="w-4 h-4" />
                                      )}
                                    </button>
                                  </div>

                                  {isExpanded && !isLocked && (
                                    <div className="p-4 sm:p-5 space-y-4">
                                      {/* Key Terms */}
                                      {lesson.keyTerms.length > 0 && (
                                        <div className="space-y-2">
                                          <h5 className="text-xs font-bold text-[#084F5A] dark:text-[#56C8CE]">
                                            المصطلحات الفنية الرئيسية
                                          </h5>
                                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                            {lesson.keyTerms.map((kt, kIdx) => (
                                              <div
                                                key={kIdx}
                                                className="p-3 rounded-lg bg-white dark:bg-[#0E2027] border border-[#DCEBEB] dark:border-[#1B3A44] text-xs leading-relaxed"
                                              >
                                                <div className="font-bold text-[#084F5A] dark:text-white mb-0.5">
                                                  {kt.term}
                                                </div>
                                                <div className="text-[#3F636B] dark:text-[#B4D3D8]">
                                                  {kt.explanation}
                                                </div>
                                              </div>
                                            ))}
                                          </div>
                                        </div>
                                      )}

                                      {/* Deep Causal Explanation */}
                                      <div className="space-y-1.5">
                                        <h5 className="text-xs font-bold text-[#084F5A] dark:text-[#56C8CE]">
                                          الشرح السببي والتطبيقي
                                        </h5>
                                        <p className="text-sm text-[#23424A] dark:text-[#D5ECEE] leading-relaxed">
                                          {lesson.explanation}
                                        </p>
                                      </div>

                                      {/* Practical Example & Common Pitfall */}
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                                        <div className="p-3.5 rounded-lg bg-white dark:bg-[#0E2027] border border-[#D5E6E7] dark:border-[#1B3A44] space-y-1">
                                          <div className="text-xs font-bold text-[#084F5A] dark:text-white">
                                            مثال تطبيقي من الواقع
                                          </div>
                                          <p className="text-xs sm:text-sm text-[#2F535C] dark:text-[#C5DFE3] leading-relaxed">
                                            {lesson.practicalExample}
                                          </p>
                                        </div>
                                        <div className="p-3.5 rounded-lg bg-[#FAF6EC] dark:bg-[#1F1D14] border border-[#D9C39E] dark:border-[#4D4127] space-y-1">
                                          <div className="text-xs font-bold text-[#8E6F3E] dark:text-[#DEC28F]">
                                            خطأ شائع يجب تجنبه
                                          </div>
                                          <p className="text-xs sm:text-sm text-[#524426] dark:text-[#E8D8B9] leading-relaxed">
                                            {lesson.commonPitfall}
                                          </p>
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </section>
                      ))}
                    </div>
                  )}

                  {courseInnerTab === 'practice' && (
                    <div className="space-y-6">
                      <section className="space-y-3">
                        <h3 className="font-serif text-xl font-bold text-[#084F5A] dark:text-white">
                          التمارين العملية الموجهة
                        </h3>
                        <ol className="space-y-2.5">
                          {activeCourse.exercises.map((ex, idx) => (
                            <li
                              key={idx}
                              className="p-4 rounded-lg bg-[#F3F8F8] dark:bg-[#122A33] border border-[#DCEBEB] dark:border-[#1B3A44] flex items-start gap-3 text-sm leading-relaxed"
                            >
                              <span className="font-bold text-[#0B6E7A] dark:text-[#56C8CE] tabular-nums shrink-0">
                                {String(idx + 1).padStart(2, '0')}.
                              </span>
                              <span>{ex}</span>
                            </li>
                          ))}
                        </ol>
                      </section>

                      <section className="p-5 sm:p-6 rounded-xl bg-[#EFF6F6] dark:bg-[#122A33] border border-[#C6DEE0] dark:border-[#1E404C] space-y-4">
                        <div className="space-y-1">
                          <div className="text-xs font-bold text-[#0B6E7A] dark:text-[#56C8CE]">
                            المشروع التطبيقي النهائي (Capstone Project)
                          </div>
                          <h3 className="font-serif text-xl font-bold text-[#084F5A] dark:text-white">
                            {activeCourse.finalProject.title}
                          </h3>
                        </div>

                        <p className="text-sm text-[#23424A] dark:text-[#D5ECEE] leading-relaxed">
                          {activeCourse.finalProject.scope}
                        </p>

                        <div className="space-y-2 pt-2">
                          <div className="text-xs font-bold text-[#084F5A] dark:text-white">
                            قائمة التسليمات المطلوبة للاجتياز (اضغط لتوثيق
                            إنجازك):
                          </div>
                          <ul className="space-y-2">
                            {activeCourse.finalProject.deliverables.map(
                              (deliv, dIdx) => {
                                const dKey = `${activeCourse.code}-deliv-${dIdx}`;
                                const checked = Boolean(
                                  completedDeliverables[dKey]
                                );
                                return (
                                  <li key={dKey}>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        toggleDeliverableComplete(dKey)
                                      }
                                      className="w-full text-right p-3 rounded-lg bg-white dark:bg-[#0B1B21] border border-[#D5E6E7] dark:border-[#1B3A44] hover:border-[#2CB1B8] flex items-center gap-3 text-sm cursor-pointer transition-colors"
                                    >
                                      {checked ? (
                                        <CheckSquare className="w-4 h-4 text-[#0B6E7A] dark:text-[#56C8CE] shrink-0" />
                                      ) : (
                                        <Square className="w-4 h-4 text-[#5E7E86] shrink-0" />
                                      )}
                                      <span
                                        className={
                                          checked
                                            ? 'line-through text-[#5E7E86] dark:text-[#8AB4BA]'
                                            : 'text-[#173038] dark:text-[#E5F2F3]'
                                        }
                                      >
                                        {deliv}
                                      </span>
                                    </button>
                                  </li>
                                );
                              }
                            )}
                          </ul>
                        </div>
                      </section>
                    </div>
                  )}

                  {courseInnerTab === 'assessment' && (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <section className="p-5 rounded-xl bg-[#F3F8F8] dark:bg-[#122A33] border border-[#DCEBEB] dark:border-[#1B3A44] space-y-3">
                          <h3 className="text-sm font-bold text-[#084F5A] dark:text-white">
                            أدوات التقييم وإثبات المهارة
                          </h3>
                          <ul className="space-y-2 text-sm text-[#2F535C] dark:text-[#C5DFE3]">
                            {activeCourse.assessment.methods.map((m, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="text-[#0B6E7A] dark:text-[#56C8CE] font-bold tabular-nums">
                                  {String(idx + 1).padStart(2, '0')}.
                                </span>
                                <span>{m}</span>
                              </li>
                            ))}
                          </ul>
                        </section>

                        <section className="p-5 rounded-xl bg-[#F3F8F8] dark:bg-[#122A33] border border-[#DCEBEB] dark:border-[#1B3A44] space-y-3">
                          <h3 className="text-sm font-bold text-[#0B6E7A] dark:text-[#56C8CE]">
                            معيار الاجتياز والاعتماد المهني
                          </h3>
                          <p className="text-sm text-[#23424A] dark:text-[#D5ECEE] leading-relaxed">
                            {activeCourse.assessment.passingCriteria}
                          </p>
                        </section>
                      </div>

                      <section className="space-y-3">
                        <h3 className="font-serif text-xl font-bold text-[#084F5A] dark:text-white">
                          مخرجات التعلم القابلة للقياس
                        </h3>
                        <ul className="space-y-2.5">
                          {activeCourse.measurableOutcomes.map((out, idx) => (
                            <li
                              key={idx}
                              className="p-4 rounded-lg bg-white dark:bg-[#0B1B21] border border-[#D5E6E7] dark:border-[#1B3A44] flex items-start gap-3 text-sm"
                            >
                              <Check className="w-4 h-4 text-[#0B6E7A] dark:text-[#56C8CE] mt-0.5 shrink-0" />
                              <span>{out}</span>
                            </li>
                          ))}
                        </ul>
                      </section>

                      {activeCourse.standardsNote && (
                        <section className="p-4 sm:p-5 rounded-xl bg-[#FAF6EC] dark:bg-[#1F1D14] border border-[#D9C39E] dark:border-[#4D4127] space-y-1.5">
                          <h4 className="text-xs font-bold text-[#8E6F3E] dark:text-[#DEC28F]">
                            نطاق المعايير والأكواد المرجعية
                          </h4>
                          <p className="text-sm text-[#524426] dark:text-[#E8D8B9] leading-relaxed">
                            {activeCourse.standardsNote}
                          </p>
                        </section>
                      )}
                    </div>
                  )}
                </div>

                {/* Prev / Next Course Footer */}
                {filteredCourses.length > 1 && (
                  <div className="px-6 py-4 border-t border-[#DCEBEB] dark:border-[#1B3A44] bg-[#F3F8F8] dark:bg-[#122A33] flex items-center justify-between gap-4">
                    <button
                      type="button"
                      disabled={activeCourseIndex <= 0}
                      onClick={() => {
                        if (activeCourseIndex > 0) {
                          setSelectedCourseId(
                            filteredCourses[activeCourseIndex - 1].id
                          );
                          setCourseInnerTab('syllabus');
                        }
                      }}
                      className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#084F5A] dark:text-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ArrowRight className="w-4 h-4" />
                      <span>الكورس السابق</span>
                    </button>

                    <span className="text-xs text-[#5E7E86] dark:text-[#8AB4BA] tabular-nums">
                      {activeCourseIndex + 1} من {filteredCourses.length}
                    </span>

                    <button
                      type="button"
                      disabled={
                        activeCourseIndex < 0 ||
                        activeCourseIndex >= filteredCourses.length - 1
                      }
                      onClick={() => {
                        if (
                          activeCourseIndex >= 0 &&
                          activeCourseIndex < filteredCourses.length - 1
                        ) {
                          setSelectedCourseId(
                            filteredCourses[activeCourseIndex + 1].id
                          );
                          setCourseInnerTab('syllabus');
                        }
                      }}
                      className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#084F5A] dark:text-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <span>الكورس التالي</span>
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </article>
            </div>
          </div>
        )}

        {/* ================= TAB 2: B2B ENTERPRISE PROGRAMS ================= */}
        {activeTab === 'b2b' && (
          <div className="space-y-8">
            {/* 5-Stage Delivery Cycle */}
            <section className="bg-white dark:bg-[#0E2027] border border-[#D5E6E7] dark:border-[#1B3A44] rounded-xl p-6 sm:p-8 space-y-6">
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-[#0B6E7A] dark:text-[#56C8CE]">
                  دورة التدريب المؤسسي المعتمد
                </span>
                <h2 className="font-serif text-2xl font-bold text-[#084F5A] dark:text-white">
                  مراحل تنفيذ برامج الشركات الخمس (تشخيص الفجوات حتى الأثر
                  التشغيلي)
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                {ENTERPRISE_DELIVERY_CYCLE.map((stage) => {
                  const isCurrent = stage.stageNumber === selectedCycleStage;
                  return (
                    <button
                      key={stage.stageNumber}
                      type="button"
                      onClick={() => setSelectedCycleStage(stage.stageNumber)}
                      className={`text-right p-3.5 rounded-lg border transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-[#0B6E7A] text-white border-[#0B6E7A] dark:bg-[#2CB1B8] dark:text-[#062E35] dark:border-[#2CB1B8]'
                          : 'bg-[#FAF7F0] dark:bg-[#081418] border-[#D5E6E7] dark:border-[#1B3A44] hover:border-[#2CB1B8]'
                      }`}
                    >
                      <div
                        className={`text-xs font-bold tabular-nums mb-1 ${
                          isCurrent
                            ? 'text-[#E6F8F8] dark:text-[#062E35]'
                            : 'text-[#0B6E7A] dark:text-[#56C8CE]'
                        }`}
                      >
                        المرحلة {String(stage.stageNumber).padStart(2, '0')}
                      </div>
                      <div className="text-xs sm:text-sm font-bold leading-snug">
                        {stage.titleAr}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="p-5 rounded-xl bg-[#F3F8F8] dark:bg-[#122A33] border border-[#DCEBEB] dark:border-[#1B3A44] grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="md:col-span-7 space-y-3">
                  <div className="text-xs font-medium text-[#5E7E86] dark:text-[#8AB4BA]">
                    {activeCycleStageObj.titleEn}
                  </div>
                  <h3 className="text-lg font-bold text-[#084F5A] dark:text-white">
                    {activeCycleStageObj.titleAr}
                  </h3>
                  <p className="text-sm text-[#23424A] dark:text-[#D5ECEE] leading-relaxed">
                    {activeCycleStageObj.objective}
                  </p>
                  <ul className="space-y-1.5 text-sm text-[#2F535C] dark:text-[#C5DFE3]">
                    {activeCycleStageObj.activities.map((act, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#0B6E7A] dark:text-[#56C8CE] font-bold tabular-nums">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="md:col-span-5 p-4 rounded-lg bg-white dark:bg-[#0B1B21] border border-[#D5E6E7] dark:border-[#1B3A44] flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <div className="text-xs font-bold text-[#0B6E7A] dark:text-[#56C8CE]">
                      المُخرج المُسلَّم لإدارة الشركة
                    </div>
                    <p className="text-sm font-semibold text-[#084F5A] dark:text-white leading-relaxed">
                      {activeCycleStageObj.deliverableToCompany}
                    </p>
                  </div>
                  <div className="text-xs text-[#5E7E86] dark:text-[#8AB4BA] pt-2 border-t border-[#E5F1F2] dark:border-[#1B3A44]">
                    تنتهي المرحلة باعتماد نموذج تشغيلي قابل للاستخدام المباشر
                    على مشروعات الشركة الفعلية.
                  </div>
                </div>
              </div>
            </section>

            {/* 6 B2B Programs Browser + Interactive Cohort Customizer */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Program Selector */}
              <div className="lg:col-span-4 space-y-2.5">
                {B2B_ENTERPRISE_PROGRAMS.map((prog) => {
                  const isActive = prog.id === activeB2B.id;
                  return (
                    <button
                      key={prog.id}
                      type="button"
                      onClick={() => setSelectedB2BId(prog.id)}
                      className={`w-full text-right p-4 rounded-xl border transition-colors cursor-pointer block ${
                        isActive
                          ? 'bg-[#0B6E7A] text-white border-[#0B6E7A] dark:bg-[#133843] dark:border-[#56C8CE]'
                          : 'bg-white dark:bg-[#0E2027] border-[#D5E6E7] dark:border-[#1B3A44] hover:border-[#2CB1B8]'
                      }`}
                    >
                      <div
                        className={`text-xs font-medium tabular-nums mb-1 ${
                          isActive
                            ? 'text-[#F2DFBE]'
                            : 'text-[#2E545D] dark:text-[#9FC2C7]'
                        }`}
                      >
                        {prog.code} · {prog.durationLabel}
                      </div>
                      <div className="text-sm font-bold leading-snug">
                        {prog.titleAr}
                      </div>
                      <div
                        className={`text-xs mt-1 ${
                          isActive
                            ? 'text-[#DDF3F4]'
                            : 'text-[#4C6D75] dark:text-[#9FC2C7]'
                        }`}
                      >
                        {prog.targetTeam}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Program Details + Scope Customizer */}
              <div className="lg:col-span-8 space-y-6">
                <article className="bg-white dark:bg-[#0E2027] border border-[#D5E6E7] dark:border-[#1B3A44] rounded-xl p-6 sm:p-8 space-y-6">
                  <div className="space-y-2 border-b border-[#DCEBEB] dark:border-[#1B3A44] pb-5">
                    <div className="text-xs font-semibold text-[#0B6E7A] dark:text-[#56C8CE] tabular-nums">
                      {activeB2B.code} · {activeB2B.durationLabel} ·{' '}
                      {activeB2B.cohortFormat}
                    </div>
                    <h2 className="font-serif text-2xl font-bold text-[#084F5A] dark:text-white">
                      {activeB2B.titleAr}
                    </h2>
                    <p
                      dir="ltr"
                      className="text-xs sm:text-sm text-[#4C6D75] dark:text-[#9FC2C7] text-right"
                    >
                      {activeB2B.titleEn}
                    </p>
                  </div>

                  <div className="p-4 rounded-lg bg-[#FAF6EC] dark:bg-[#1F1D14] border border-[#D9C39E] dark:border-[#4D4127] space-y-1">
                    <div className="text-xs font-bold text-[#8E6F3E] dark:text-[#DEC28F]">
                      الفجوة التشغيلية والميدانية التي يستهدفها البرنامج
                    </div>
                    <p className="text-sm text-[#524426] dark:text-[#E8D8B9] leading-relaxed">
                      {activeB2B.operationalGap}
                    </p>
                  </div>

                  {/* 4 Two-week Modules */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-[#084F5A] dark:text-white">
                      الخطة التنفيذية على مدار 8 أسابيع
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {activeB2B.weeklyStructure.map((w, idx) => (
                        <div
                          key={idx}
                          className="p-4 rounded-lg bg-[#F3F8F8] dark:bg-[#122A33] border border-[#DCEBEB] dark:border-[#1B3A44] space-y-1.5"
                        >
                          <div className="text-xs font-bold text-[#0B6E7A] dark:text-[#56C8CE]">
                            {w.weekRange}
                          </div>
                          <div className="text-sm font-bold text-[#084F5A] dark:text-white">
                            {w.focusTitle}
                          </div>
                          <p className="text-xs text-[#3F636B] dark:text-[#B4D3D8] leading-relaxed">
                            {w.workshopActivity}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Outputs & KPIs */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold text-[#084F5A] dark:text-white">
                        المخرجات التشغيلية للعمل
                      </h4>
                      <ul className="space-y-1.5 text-sm text-[#2F535C] dark:text-[#C5DFE3]">
                        {activeB2B.practicalOutputs.map((out, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <Check className="w-4 h-4 text-[#0B6E7A] dark:text-[#56C8CE] mt-0.5 shrink-0" />
                            <span>{out}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-xs font-bold text-[#084F5A] dark:text-white">
                        مؤشرات قياس الأثر المؤسسي (KPIs)
                      </h4>
                      <ul className="space-y-1.5 text-sm text-[#2F535C] dark:text-[#C5DFE3]">
                        {activeB2B.targetKPIs.map((kpi, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="text-[#0B6E7A] dark:text-[#56C8CE] font-bold tabular-nums">
                              {String(idx + 1).padStart(2, '0')}.
                            </span>
                            <span>{kpi}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Linked Courses */}
                  <div className="pt-4 border-t border-[#DCEBEB] dark:border-[#1B3A44] space-y-2.5">
                    <div className="text-xs font-bold text-[#084F5A] dark:text-white">
                      الكورسات الأكاديمية المغذية لهذا البرنامج (اضغط لاستعراض
                      المنهج الكامل):
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {activeB2B.relatedCourseIds.map((cid) => {
                        const c = getCourseById(cid);
                        if (!c) return null;
                        return (
                          <button
                            key={cid}
                            type="button"
                            onClick={() => jumpToCourse(cid)}
                            className="px-3 py-1.5 text-xs font-semibold rounded-md border border-[#C6DEE0] dark:border-[#1E404C] bg-[#FAF7F0] dark:bg-[#081418] text-[#084F5A] dark:text-white hover:border-[#2CB1B8] cursor-pointer transition-colors"
                          >
                            {c.code} · {c.titleAr}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </article>

                {/* Interactive Cohort Scope Customizer */}
                <section className="bg-white dark:bg-[#0E2027] border border-[#D5E6E7] dark:border-[#1B3A44] rounded-xl p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-[#084F5A] dark:text-white">
                        مُخصِّص نطاق الدفعة التدريبية للشركة
                      </h3>
                      <p className="text-xs text-[#4C6D75] dark:text-[#9FC2C7]">
                        اضبط حجم الفريق وطبيعة التشغيل لتوليد ملخص النطاق
                        المقترح للعرض على إدارة التدريب أو الموارد البشرية.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyScope}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-[#0B6E7A] text-white dark:bg-[#2CB1B8] dark:text-[#062E35] cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {copiedScope ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>تم نسخ الملخص</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>نسخ ملخص النطاق</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-[#2F535C] dark:text-[#C5DFE3] tabular-nums">
                        حجم الدفعة المستهدفة: {cohortSize} متدربًا (النطاق
                        المعياري 5–15)
                      </label>
                      <input
                        type="range"
                        min={5}
                        max={15}
                        value={cohortSize}
                        onChange={(e) => setCohortSize(Number(e.target.value))}
                        className="w-full accent-[#0B6E7A] cursor-pointer"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <span className="block text-xs font-semibold text-[#2F535C] dark:text-[#C5DFE3]">
                        طبيعة فريق العمل
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {(
                          [
                            'مكتب فني',
                            'تنفيذ وموقع',
                            'فريق هجين (مكتب + موقع)',
                          ] as const
                        ).map((env) => (
                          <button
                            key={env}
                            type="button"
                            onClick={() => setWorkEnvironment(env)}
                            className={`px-2.5 py-1.5 text-xs rounded-md border cursor-pointer ${
                              workEnvironment === env
                                ? 'bg-[#0B6E7A] text-white border-[#0B6E7A] dark:bg-[#2CB1B8] dark:text-[#062E35]'
                                : 'bg-[#FAF7F0] dark:bg-[#081418] border-[#C6DEE0] dark:border-[#1E404C] text-[#3F636B] dark:text-[#9FC2C7]'
                            }`}
                          >
                            {env}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <pre className="p-4 rounded-lg bg-[#F3F8F8] dark:bg-[#081418] border border-[#DCEBEB] dark:border-[#1B3A44] text-xs text-[#23424A] dark:text-[#D5ECEE] whitespace-pre-wrap leading-relaxed font-sans">
                    {b2bScopeBrief}
                  </pre>
                </section>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 3: CAREER ROLE MAPPINGS ================= */}
        {activeTab === 'careers' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 space-y-2.5">
              {CAREER_ROLE_MAPPINGS.map((role) => {
                const isActive = role.id === activeCareer.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setSelectedCareerId(role.id)}
                    className={`w-full text-right p-4 rounded-xl border transition-colors cursor-pointer block ${
                      isActive
                        ? 'bg-[#0B6E7A] text-white border-[#0B6E7A] dark:bg-[#133843] dark:border-[#56C8CE]'
                        : 'bg-white dark:bg-[#0E2027] border-[#D5E6E7] dark:border-[#1B3A44] hover:border-[#2CB1B8]'
                    }`}
                  >
                    <div className="text-sm font-bold leading-snug">
                      {role.roleTitleAr}
                    </div>
                    <div
                      dir="ltr"
                      className={`text-xs mt-1 text-right ${
                        isActive
                          ? 'text-[#F2DFBE]'
                          : 'text-[#5E7E86] dark:text-[#8AB4BA]'
                      }`}
                    >
                      {role.roleTitleEn}
                    </div>
                  </button>
                );
              })}
            </div>

            <article className="lg:col-span-8 bg-white dark:bg-[#0E2027] border border-[#D5E6E7] dark:border-[#1B3A44] rounded-xl p-6 sm:p-8 space-y-6">
              <div className="border-b border-[#DCEBEB] dark:border-[#1B3A44] pb-5 space-y-1.5">
                <div className="text-xs font-bold text-[#0B6E7A] dark:text-[#56C8CE]">
                  مسار التأهيل الوظيفي المتكامل
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#084F5A] dark:text-white">
                  {activeCareer.roleTitleAr}
                </h2>
                <p
                  dir="ltr"
                  className="text-xs sm:text-sm text-[#4C6D75] dark:text-[#9FC2C7] text-right"
                >
                  {activeCareer.roleTitleEn}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-[#F3F8F8] dark:bg-[#122A33] border border-[#DCEBEB] dark:border-[#1B3A44] space-y-1.5">
                  <div className="text-xs font-bold text-[#084F5A] dark:text-[#56C8CE]">
                    الجدارة المهنية النهائية
                  </div>
                  <p className="text-sm text-[#23424A] dark:text-[#D5ECEE] leading-relaxed">
                    {activeCareer.finalCompetency}
                  </p>
                </div>

                <div className="p-4 rounded-lg bg-[#F3F8F8] dark:bg-[#122A33] border border-[#DCEBEB] dark:border-[#1B3A44] space-y-1.5">
                  <div className="text-xs font-bold text-[#0B6E7A] dark:text-[#56C8CE]">
                    ملف الأعمال التطبيقي (Portfolio)
                  </div>
                  <p className="text-sm text-[#23424A] dark:text-[#D5ECEE] leading-relaxed">
                    {activeCareer.sampleDeliverablePortfolio}
                  </p>
                </div>
              </div>

              {/* Primary Courses */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-[#084F5A] dark:text-white">
                  الكورسات التخصصية الأساسية لهذا الدور
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeCareer.primaryCourseIds.map((cid) => {
                    const c = getCourseById(cid);
                    if (!c) return null;
                    return (
                      <button
                        key={cid}
                        type="button"
                        onClick={() => jumpToCourse(cid)}
                        className="text-right p-4 rounded-lg border border-[#D5E6E7] dark:border-[#1B3A44] bg-[#FAF7F0] dark:bg-[#0A1A20] hover:border-[#2CB1B8] cursor-pointer transition-colors"
                      >
                        <div className="text-xs text-[#0B6E7A] dark:text-[#56C8CE] tabular-nums mb-1">
                          {c.code} · {c.level} · {c.hours} ساعة
                        </div>
                        <div className="text-sm font-bold text-[#084F5A] dark:text-white">
                          {c.titleAr}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Supporting Courses */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-[#084F5A] dark:text-white">
                  الكورسات الداعمة والمكملة (مهارات إدارية، تكنولوجية أو مستدامة)
                </h3>
                <div className="flex flex-wrap gap-2">
                  {activeCareer.supportingCourseIds.map((cid) => {
                    const c = getCourseById(cid);
                    if (!c) return null;
                    return (
                      <button
                        key={cid}
                        type="button"
                        onClick={() => jumpToCourse(cid)}
                        className="px-3.5 py-2 text-xs font-semibold rounded-md border border-[#C6DEE0] dark:border-[#1E404C] bg-white dark:bg-[#0B1B21] text-[#084F5A] dark:text-white hover:border-[#2CB1B8] cursor-pointer transition-colors"
                      >
                        {c.code} · {c.titleAr} ({c.hours} ساعة)
                      </button>
                    );
                  })}
                </div>
              </div>
            </article>
          </div>
        )}

        {/* ================= TAB 4: TRAINER IDENTITY & 5-LEVEL METHODOLOGY ================= */}
        {activeTab === 'methodology' && (
          <div className="space-y-8">
            <section className="bg-white dark:bg-[#0E2027] border border-[#D5E6E7] dark:border-[#1B3A44] rounded-xl p-6 sm:p-8 space-y-6">
              <div className="space-y-2 border-b border-[#DCEBEB] dark:border-[#1B3A44] pb-5">
                <div className="text-xs font-bold text-[#0B6E7A] dark:text-[#56C8CE]">
                  الهوية المهنية والفكرية لصاحب المنهجية
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#084F5A] dark:text-white">
                  {TRAINER_PROFILE.authorNameAr} ({TRAINER_PROFILE.authorNameEn})
                </h2>
                <p className="text-sm sm:text-base text-[#23424A] dark:text-[#D5ECEE] leading-relaxed max-w-4xl">
                  {TRAINER_PROFILE.roleSummary}
                </p>
              </div>

              <div className="p-5 rounded-xl bg-[#F3F8F8] dark:bg-[#122A33] border border-[#DCEBEB] dark:border-[#1B3A44] space-y-2">
                <h3 className="text-sm font-bold text-[#084F5A] dark:text-[#56C8CE]">
                  الرؤية التعليمية لمنصة مِحور
                </h3>
                <p className="text-sm sm:text-base text-[#23424A] dark:text-[#D5ECEE] leading-relaxed">
                  {TRAINER_PROFILE.educationalVision}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h3 className="text-base font-bold text-[#084F5A] dark:text-white">
                    ركائز الشرح وبناء المعرفة
                  </h3>
                  <ul className="space-y-2.5 text-sm text-[#2F535C] dark:text-[#C5DFE3]">
                    {TRAINER_PROFILE.corePillars.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="text-[#0B6E7A] dark:text-[#56C8CE] font-bold tabular-nums">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3">
                  <h3 className="text-base font-bold text-[#084F5A] dark:text-white">
                    ميثاق الجودة العلمية والمهنية
                  </h3>
                  <ul className="space-y-2.5 text-sm text-[#2F535C] dark:text-[#C5DFE3]">
                    {TRAINER_PROFILE.qualityCharter.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#0B6E7A] dark:text-[#56C8CE] mt-0.5 shrink-0" />
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* Interactive 5-Level Methodology Stepper */}
            <section className="bg-white dark:bg-[#0E2027] border border-[#D5E6E7] dark:border-[#1B3A44] rounded-xl p-6 sm:p-8 space-y-6">
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-[#0B6E7A] dark:text-[#56C8CE]">
                  النموذج البنائي للمهارة
                </div>
                <h2 className="font-serif text-2xl font-bold text-[#084F5A] dark:text-white">
                  المستويات الخمسة للمنهجية التعليمية
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                {FIVE_LEVEL_METHODOLOGY.map((m) => {
                  const isActive = m.step === selectedMethodStep;
                  return (
                    <button
                      key={m.step}
                      type="button"
                      onClick={() => setSelectedMethodStep(m.step)}
                      className={`text-right p-3.5 rounded-lg border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#0B6E7A] text-white border-[#0B6E7A] dark:bg-[#2CB1B8] dark:text-[#062E35]'
                          : 'bg-[#FAF7F0] dark:bg-[#081418] border-[#D5E6E7] dark:border-[#1B3A44] hover:border-[#2CB1B8]'
                      }`}
                    >
                      <div
                        className={`text-xs font-bold tabular-nums mb-1 ${
                          isActive
                            ? 'text-[#E6F8F8] dark:text-[#062E35]'
                            : 'text-[#0B6E7A] dark:text-[#56C8CE]'
                        }`}
                      >
                        المستوى {String(m.step).padStart(2, '0')}
                      </div>
                      <div className="text-xs sm:text-sm font-bold leading-snug">
                        {m.title}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="p-5 sm:p-6 rounded-xl bg-[#F3F8F8] dark:bg-[#122A33] border border-[#DCEBEB] dark:border-[#1B3A44] grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="text-xs text-[#5E7E86] dark:text-[#8AB4BA]">
                    {activeMethodObj.subtitle}
                  </div>
                  <h3 className="text-xl font-bold text-[#084F5A] dark:text-white">
                    {activeMethodObj.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#23424A] dark:text-[#D5ECEE] leading-relaxed">
                    {activeMethodObj.description}
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-white dark:bg-[#0B1B21] border border-[#D5E6E7] dark:border-[#1B3A44] space-y-1.5">
                  <div className="text-xs font-bold text-[#0B6E7A] dark:text-[#56C8CE]">
                    كيف يظهر هذا المستوى داخل الدروس والتمارين؟
                  </div>
                  <p className="text-sm text-[#2F535C] dark:text-[#C5DFE3] leading-relaxed">
                    {activeMethodObj.inPractice}
                  </p>
                </div>
              </div>

              {/* Quick Actions Footer */}
              <div className="pt-4 border-t border-[#DCEBEB] dark:border-[#1B3A44] flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('courses')}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-gradient-to-l from-[#0B6E7A] to-[#1D9BA6] text-white shadow-xs cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>استعراض الكورسات الستين</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('b2b')}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg border border-[#C6DEE0] dark:border-[#1E404C] bg-white dark:bg-[#0E2027] text-[#084F5A] dark:text-white hover:border-[#2CB1B8] cursor-pointer"
                >
                  <span className="w-5 h-5 rounded-md bg-[#F4ECE0] dark:bg-[#23251D] text-[#8E6F3E] dark:text-[#DEC28F] inline-flex items-center justify-center">
                    <Building2 className="w-3.5 h-3.5" />
                  </span>
                  <span>برامج الشركات B2B</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('careers')}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg border border-[#C6DEE0] dark:border-[#1E404C] bg-white dark:bg-[#0E2027] text-[#084F5A] dark:text-white hover:border-[#2CB1B8] cursor-pointer"
                >
                  <span className="w-5 h-5 rounded-md bg-[#DFF2F5] dark:bg-[#143742] text-[#0B6E7A] dark:text-[#56C8CE] inline-flex items-center justify-center">
                    <Briefcase className="w-3.5 h-3.5" />
                  </span>
                  <span>خريطة المسارات الوظيفية</span>
                </button>
              </div>
            </section>
          </div>
        )}
      </main>

      <footer className="border-t border-[#D5E6E7] dark:border-[#1B3A44] bg-[#FAF8F2] dark:bg-[#0B1B21] py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#4C6D75] dark:text-[#9FC2C7]">
          <span>
            منصة مِحور (MIHWAR · mihwar ed) — {TRAINER_PROFILE.authorNameAr}
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onSwitchMode('literary')}
              className="inline-flex items-center gap-1.5 hover:text-[#084F5A] dark:hover:text-[#7AD7DC] cursor-pointer"
            >
              <span className="w-5 h-5 rounded-md bg-[#E3F5F6] dark:bg-[#13333D] text-[#0B6E7A] dark:text-[#56C8CE] inline-flex items-center justify-center">
                <Layers className="w-3 h-3" />
              </span>
              <span>الكتب والإصدارات (7)</span>
            </button>
            <button
              type="button"
              onClick={() => onSwitchMode('engineering')}
              className="inline-flex items-center gap-1.5 hover:text-[#084F5A] dark:hover:text-[#7AD7DC] cursor-pointer"
            >
              <span className="w-5 h-5 rounded-md bg-[#F4ECE0] dark:bg-[#23251D] text-[#8E6F3E] dark:text-[#DEC28F] inline-flex items-center justify-center">
                <Compass className="w-3 h-3" />
              </span>
              <span>مِحور الهندسي</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
