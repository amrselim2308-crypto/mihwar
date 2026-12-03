import {
  ArrowUpLeft,
  ArrowUpRight,
  Calculator,
  ClipboardList,
  Cpu,
  FileText,
  FolderOpen,
  Layers,
  Ruler,
  ShieldCheck,
} from "lucide-react";
import { Link } from "wouter";
import SiteShell, { SectionEyebrow } from "@/components/SiteShell";
import { MihwarGlassIcon } from "@/components/MihwarGlassIcon";
import { t } from "@/lib/i18n";
import type { SharedPageProps } from "@/pages/Home";
import "@/styles/landing-hero.css";

export default function AIEngineeringOfficePage({ lang, setLang, user, onLogin }: SharedPageProps) {
  const Arrow = lang === "ar" ? ArrowUpLeft : ArrowUpRight;

  const capabilities = [
    { Icon: Ruler, title: t(lang, "Engineering & shop drawings", "المخططات والرسومات التنفيذية"), text: t(lang, "Preparing drawings for engineering review.", "إعداد الرسومات للمراجعة الهندسية.") },
    { Icon: ClipboardList, title: t(lang, "BOQs & specifications", "جداول الكميات والمواصفات"), text: t(lang, "Structuring quantities and technical specifications.", "تنظيم الكميات والمواصفات الفنية.") },
    { Icon: Calculator, title: t(lang, "Calculations & technical memos", "الحسابات والمذكرات الفنية"), text: t(lang, "Drafting calculation sheets and memos.", "صياغة أوراق الحسابات والمذكرات.") },
    { Icon: Layers, title: t(lang, "Coordination & clash reports", "تقارير التنسيق واكتشاف التعارضات"), text: t(lang, "Organising coordination findings between disciplines.", "تنظيم ملاحظات التنسيق بين التخصصات.") },
    { Icon: FolderOpen, title: t(lang, "Project files", "ملفات المشروع"), text: t(lang, "Preparing project files in multiple formats.", "تجهيز ملفات المشروع بصيغ متعددة.") },
    { Icon: FileText, title: t(lang, "Technical-office workflow", "سير عمل المكتب الفني"), text: t(lang, "Connecting the technical office with AI tools.", "ربط المكتب الفني بأدوات الذكاء الاصطناعي.") },
  ];

  return (
    <SiteShell lang={lang} setLang={setLang} user={user} onLogin={onLogin}>
      <main className="ai-office-page">
        <section className="ai-office-hero">
          <div className="ai-office-badges">
            <span className="ai-office-badge">{t(lang, "Engineering · AI", "الهندسة · الذكاء الاصطناعي")}</span>
            <span className="ai-office-badge">{t(lang, "For engineering students & new graduates", "لطلاب الهندسة وحديثي التخرج")}</span>
          </div>
          <SectionEyebrow>{t(lang, "AI ENGINEERING OFFICE", "مكتب الذكاء الاصطناعي الهندسي")}</SectionEyebrow>
          <h1>{t(lang, "Connect the technical office with artificial intelligence", "ربط المكتب الفني بالذكاء الاصطناعي")}</h1>
          <p>
            {t(
              lang,
              "An independent software product concept for preparing engineering and shop drawings, BOQs, specifications, calculations and technical memos, coordination and clash reports, and project files in multiple formats. All outputs require qualified engineering review.",
              "تصور لمنتج برمجي مستقل لإعداد المخططات والرسومات التنفيذية، وجداول الكميات والمواصفات والحسابات والمذكرات الفنية، وتقارير التنسيق واكتشاف التعارضات، وتجهيز ملفات المشروع بصيغ متعددة. تتطلب جميع المخرجات مراجعة مهندس مختص."
            )}
          </p>
          <div className="ai-office-actions">
            <a className="ai-office-primary" href="/previews/ai_engineering_masterclass.html" target="_blank" rel="noopener noreferrer">
              <Cpu size={18} />
              <span>{t(lang, "View software product preview", "استعرض معاينة المنتج البرمجي")}</span>
              <Arrow size={16} />
            </a>
            <Link href="/contact" className="ai-office-link">{t(lang, "Contact Mihwar", "تواصل مع مِحور")}</Link>
          </div>
          <div className="ai-office-founder">
            <img src="/images/eng_amr_selim.jpg" alt={t(lang, "Eng. Amr Selim", "م. عمرو سليم")} />
            <div>
              <strong>{t(lang, "Eng. Amr Selim", "م. عمرو سليم")}</strong>
              <span>{t(lang, "Product concept", "تصور المنتج")}</span>
            </div>
          </div>
        </section>

        <section className="ai-office-section">
          <h2>{t(lang, "What the concept covers", "ماذا يغطي التصور")}</h2>
          <div className="ai-office-grid">
            {capabilities.map(({ Icon, title, text }) => (
              <article className="ai-office-card" key={title}>
                <MihwarGlassIcon icon={Icon} size={22} tone="teal" />
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
          <div className="ai-office-note">
            <ShieldCheck size={16} style={{ display: "inline", verticalAlign: "-3px", marginInlineEnd: 6 }} />
            {t(
              lang,
              "Preview only. No pricing, licensing, accreditation or registration is offered or claimed.",
              "معاينة فقط. لا تُعرض أسعار أو تراخيص أو اعتمادات أو تسجيلات، ولا تُدّعى جاهزيتها."
            )}
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
