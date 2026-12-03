import React from "react";
import {
  ArrowDownLeft,
  ArrowDownRight,
  ArrowUpLeft,
  ArrowUpRight,
  Atom,
  Award,
  BadgeCheck,
  BookOpen,
  BookOpenCheck,
  Brain,
  Calculator,
  CalendarDays,
  Leaf,
  ChevronDown,
  CircleCheck,
  Compass,
  Cpu,
  Dna,
  Eye,
  Lightbulb,
  Link2,
  CircleHelp,
  FlaskConical,
  Globe,
  Globe2,
  GraduationCap,
  HeartHandshake,
  Landmark,
  Languages,
  Microscope,
  Mountain,
  ShieldCheck,
  Sparkles,
  UsersRound,
  Search,
  Wrench,
} from "lucide-react";
import { useLocation, Link } from "wouter";
import SiteShell, { SectionEyebrow } from "@/components/SiteShell";
import TeacherCard from "@/components/TeacherCard";
import { Subject3DIcon } from "@/components/Subject3DIcon";
import { MihwarGlassIcon } from "@/components/MihwarGlassIcon";
import { readList, t, type Language } from "@/lib/i18n";
import { curricula, curriculumLabel } from "@/lib/curricula";
import type { CurrentUser } from "@/lib/types";
import { trpc } from "@/lib/trpc";
import "@/styles/landing-hero.css";

export type SharedPageProps = {
  lang: Language;
  setLang: (language: Language) => void;
  user: CurrentUser | null;
  onLogin: () => void;
};

export const subjects = [
  { en: "Arabic", ar: "اللغة العربية", icon: BookOpen, colorClass: "theme-emerald" },
  { en: "English", ar: "اللغة الإنجليزية", icon: Languages, colorClass: "theme-teal" },
  { en: "Mathematics", ar: "الرياضيات", icon: Calculator, colorClass: "theme-indigo" },
  { en: "Physics", ar: "الفيزياء", icon: Atom, colorClass: "theme-blue" },
  { en: "Chemistry", ar: "الكيمياء", icon: FlaskConical, colorClass: "theme-amber" },
  { en: "Biology", ar: "الأحياء", icon: Dna, colorClass: "theme-green" },
  { en: "Geology", ar: "الجيولوجيا", icon: Mountain, colorClass: "theme-earth" },
  { en: "General Science", ar: "العلوم", icon: Microscope, colorClass: "theme-cyan" },
  { en: "History", ar: "التاريخ", icon: Landmark, colorClass: "theme-warm" },
  { en: "Geography", ar: "الجغرافيا", icon: Compass, colorClass: "theme-sage" },
  { en: "Social Studies", ar: "الدراسات الاجتماعية", icon: UsersRound, colorClass: "theme-ochre" },
  { en: "Philosophy & Logic", ar: "الفلسفة والمنطق", icon: Brain, colorClass: "theme-purple" },
  { en: "Psychology & Sociology", ar: "علم النفس والاجتماع", icon: HeartHandshake, colorClass: "theme-rose" },
  { en: "Computer Science & AI", ar: "الحاسب والذكاء الاصطناعي", icon: Cpu, colorClass: "theme-tech" },
  { en: "Skills", ar: "المهارات", icon: Award, colorClass: "theme-gold" },
  { en: "Foreign Languages", ar: "اللغات الأجنبية", icon: Globe, colorClass: "theme-slate" },
];

