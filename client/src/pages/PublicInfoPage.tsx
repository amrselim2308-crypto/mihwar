import { Link } from "wouter";
import { ArrowUpLeft, ArrowUpRight, ExternalLink, ShieldCheck } from "lucide-react";
import SiteShell from "@/components/SiteShell";
import type { SharedPageProps } from "@/pages/Home";
import { t } from "@/lib/i18n";

const SUPPORT_PROFILE = "https://www.linkedin.com/in/amrabdelshafi2308/";

type PublicInfoPageProps = SharedPageProps & {
  kind: "contact" | "privacy" | "terms";
};

export default function PublicInfoPage({ kind, lang, setLang, user, onLogin }: PublicInfoPageProps) {
  const isContact = kind === "contact";
  const isPrivacy = kind === "privacy";
  const title = isContact
    ? t(lang, "Contact Mihwar", "تواصل مع مِحور")
    : isPrivacy
      ? t(lang, "Privacy notice", "إشعار الخصوصية")
      : t(lang, "Terms of use", "شروط الاستخدام");

  return (
    <SiteShell lang={lang} setLang={setLang} user={user} onLogin={onLogin}>
      <main className="portal-page">
        <section className="dashboard-panel max-w-3xl mx-auto">
          <div className="panel-heading">
            <div>
              <span className="section-eyebrow">{t(lang, "Mihwar-edu · Egypt", "Mihwar-edu · مصر")}</span>
              <h1>{title}</h1>
            </div>
            {isContact ? <ExternalLink size={23} className="accent-icon" /> : <ShieldCheck size={23} className="accent-icon" />}
          </div>

          {isContact ? (
            <>
              <p className="panel-description">
                {t(lang, "For questions about Mihwar, contact the platform team through the public LinkedIn profile below.", "للاستفسارات المتعلقة بمِحور، تواصل مع فريق المنصة عبر الملف العام على LinkedIn.")}
              </p>
              <p className="panel-description">
                {t(lang, "“Mihwar-edu · Egypt” is the supplied platform display name and location; it does not by itself confirm a registered legal entity.", "«Mihwar-edu · مصر» هو اسم العرض والموقع المقدمَين للمنصة، ولا يثبت الاسم وحده تسجيل كيان قانوني.")}
              </p>
              <a className="button button-primary" href={SUPPORT_PROFILE} target="_blank" rel="noopener noreferrer">
                {t(lang, "Open LinkedIn contact profile", "فتح ملف التواصل على LinkedIn")}
                <ExternalLink size={16} />
              </a>
            </>
          ) : (
            <>
              <p className="panel-description">
                {t(lang, "This document has not been published. The platform owner has not supplied approved policy text, so this page makes no contractual or privacy representations.", "لم يُنشر هذا المستند بعد. لم يقدّم مالك المنصة نصًا معتمدًا للسياسات، لذلك لا تتضمن هذه الصفحة أي إقرارات تعاقدية أو وعودًا بشأن الخصوصية.")}
              </p>
              <div className="upload-warning teacher-privacy-note" role="status">
                <ShieldCheck size={18} />
                <span>{t(lang, "Policy pending owner and legal review. Do not treat this placeholder as a published policy.", "السياسة بانتظار اعتماد المالك والمراجعة القانونية. لا تعتبر هذه الصفحة المؤقتة سياسة منشورة.")}</span>
              </div>
              <a className="text-link mt-5" href={SUPPORT_PROFILE} target="_blank" rel="noopener noreferrer">
                {t(lang, "Contact the platform team", "تواصل مع فريق المنصة")}
                <ExternalLink size={15} />
              </a>
            </>
          )}

          <div className="mt-7">
            <Link href="/" className="text-link">
              {t(lang, "Back to home", "العودة إلى الرئيسية")}
              {lang === "ar" ? <ArrowUpRight size={16} /> : <ArrowUpLeft size={16} />}
            </Link>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