export default function HomePage({ lang, setLang, user, onLogin }: SharedPageProps) {
  const [, navigate] = useLocation();
  const [subject, setSubject] = React.useState("");
  const [grade, setGrade] = React.useState("");
  const [curriculum, setCurriculum] = React.useState("");
  const [knowledgeQuery, setKnowledgeQuery] = React.useState("");
  const featured = trpc.teachers.search.useQuery({});
  const teacherCurricula = React.useMemo(() => {
    const found = new Set<string>();
    (featured.data ?? []).forEach(row => {
      const raw = (row as { curricula?: unknown }).curricula;
      const list = Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : readList(typeof raw === "string" ? raw : null);
      list.forEach(item => found.add(item));
    });
    return found;
  }, [featured.data]);
  // Status is derived from real data: nothing is claimed while loading or on error.
  const curriculumStatus = (value: string): { label: string; state: string } | null => {
    if (featured.isLoading || featured.isError) return null;
    return teacherCurricula.has(value)
      ? { label: t(lang, "Teachers available", "معلمون متاحون"), state: "ok" }
      : { label: t(lang, "In preparation", "قيد الإعداد"), state: "soon" };
  };
  const Arrow = lang === "ar" ? ArrowUpLeft : ArrowUpRight;
  const DownArrow = lang === "ar" ? ArrowDownLeft : ArrowDownRight;

  const search = () => {
    const params = new URLSearchParams();
    if (knowledgeQuery.trim()) params.set("query", knowledgeQuery.trim());
    if (subject) params.set("subject", subject);
    if (grade) params.set("grade", grade);
    if (curriculum) params.set("curriculum", curriculum);
    navigate(`/teachers${params.size ? `?${params.toString()}` : ""}`);
  };

  return (
    <SiteShell lang={lang} setLang={setLang} user={user} onLogin={onLogin}>
      <main>
        <section className="mihwar-landing-hero mihwar-landing-v2">
          <div className="mihwar-hero-grid" aria-hidden="true" />
          <div className="mihwar-orbital mihwar-orbital-one" aria-hidden="true" />
          <div className="mihwar-orbital mihwar-orbital-two" aria-hidden="true" />
          <div className="mihwar-earth-horizon" aria-hidden="true"><span className="mihwar-earth-shine" /></div>

          <div className="mihwar-hero-content">
            <div className="mihwar-hero-kicker">
              <span />
              {t(lang, "MIHWAR · From information to awareness", "مِحور · من المعلومة إلى الوعي")}
            </div>
            <h1 className="mihwar-hero-title">
              {t(lang, "Understanding first.. then awareness", "الفهم أولًا.. ثم الإدراك")}
            </h1>
            <p className="mihwar-hero-lead">
              {t(lang, "Scientific and engineering content with a different spirit, and tools that serve your journey from the very first step.", "محتوى علمي وهندسي بروح مختلفة، وأدوات تخدم رحلتك من أول الطريق.")}
            </p>

            <div className="mihwar-knowledge-search">
              <Search size={19} aria-hidden="true" />
              <input
                value={knowledgeQuery}
                onChange={event => setKnowledgeQuery(event.target.value)}
                onKeyDown={event => { if (event.key === "Enter") search(); }}
                aria-label={t(lang, "Search Mihwar", "البحث في مِحور")}
                placeholder={t(lang, "Search for a subject, knowledge, course or content...", "ابحث عن موضوع، معرفة، دورة أو محتوى...")}
              />
              <button type="button" onClick={search}>
                {t(lang, "Search", "ابحث")}
                <Arrow size={16} />
              </button>
            </div>

            <section className="mihwar-paths" aria-label={t(lang, "Choose your path", "اختر مسارك")}>
              <div className="mihwar-paths-head">{t(lang, "Choose your path", "اختر مسارك")}</div>
              <div className="mihwar-paths-grid">
                {[
                  { key: "egypt", curriculum: "Egyptian Ministry", href: "/teachers?curriculum=Egyptian%20Ministry", Icon: Landmark, tone: "teal", title: t(lang, "Egyptian curriculum", "المنهج المصري"), desc: t(lang, "All school stages — find your teacher", "كل المراحل الدراسية — ابحث عن معلمك"), cta: t(lang, "Explore", "استكشف") },
                  { key: "ksa", curriculum: "Saudi Ministry", href: "/teachers?curriculum=Saudi%20Ministry", Icon: Compass, tone: "teal", title: t(lang, "Saudi curriculum", "المنهج السعودي"), desc: t(lang, "All school stages — find your teacher", "كل المراحل الدراسية — ابحث عن معلمك"), cta: t(lang, "Explore", "استكشف") },
                  { key: "uae", curriculum: "UAE Ministry", href: "/teachers?curriculum=UAE%20Ministry", Icon: Globe2, tone: "teal", title: t(lang, "UAE curriculum", "المنهج الإماراتي"), desc: t(lang, "All school stages — find your teacher", "كل المراحل الدراسية — ابحث عن معلمك"), cta: t(lang, "Explore", "استكشف") },
                  { key: "ai-office", status: { label: t(lang, "Preview only", "معاينة فقط"), state: "preview" }, href: "/ai-engineering-office", Icon: Cpu, tone: "green", title: t(lang, "AI Engineering Office", "مكتب الذكاء الاصطناعي الهندسي"), desc: t(lang, "For engineering students and new graduates — connecting the technical office with AI", "لطلاب الهندسة وحديثي التخرج — ربط المكتب الفني بالذكاء الاصطناعي"), cta: t(lang, "Open the office", "افتح المكتب") },
                  { key: "library", status: { label: t(lang, "Growing gradually", "يتوسّع تدريجيًا"), state: "growing" }, href: "/books-suite", Icon: BookOpen, tone: "gold", title: t(lang, "Library & Knowledge", "المكتبة والمعارف"), desc: t(lang, "Al-Ghazali, Al-Aqqad, Taha Hussein, literature and agricultural content", "كتب الغزالي والعقاد وطه حسين والأدب والمحتوى الزراعي"), cta: t(lang, "Enter the library", "ادخل المكتبة") },
                ].map(({ key, href, Icon, tone, title, desc, cta, curriculum, status }) => {
                  const badge = curriculum ? curriculumStatus(curriculum) : status ?? null;
                  return (
                  <Link key={key} href={href} className="mihwar-path" data-path={key} data-tone={tone}>
                    <span className="mihwar-path-status" data-state={badge?.state ?? "none"}>{badge?.label ?? ""}</span>
                    <MihwarGlassIcon icon={Icon} size={26} tone={tone as "teal" | "green" | "gold"} />
                    <h2 className="mihwar-path-title">{title}</h2>
                    <p className="mihwar-path-desc">{desc}</p>
                    <span className="mihwar-path-go">{cta}<Arrow size={15} /></span>
                  </Link>
                  );
                })}
              </div>
            </section>

            <div className="mihwar-features" aria-label={t(lang, "MIHWAR pillars", "ركائز مِحور")}>
              {[
                [Eye, t(lang, "Awareness", "الوعي"), t(lang, "From information to understanding", "من المعلومة إلى الفهم والإدراك")],
                [Lightbulb, t(lang, "Intellectual freedom", "حرية الفكر"), t(lang, "We ask, test and compare", "نسأل ونختبر ونقارن")],
                [Compass, t(lang, "Choice", "الاختيار"), t(lang, "Conscious decisions, not ready-made conclusions", "قرار واعٍ لا نتائج جاهزة")],
                [ShieldCheck, t(lang, "Responsibility", "المسؤولية"), t(lang, "Knowledge carries responsibility", "معرفة تقابلها مسؤولية")],
                [Globe, t(lang, "Meaning", "المعنى"), t(lang, "Connecting knowledge to life", "ربط المعرفة بالحياة")],
                [Award, t(lang, "Complete impact", "الأثر الكامل"), t(lang, "Success beyond grades", "نجاح يتجاوز الدرجات")],
              ].map(([Icon, title, description], index) => (
                <div className="mihwar-feature" key={String(title)}>
                  <MihwarGlassIcon icon={Icon as typeof Eye} size={20} tone={index % 2 ? "green" : "teal"} />
                  <div>
                    <strong>{title as string}</strong>
                    <span className="mihwar-feature-text">{description as string}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Trust Ribbon */}
        <section className="trust-ribbon">
          <div><BadgeCheck size={19} /><span>{t(lang, "Profiles reviewed before public listing", "تُراجع الملفات قبل عرضها للعامة")}</span></div>
          <div><BookOpen size={19} /><span>{t(lang, "UAE · EG · KSA Curricula Matching", "مطابقة تامة للمناهج (إماراتية، مصرية، سعودية)")}</span></div>
          <div><UsersRound size={19} /><span>{t(lang, "Parent portal for lesson tracking", "بوابة ولي الأمر لمتابعة الدروس")}</span></div>
          <div><Sparkles size={19} /><span>{t(lang, "Integrated AI Study Guide", "مساعد دراسي مدعوم بالذكاء الاصطناعي")}</span></div>
        </section>

        <section className="mihwar-about-section">
          <div className="mihwar-about-orbit" aria-hidden="true" />
          <div className="mihwar-about-copy">
            <SectionEyebrow>{t(lang, "ABOUT MIHWAR", "عن مِحور")}</SectionEyebrow>
            <h2>{t(lang, "Knowledge that helps us understand life.", "مِحور.. المعرفة التي تساعدنا على فهم الحياة")}</h2>
            <p>{t(lang, "Mihwar connects knowledge with understanding, exploration, experience, and the real world.", "يربط محور المعرفة بالفهم والاستكشاف والخبرة والحياة الواقعية.")}</p>
          </div>
          <div className="mihwar-about-visual" aria-hidden="true">
            <MihwarGlassIcon icon={Globe} size={42} tone="blue" />
            <MihwarGlassIcon icon={Leaf} size={42} tone="green" />
            <MihwarGlassIcon icon={Cpu} size={42} tone="teal" />
          </div>
        </section>

        <section className="mihwar-explore-section">
          <div className="section-heading">
            <div>
              <SectionEyebrow>{t(lang, "EXPLORE KNOWLEDGE", "استكشف المعرفة")}</SectionEyebrow>
              <h2>{t(lang, "Real areas of learning, organized clearly.", "مجالات معرفة حقيقية، مترابطة بوضوح.")}</h2>
            </div>
          </div>
          <div className="mihwar-content-cards">
            {[
              ["/books-suite", BookOpen, t(lang, "Library", "المكتبة"), t(lang, "Books and knowledge resources", "كتب وموارد معرفية")],
              ["/academy", GraduationCap, t(lang, "Courses & programs", "الدورات والبرامج"), t(lang, "Structured professional learning", "تعلم مهني منظم")],
              ["/thanawiya", Globe2, t(lang, "Education", "التعليم"), t(lang, "Curricula and learning resources", "مناهج ومصادر تعليمية")],
              ["/academy", Award, t(lang, "Professional development", "التطوير المهني"), t(lang, "Skills for work and practice", "مهارات للعمل والممارسة")],
              ["/study", Brain, t(lang, "MIHWAR AI", "ذكاء مِحور"), t(lang, "Study assistance and explanations", "مساعدة دراسية وشروحات")],
              ["/engineering-hub", Wrench, t(lang, "Tools", "الأدوات"), t(lang, "Useful learning and engineering tools", "أدوات تعلم وهندسة مفيدة")],
            ].map(([href, Icon, title, description]) => (
              <Link href={String(href)} className="mihwar-content-card" key={String(title)}>
                <MihwarGlassIcon icon={Icon as typeof BookOpen} size={30} tone={String(title) === "المكتبة" || String(title) === "Library" ? "gold" : "teal"} />
                <div>
                  <h3>{title as string}</h3>
                  <p>{description as string}</p>
                </div>
                <Arrow size={16} />
              </Link>
            ))}
          </div>
        </section>

        <section className="mihwar-philosophy-section mihwar-cycle-section">
          <div className="section-heading">
            <div>
              <SectionEyebrow>{t(lang, "THE PATH OF UNDERSTANDING", "رحلة الفهم")}</SectionEyebrow>
              <h2>{t(lang, "From information to awareness.", "من المعلومة إلى الوعي.")}</h2>
            </div>
          </div>
          <ol className="mihwar-cycle-grid">
            {[
              [Eye, t(lang, "Observe", "لاحظ")],
              [CircleHelp, t(lang, "Question", "اسأل")],
              [Compass, t(lang, "Explore", "استكشف")],
              [Brain, t(lang, "Understand", "افهم")],
              [Link2, t(lang, "Connect", "اربط")],
              [Wrench, t(lang, "Apply", "طبّق")],
              [Lightbulb, t(lang, "Reflect", "تأمّل")],
              [HeartHandshake, t(lang, "Contribute", "أسهم")],
            ].map(([Icon, label], index) => (
              <li className="mihwar-cycle-step" key={String(label)}>
                <span className="mihwar-cycle-num">{String(index + 1).padStart(2, "0")}</span>
                <MihwarGlassIcon icon={Icon as typeof Eye} size={22} tone={index === 7 ? "gold" : index % 2 ? "green" : "teal"} />
                <strong>{label as string}</strong>
              </li>
            ))}
          </ol>
          <p className="mihwar-cycle-note">{t(lang, "A guiding framework for learning, not a rigid requirement for every lesson.", "إطار إرشادي لتوجيه التعلم، وليس شرطًا ثابتًا لكل درس.")}</p>
        </section>

        <section className="mihwar-everyone-section">
          <div>
            <SectionEyebrow>{t(lang, "KNOWLEDGE FOR EVERYONE", "المعرفة للجميع")}</SectionEyebrow>
            <h2>{t(lang, "A continuous journey for every stage of life.", "رحلة مستمرة في مراحل الحياة المختلفة.")}</h2>
            <p>{t(lang, "MIHWAR brings learning, curiosity, practice, and understanding into one coherent experience.", "يجمع مِحور التعلم والفضول والممارسة والفهم في تجربة واحدة مترابطة.")}</p>
          </div>
          <div className="mihwar-everyone-visual" aria-hidden="true">
            <span className="mihwar-everyone-ring ring-one" />
            <span className="mihwar-everyone-ring ring-two" />
            <MihwarGlassIcon icon={UsersRound} size={44} tone="teal" />
            <MihwarGlassIcon icon={BookOpen} size={44} tone="gold" />
            <MihwarGlassIcon icon={Leaf} size={44} tone="green" />
          </div>
        </section>

        <section className="mihwar-final-cta">
          <div>
            <SectionEyebrow>{t(lang, "BEGIN YOUR JOURNEY", "ابدأ رحلتك")}</SectionEyebrow>
            <h2>{t(lang, "Begin your journey toward deeper understanding of the world.", "ابدأ رحلتك نحو فهم أعمق للعالم.")}</h2>
            <p>{t(lang, "Discover knowledge, expand your horizons, and make learning part of life.", "اكتشف المعرفة، وسّع آفاقك، واجعل التعلم جزءًا من حياتك.")}</p>
          </div>
          <div className="mihwar-final-actions">
            <Link href="/books-suite" className="mihwar-final-primary">{t(lang, "Start now", "ابدأ الآن")}<Arrow size={17} /></Link>
            <Link href="/contact" className="mihwar-final-secondary">{t(lang, "Discover Mihwar", "اكتشف مِحور")}</Link>
          </div>
        </section>

        {/* Product preview remains separate from the learning and enrollment flows. */}
        <section className="section py-8 pt-0">
          <div className="bg-gradient-to-r from-[#072420] via-[#041412] to-[#0a3832] rounded-2xl p-6 sm:p-8 text-white relative overflow-hidden shadow-2xl border-2 border-[#f59e0b]/40">
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="bg-[#f59e0b] text-[#041210] text-[11px] font-black px-3 py-0.5 rounded-full uppercase tracking-wider">
                    {t(lang, "SOFTWARE PRODUCT PREVIEW", "معاينة منتج برمجي")}
                  </span>
                  <span className="bg-[#10b981]/20 text-[#6ee7b7] text-xs font-bold px-3 py-0.5 rounded-full border border-[#10b981]/30">
                    {t(lang, "Engineering · AI", "الهندسة · الذكاء الاصطناعي")}
                  </span>
                </div>
                <h2 className="text-xl sm:text-3xl font-black text-white">
                  {t(
                    lang,
                    "AI Engineering Office",
                    "مكتب الذكاء الاصطناعي الهندسي"
                  )}
                </h2>
                <p className="text-xs sm:text-sm text-[#cbd5e1] leading-relaxed max-w-2xl">
                  {t(
                    lang,
                    "An independent software product concept for preparing engineering and shop drawings, BOQs, specifications, calculations and technical memos, coordination and clash reports, and project files in multiple formats. All outputs require qualified engineering review.",
                    "تصور لمنتج برمجي مستقل لإعداد المخططات والرسومات التنفيذية، وجداول الكميات والمواصفات والحسابات والمذكرات الفنية، وتقارير التنسيق واكتشاف التعارضات، وتجهيز ملفات المشروع بصيغ متعددة. تتطلب جميع المخرجات مراجعة مهندس مختص."
                  )}
                </p>
                <div className="flex items-center gap-3 pt-1">
                  <div className="w-10 h-10 rounded-full overflow-hidden border border-[#2dd4bf]/40 flex-shrink-0">
                    <img src="/images/eng_amr_selim.jpg" alt="م. عمرو سليم" className="w-full h-full object-cover" />
                  </div>
                  <div className="text-xs text-[#a7f3d0]">
                    <strong className="text-white block font-bold">{t(lang, "Eng. Amr Selim", "م. عمرو سليم")}</strong>
                    <span className="text-[10px] text-[#cbd5e1]">{t(lang, "Product concept", "تصور المنتج")}</span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href="/previews/ai_engineering_masterclass.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="button button-light font-bold text-xs sm:text-sm"
                  >
                    <span>{t(lang, "View software product preview", "استعرض معاينة المنتج البرمجي")}</span>
                    <Arrow size={16} />
                  </a>
                  <Link href="/contact" className="text-xs text-[#a7f3d0] hover:text-[#fef08a] transition underline underline-offset-4">
                    {t(lang, "Contact Mihwar", "تواصل مع مِحور")}
                  </Link>
                </div>
              </div>
              <div className="lg:col-span-4 bg-black/40 backdrop-blur-md rounded-xl p-4 border border-[#2dd4bf]/25 text-center space-y-2">
                <span className="text-xs font-bold text-[#fef08a] block">
                  {t(lang, "Preview only", "معاينة فقط")}
                </span>
                <span className="text-sm text-[#e2ece6] block leading-relaxed">
                  {t(lang, "Preview only. No pricing, licensing, accreditation or registration is offered or claimed.", "معاينة فقط. لا تُعرض أسعار أو تراخيص أو اعتمادات أو تسجيلات، ولا تُدّعى جاهزيتها.")}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Founder's Mission & Philosophy */}
        <section className="section py-6 pt-0" id="founder">
          <div className="bg-[#031411]/90 rounded-2xl p-6 sm:p-8 text-white border border-[#2dd4bf]/30 shadow-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-3 text-center flex flex-col items-center">
                <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-[#f59e0b] shadow-lg mb-2">
                  <img src="/images/eng_amr_selim.jpg" alt="م. عمرو سليم" className="w-full h-full object-cover" />
                </div>
                <strong className="text-white text-sm block font-bold">{t(lang, "Eng. Amr Selim", "م. عمرو سليم")}</strong>
                <span className="text-[10px] text-[#fef08a] block">{t(lang, "Platform Founder & Visionary", "مؤسس المنصة وصاحب الرؤية")}</span>
              </div>
              <div className="lg:col-span-9 space-y-2 text-right">
                <span className="text-xs font-bold text-[#a7f3d0] uppercase tracking-wider block">
                  {t(lang, "✨ ETHICAL & NON-PROFIT MISSION", "✨ رسالة مِحور السامية: الفهم ➜ الإدراك ➜ الوعي والإبداع")}
                </span>
                <h3 className="text-base sm:text-xl font-bold text-white leading-snug">
                  {t(
                    lang,
                    "\"Our goal is not profit, but building a child who understands and innovates.\"",
                    "\"هدفنا ليس ربحياً.. بل بناء طفل وشاب يفهم العلم واقعاً فيتفجر إبداعه\""
                  )}
                </h3>
                <p className="text-xs text-[#cbd5e1] leading-relaxed">
                  {t(
                    lang,
                    "Education is not memorisation. We take only 30% platform operational fee to run AI models and servers, while 70% goes entirely to teachers.",
                    "أنشأنا مِحور بهدف سامٍ لترسيخ الفهم الحقيقي، بنموذج اقتصادي عادل يقتطع 30% فقط لتكاليف التشغيل والذكاء الاصطناعي، و 70% كاملة للمعلم تقديراً لجهده."
                  )}
                </p>
                <div className="pt-2">
                  <a
                    href="/#founder"
                    className="text-xs text-[#fef08a] hover:underline font-bold inline-flex items-center gap-1.5"
                  >
                    <span>{t(lang, "Read the founder's message", "اقرأ رسالة المؤسس")}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* AI Study Companion Showcase Banner */}
        <section className="section py-12">
          <div className="bg-gradient-to-br from-[#173c37] to-[#0d5b55] rounded-2xl p-6 sm:p-10 text-white relative overflow-hidden shadow-xl">
            <div className="absolute top-0 end-0 -mt-10 -me-10 w-64 h-64 bg-[#bd9360]/10 rounded-full blur-2xl pointer-events-none"></div>
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-8">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white text-xs font-semibold mb-3 border border-white/15">
                  <Sparkles size={14} className="text-[#bd9360]" />
                  <span>{t(lang, "NEW · AI STUDY COMPANION", "جديد · مساعد مِحور الدراسي بالذكاء الاصطناعي")}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
                  {t(lang, "Stuck on a tricky concept? Work through it with AI.", "واجهت مسألة صعبة أو مفهوماً معقداً؟ تعلّم حله خطوة بخطوة")}
                </h2>
                <p className="text-sm text-[#d0ded5] leading-relaxed max-w-xl mb-5">
                  {t(
                    lang,
                    "Our curriculum-aware study guide explains the reasoning behind math, physics, chemistry, Arabic, and more. It helps students think critically rather than simply copying answers.",
                    "مساعد ذكي تفاعلي يشرح لك طريقة التفكير والحل خطوة بخطوة في الرياضيات والفيزياء والكيمياء واللغات وفق منهجك وصفك الدراسي."
                  )}
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Link href="/study" className="button button-light button-large font-bold">
                    <span>{t(lang, "Try AI Study Guide Free", "جرّب مساعد الدراسة الذكي مجاناً")}</span>
                    <Arrow size={16} />
                  </Link>
                  <span className="text-xs text-[#b8d1c1] flex items-center gap-1.5">
                    <ShieldCheck size={14} />
                    {t(lang, "No login required to start", "متاح للتجربة الفورية للطلاب")}
                  </span>
                </div>
              </div>
              <div className="md:col-span-4 bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/15 text-xs space-y-2">
                <div className="font-bold text-[#f7f5ef] flex items-center gap-2 mb-2 pb-2 border-b border-white/10">
                  <Brain size={16} className="text-[#bd9360]" />
                  <span>{t(lang, "4 Guided Learning Modes", "4 أوضاع تعليمية ذكية")}</span>
                </div>
                <div className="flex items-center gap-2 text-[#e3ece5]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#bd9360]"></span>
                  <span>{t(lang, "Concept Explainer with daily examples", "شرح المفاهيم بأمثلة من الحياة اليومية")}</span>
                </div>
                <div className="flex items-center gap-2 text-[#e3ece5]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#bd9360]"></span>
                  <span>{t(lang, "Step-by-Step Problem Solving", "تفكيك المسائل وحلها خطوة بخطوة")}</span>
                </div>
                <div className="flex items-center gap-2 text-[#e3ece5]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#bd9360]"></span>
                  <span>{t(lang, "Interactive Practice Quizzes", "اختبارات وتدريبات تفاعلية للمنهج")}</span>
                </div>
                <div className="flex items-center gap-2 text-[#e3ece5]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#bd9360]"></span>
                  <span>{t(lang, "Focused Lesson Summaries", "ملخصات مركزة ومصطلحات أساسية")}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Subjects & Tracks Section */}
        <section className="section subjects-section pt-0">
          <div className="section-heading">
            <div>
              <SectionEyebrow>{t(lang, "LEARN WITH PURPOSE", "تعلّم بوعي وتدرج")}</SectionEyebrow>
              <h2>{t(lang, "Comprehensive coverage for all 16 academic subjects.", "تغطية شاملة للمواد الـ 16 التي تصنع فرق العام الدراسي.")}</h2>
            </div>
            <Link href="/teachers" className="text-link">
              {t(lang, "Browse all subjects", "تصفّح كل المواد في الدليل")}
              <Arrow size={16} />
            </Link>
          </div>
          <div className="subject-grid">
            {subjects.map(({ en, ar, icon: Icon }, index) => (
              <Link
                key={en}
                href={`/teachers?subject=${encodeURIComponent(en)}`}
                className="subject-tile"
              >
                <span className={`subject-icon subject-icon-${index % 6}`}>
                  <Icon size={22} strokeWidth={1.7} />
                </span>
                <span className="subject-name">{t(lang, en, ar)}</span>
                <Arrow size={16} className="subject-arrow" />
              </Link>
            ))}
          </div>
          <p className="subject-footnote">
            {t(
              lang,
              "All subjects are supported across UAE, Egyptian, Saudi, and international British/American curricula.",
              "كافة المواد تدعم المناهج الوزارية المعتمدة في الإمارات ومصر والسعودية إلى جانب المناهج الدولية البريطانية والأمريكية."
            )}
          </p>
        </section>

        {/* Curricula Band */}
        <section className="curriculum-band">
          <div className="curriculum-copy">
            <SectionEyebrow>{t(lang, "BUILT FOR UAE, EGYPTIAN & SAUDI FAMILIES", "مصمّم لأسر الإمارات ومصر والسعودية")}</SectionEyebrow>
            <h2>{t(lang, "Different curricula. One clear way forward.", "مناهج مختلفة، وخطوة أوضح إلى الأمام.")}</h2>
            <p>
              {t(
                lang,
                "Start with the system your child studies. Mihwar's teacher discovery connects curriculum, grade, and subject in one refined search.",
                "ابدأ من النظام الذي يدرسه طفلك. يجمع بحث مِحور بين المنهج الدقيق والصف الدراسي والمادة في خطوة واحدة واضحة وموثوقة."
              )}
            </p>
            <Link href="/teachers" className="button button-outline">
              {t(lang, "Explore curricula", "استكشف المناهج في دليل المعلمين")}
              <Arrow size={16} />
            </Link>
          </div>
          <div className="curriculum-list">
            {curricula.map((item, index) => (
              <Link
                key={item.value}
                href={`/teachers?curriculum=${encodeURIComponent(item.value)}`}
                className="curriculum-item"
              >
                <span className="curriculum-number">0{index + 1}</span>
                <span>{curriculumLabel(item.value, lang)}</span>
                <Arrow size={16} />
              </Link>
            ))}
          </div>
        </section>

        <section className="section featured-section"><div className="section-heading"><div><SectionEyebrow icon={false}>{t(lang, "A CAREFULLY REVIEWED COMMUNITY", "مجتمع تعليمي يُراجع بعناية")}</SectionEyebrow><h2>{t(lang, "Meet your next great teacher.", "تعرّف إلى معلّمك القادم.")}</h2></div><Link href="/teachers" className="text-link">{t(lang, "View teacher directory", "عرض دليل المعلمين")}<Arrow size={16} /></Link></div>
          {featured.isLoading ? <div className="empty-inline">{t(lang, "Loading approved profiles…", "جارٍ تحميل الملفات المعتمدة…")}</div> : featured.data?.length ? <div className="teacher-grid">{featured.data.slice(0, 3).map(teacher => <TeacherCard key={teacher.id} teacher={teacher} lang={lang} />)}</div> : <div className="no-teachers-panel"><div className="empty-emblem"><GraduationCap size={27} /></div><div><h3>{t(lang, "A considered start.", "بداية مدروسة.")}</h3><p>{t(lang, "No teacher profiles have completed review yet. We will show real, approved educators here — never invented profiles or ratings.", "لم تكتمل مراجعة ملفات المعلمين بعد. سنعرض هنا معلّمين حقيقيين معتمدين فقط، دون ملفات أو تقييمات مصطنعة.")}</p></div><Link href="/teacher/apply" className="button button-outline">{t(lang, "Apply to teach", "قدّم طلب التدريس")}<Arrow size={16} /></Link></div>}
        </section>

        <section className="how-section"><div className="how-intro"><SectionEyebrow>{t(lang, "A SIMPLE, THOUGHTFUL PROCESS", "خطوات بسيطة ومدروسة")}</SectionEyebrow><h2>{t(lang, "From a clear need to a confident next step.", "من احتياج واضح إلى خطوة واثقة.")}</h2><p>{t(lang, "A few purposeful steps help families find the right fit and keep learning visible.", "خطوات قليلة ومقصودة تساعد الأسرة على اختيار الأنسب ومتابعة التعلّم.")}</p><Link href="/parent" className="text-link">{t(lang, "See the parent portal", "اكتشف بوابة ولي الأمر")}<Arrow size={16} /></Link></div><div className="steps-list"><div className="process-step"><span className="step-index">01</span><div><h3>{t(lang, "Tell us what your child studies", "حدّد ما يدرسه طفلك")}</h3><p>{t(lang, "Choose a subject, grade and curriculum to guide your search.", "اختر المادة والصف والمنهج لتوجيه البحث.")}</p></div><div className="step-icon"><BookOpen size={20} /></div></div><div className="process-step"><span className="step-index">02</span><div><h3>{t(lang, "Compare reviewed teacher profiles", "قارن ملفات المعلمين المراجعة")}</h3><p>{t(lang, "Explore qualifications, approach, language and lesson rate.", "اطّلع على المؤهلات والأسلوب واللغة وسعر الدرس.")}</p></div><div className="step-icon"><ShieldCheck size={20} /></div></div><div className="process-step"><span className="step-index">03</span><div><h3>{t(lang, "Request a lesson, then follow progress", "اطلب درسًا ثم تابع التقدم")}</h3><p>{t(lang, "A request is confirmed by the teacher; reports keep parents informed.", "يؤكد المعلم طلب الدرس، وتبقي التقارير ولي الأمر على اطلاع.")}</p></div><div className="step-icon"><CalendarDays size={20} /></div></div></div></section>

        <section className="story-note"><div className="story-mark">“</div><div><SectionEyebrow>{t(lang, "HONEST BY DESIGN", "الصدق جزء من التصميم")}</SectionEyebrow><h2>{t(lang, "Trust is built on what is real.", "الثقة تُبنى على ما هو حقيقي.")}</h2><p>{t(lang, "Parent stories and student outcomes will be shared only with permission and from real learning journeys. We won't fill the page with made-up testimonials.", "لن تُعرض قصص أولياء الأمور ونتائج الطلاب إلا بموافقتهم ومن رحلات تعلم حقيقية. لن نملأ الصفحة بشهادات مختلقة.")}</p></div><div className="story-signature"><CircleCheck size={18} /><span>{t(lang, "Real people. Reviewed profiles.", "أشخاص حقيقيون. ملفات مراجعة.")}</span></div></section>

        <section className="teacher-invite"><div className="invite-orbit" /><div className="invite-copy"><SectionEyebrow>{t(lang, "FOR GREAT EDUCATORS", "للمعلمين المتميزين")}</SectionEyebrow><h2>{t(lang, "Your teaching deserves a thoughtful home.", "خبرتك التعليمية تستحق مساحة تليق بها.")}</h2><p>{t(lang, "Create a profile, share your approach and meet families looking for your subject and curriculum expertise.", "أنشئ ملفًا، وشارك أسلوبك، وتعرّف إلى أسر تبحث عن خبرتك في المادة والمنهج.")}</p><Link href="/teacher/apply" className="button button-light">{t(lang, "Become a Mihwar teacher", "انضم إلى معلمي محور")}<Arrow size={17} /></Link></div><div className="invite-aside"><span className="invite-number">01</span><span>{t(lang, "Applications are reviewed before a profile goes public.", "تُراجع الطلبات قبل إظهار أي ملف للعامة.")}</span></div></section>

        <section className="section faq-section" id="faq"><div className="faq-heading"><SectionEyebrow>{t(lang, "GOOD TO KNOW", "معلومات مهمة")}</SectionEyebrow><h2>{t(lang, "A few helpful answers.", "إجابات مفيدة قبل البدء.")}</h2></div><div className="faq-list"><details><summary>{t(lang, "Which curricula can I search?", "ما المناهج التي يمكنني البحث عنها؟")}<ChevronDown size={17} /></summary><p>{t(lang, "Search Egyptian, UAE and Saudi Ministry curricula, alongside British (including IGCSE, GCSE and A-Level), American, IB and CBSE curricula.", "يمكن البحث عن مناهج وزارات التعليم في مصر والإمارات والسعودية، إلى جانب المناهج البريطاني (ومنها IGCSE وGCSE وA-Level) والأمريكي وIB وCBSE.")}</p></details><details><summary>{t(lang, "Are teacher credentials verified?", "هل يتم التحقق من مؤهلات المعلم؟")}<ChevronDown size={17} /></summary><p>{t(lang, "A profile is kept out of public search until an administrator reviews and approves it. Document uploads are temporarily paused while malware screening and a verified deletion process are prepared; applications can still be submitted without attachments.", "لا يظهر الملف في البحث حتى تراجعه الإدارة وتعتمده. رفع المستندات متوقف مؤقتًا لحين تجهيز فحص للبرمجيات الضارة وآلية حذف موثوقة؛ ويمكن إرسال الطلب دون مرفقات.")}</p></details><details><summary>{t(lang, "How does a lesson request work?", "كيف يعمل طلب الدرس؟")}<ChevronDown size={17} /></summary><p>{t(lang, "Choose an approved teacher and propose a time. The request remains pending until the teacher confirms it. Once confirmed, the parent can proceed to the secure payment step; the booking is not paid until the payment provider confirms capture.", "اختر معلّمًا معتمدًا واقترح موعدًا. يبقى الطلب معلّقًا إلى أن يؤكده المعلم. بعد التأكيد يمكن لولي الأمر الانتقال إلى الدفع الآمن؛ ولا يُعد الحجز مدفوعًا إلا بعد تأكيد تحصيل المبلغ من بوابة الدفع.")}</p></details><details><summary>{t(lang, "Can I install Mihwar on my phone?", "هل يمكن تثبيت محور على الهاتف؟")}<ChevronDown size={17} /></summary><p>{t(lang, "Mihwar is built as an installable web app. Native Android and iOS store apps are a later delivery phase.", "صُمم محور كتطبيق ويب قابل للتثبيت. تطبيقات متاجر Android وiOS مرحلة لاحقة.")}</p></details></div></section>
      </main>
    </SiteShell>
  );
}
