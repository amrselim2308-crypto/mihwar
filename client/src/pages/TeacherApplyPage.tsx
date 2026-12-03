import { useState, type FormEvent } from "react";
import { ArrowUpLeft, ArrowUpRight, BadgeCheck, GraduationCap, ShieldCheck } from "lucide-react";
import SiteShell from "@/components/SiteShell";
import { t } from "@/lib/i18n";
import { curricula, curriculumLabel } from "@/lib/curricula";
import type { SharedPageProps } from "@/pages/Home";
import { trpc } from "@/lib/trpc";

const subjects = ["Mathematics", "Physics", "Chemistry", "Biology", "English", "Arabic", "Islamic Education", "General Science", "Computer Science"] as const;
const countries = [
  { value: "EG", en: "Egypt", ar: "مصر" },
  { value: "AE", en: "United Arab Emirates", ar: "الإمارات العربية المتحدة" },
  { value: "SA", en: "Saudi Arabia", ar: "المملكة العربية السعودية" },
  { value: "both", en: "Egypt and UAE", ar: "مصر والإمارات" },
  { value: "other", en: "Other", ar: "أخرى" },
] as const;
type Subject = (typeof subjects)[number];
type Curriculum = (typeof curricula)[number]["value"];
type Country = (typeof countries)[number]["value"];
type TeacherUploadTicket = { url: string; method: "PUT"; headers: Record<string, string>; token: string; originalName: string };

const emptyForm = {
  fullName: "",
  phone: "",
  email: "",
  countryCode: "EG" as Country,
  city: "",
  subjects: [] as Subject[],
  curricula: [] as Curriculum[],
  grades: "",
  experienceYears: "",
  languages: "",
  qualificationSummary: "",
  professionalSummary: "",
  contactConsent: false,
  website: "",
};

export default function TeacherApplyPage(props: SharedPageProps) {
  const { lang, setLang, user, onLogin } = props;
  const [form, setForm] = useState(emptyForm);
  const [submitted, setSubmitted] = useState(false);
  const [selectedUploads, setSelectedUploads] = useState<Array<{ file: File; documentType: "qualification" | "experience" | "intro_video" }>>([]);
  const [uploadError, setUploadError] = useState("");
  const [pendingScan, setPendingScan] = useState(false);
  const [uploadTickets, setUploadTickets] = useState<TeacherUploadTicket[]>([]);
  const finalizeUpload = trpc.teachers.finalizePublicApplicationUpload.useMutation();
  const transferUploads = async (tickets: TeacherUploadTicket[]) => {
    const scanResults: string[] = [];
    for (let index = 0; index < tickets.length; index++) {
      const ticket = tickets[index];
      const selected = selectedUploads[index];
      if (!selected) throw new Error("Selected attachment list changed. Please submit again.");
      const uploaded = await fetch(ticket.url, { method: ticket.method, headers: ticket.headers, body: selected.file });
      if (!uploaded.ok) throw new Error("A file could not be uploaded. Use Retry while the upload link is still valid.");
      const finalized = await finalizeUpload.mutateAsync({ token: ticket.token });
      scanResults.push(finalized.scanStatus);
    }
    setPendingScan(scanResults.some(status => status === "pending_scan"));
    setUploadError("");
    setSubmitted(true);
  };
  const application = trpc.teachers.submitPublicApplication.useMutation({
    onSuccess: async result => {
      setUploadTickets(result.uploads);
      try {
        await transferUploads(result.uploads);
      } catch (error) {
        setUploadError(error instanceof Error ? error.message : "Upload failed. Application details were saved, but attachments need attention.");
        setSubmitted(true);
      }
    },
  });
  const Arrow = lang === "ar" ? ArrowUpLeft : ArrowUpRight;
  const setField = <K extends keyof typeof emptyForm>(key: K, value: (typeof emptyForm)[K]) => {
    setForm(current => ({ ...current, [key]: value }));
  };
  const toggleSubject = (subject: Subject) => setForm(current => ({
    ...current,
    subjects: current.subjects.includes(subject)
      ? current.subjects.filter(item => item !== subject)
      : [...current.subjects, subject],
  }));
  const toggleCurriculum = (curriculum: Curriculum) => setForm(current => ({
    ...current,
    curricula: current.curricula.includes(curriculum)
      ? current.curricula.filter(item => item !== curriculum)
      : [...current.curricula, curriculum],
  }));

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.contactConsent) return;
    application.mutate({
      fullName: form.fullName,
      phone: form.phone,
      email: form.email,
      countryCode: form.countryCode,
      city: form.city,
      subjects: form.subjects,
      curricula: form.curricula,
      grades: form.grades,
      experienceYears: Number(form.experienceYears),
      languages: form.languages,
      qualificationSummary: form.qualificationSummary,
      professionalSummary: form.professionalSummary,
      contactConsent: true,
      website: form.website,
      uploads: selectedUploads.map(({ file, documentType }) => ({ documentType, originalName: file.name, mimeType: file.type as "application/pdf" | "image/jpeg" | "image/png" | "video/mp4" | "video/webm", fileSize: file.size })),
    });
  };

  return <SiteShell lang={lang} setLang={setLang} user={user} onLogin={onLogin}>
    <main className="portal-page teacher-public-apply-page">
      <div className="portal-welcome portal-welcome-compact">
        <div>
          <span className="section-eyebrow">{t(lang, "TEACH WITH MIHWAR", "التدريس مع محور")}</span>
          <h1>{t(lang, "Start with a simple application.", "ابدأ بطلب انضمام بسيط.")}</h1>
          <p>{t(lang, "Send your teaching details directly through Mihwar. No Manus account is needed to apply.", "قدّم بياناتك التعليمية مباشرة عبر محور، من غير ما تحتاج حساب Manus لإرسال الطلب.")}</p>
        </div>
        <div className="portal-side-mark"><GraduationCap size={25} />MIHWAR / EDU</div>
      </div>

      {submitted ? <section className="dashboard-panel teacher-apply-success" role="status">
        <div className="empty-emblem"><BadgeCheck size={28} /></div>
        <h2>{t(lang, "Your application has been received.", "وصل طلبك لمحور.")}</h2>
        <p>{t(lang, "Your application is private. Attachments are available to administrators only after a clean malware scan. This is not an account or automatic approval.", "طلبك خاص. لن تظهر المرفقات للمسؤولين إلا بعد اجتياز فحص الأمان. هذا ليس إنشاء حساب أو اعتمادًا تلقائيًا.")}</p>
        {pendingScan && <p role="status">{t(lang, "Your attachments are quarantined and will remain unavailable until the malware scanner is configured and returns a clean result.", "مرفقاتك محفوظة في العزل ولن تكون متاحة حتى إعداد فحص الملفات وظهور نتيجة سليمة.")}</p>}
        {uploadError && <div className="form-feedback form-error" role="alert"><p>{uploadError}</p><button type="button" className="button button-outline" disabled={finalizeUpload.isPending} onClick={async () => { setUploadError(""); try { await transferUploads(uploadTickets); } catch (error) { setUploadError(error instanceof Error ? error.message : "Upload retry failed."); } }}>{t(lang, "Retry file upload", "إعادة محاولة رفع الملفات")}</button></div>}
        <a className="button button-outline" href="/">{t(lang, "Back to Mihwar", "العودة إلى محور")}<Arrow size={16} /></a>
      </section> : <section className="dashboard-panel teacher-public-apply-panel">
        <div className="panel-heading">
          <div><span className="section-eyebrow">{t(lang, "TEACHER APPLICATION", "طلب انضمام مدرس")}</span><h2>{t(lang, "Tell us what you teach.", "عرّفنا بتخصصك وخبرتك.")}</h2></div>
          <ShieldCheck size={24} className="accent-icon" />
        </div>
        <p className="panel-description">{t(lang, "Only the information needed for an initial review and follow-up is requested. Your application stays private and does not create a Mihwar account or make a public teacher profile.", "هنطلب بس المعلومات اللازمة للمراجعة الأولية والتواصل. طلبك يظل خاصًا، ولا ينشئ حسابًا على محور أو ملف مدرس ظاهرًا للعامة.")}</p>

        <form className="teacher-application-form teacher-public-apply-form" onSubmit={submit}>
          <div className="form-grid-two">
            <label className="field-label">{t(lang, "Full name", "الاسم الكامل")}<input required minLength={2} maxLength={160} autoComplete="name" value={form.fullName} onChange={event => setField("fullName", event.target.value)} /></label>
            <label className="field-label">{t(lang, "Phone / WhatsApp", "رقم الهاتف أو واتساب")}<input required type="tel" pattern={"(?=(?:\\D*\\d){8,15}\\D*$)\\+?[0-9][0-9 ()-]{7,25}"} title={t(lang, "Enter 8–15 digits; spaces, parentheses and hyphens are allowed.", "اكتب من 8 إلى 15 رقمًا؛ يمكن استخدام المسافات والأقواس والشرطات.")} maxLength={32} autoComplete="tel" placeholder="+20 10 1234 5678" value={form.phone} onChange={event => setField("phone", event.target.value)} /></label>
            <label className="field-label">{t(lang, "Email (optional)", "البريد الإلكتروني (اختياري)")}<input type="email" maxLength={320} autoComplete="email" value={form.email} onChange={event => setField("email", event.target.value)} /></label>
            <label className="field-label">{t(lang, "Where do you teach?", "أين تدرّس?")}<select required value={form.countryCode} onChange={event => setField("countryCode", event.target.value as Country)}>{countries.map(country => <option key={country.value} value={country.value}>{t(lang, country.en, country.ar)}</option>)}</select></label>
            <label className="field-label">{t(lang, "City / area", "المدينة أو المنطقة")}<input required minLength={2} maxLength={120} autoComplete="address-level2" value={form.city} onChange={event => setField("city", event.target.value)} /></label>
            <label className="field-label">{t(lang, "Years of teaching experience", "سنوات الخبرة في التدريس")}<input required type="number" min={0} max={60} step={1} value={form.experienceYears} onChange={event => setField("experienceYears", event.target.value)} /></label>
          </div>

          <fieldset className="teacher-choice-group">
            <legend>{t(lang, "Subjects you teach", "المواد التي تدرّسها")}</legend>
            <div className="form-grid-two">{subjects.map(subject => <label className="checkbox-line" key={subject}><input type="checkbox" checked={form.subjects.includes(subject)} onChange={() => toggleSubject(subject)} />{t(lang, subject, subject === "Mathematics" ? "رياضيات" : subject === "Physics" ? "فيزياء" : subject === "Chemistry" ? "كيمياء" : subject === "Biology" ? "أحياء" : subject === "English" ? "لغة إنجليزية" : subject === "Arabic" ? "لغة عربية" : subject === "Islamic Education" ? "تربية إسلامية" : subject === "General Science" ? "علوم عامة" : "علوم الحاسب")}</label>)}</div>
            {form.subjects.length === 0 && <span className="teacher-choice-hint">{t(lang, "Choose at least one subject.", "اختر مادة واحدة على الأقل.")}</span>}
          </fieldset>

          <fieldset className="teacher-choice-group">
            <legend>{t(lang, "Curricula you know", "المناهج التي تعرفها")}</legend>
            <div className="form-grid-two">{curricula.map(item => <label className="checkbox-line" key={item.value}><input type="checkbox" checked={form.curricula.includes(item.value)} onChange={() => toggleCurriculum(item.value)} />{curriculumLabel(item.value, lang)}</label>)}</div>
            {form.curricula.length === 0 && <span className="teacher-choice-hint">{t(lang, "Choose at least one curriculum.", "اختر منهجًا واحدًا على الأقل.")}</span>}
          </fieldset>

          <div className="form-grid-two">
            <label className="field-label">{t(lang, "Grades / year groups", "الصفوف الدراسية")}<input required maxLength={300} placeholder={t(lang, "e.g. Primary 1–5", "مثال: الابتدائي من الأول إلى الخامس")} value={form.grades} onChange={event => setField("grades", event.target.value)} /></label>
            <label className="field-label">{t(lang, "Languages you teach in", "لغات التدريس")}<input required minLength={2} maxLength={120} placeholder="Arabic, English" value={form.languages} onChange={event => setField("languages", event.target.value)} /></label>
          </div>
          <label className="field-label">{t(lang, "Qualifications (optional, summary only)", "المؤهل العلمي (اختياري، وصف مختصر فقط)")}<input maxLength={255} value={form.qualificationSummary} onChange={event => setField("qualificationSummary", event.target.value)} /></label>
          <label className="field-label">{t(lang, "Short professional introduction (optional)", "نبذة مهنية قصيرة (اختيارية)")}<textarea maxLength={1500} rows={4} value={form.professionalSummary} onChange={event => setField("professionalSummary", event.target.value)} /></label>

          <div className="upload-warning teacher-privacy-note"><ShieldCheck size={18} /><span>{t(lang, "Document uploads are temporarily paused while malware screening and a verified deletion process are prepared. You can submit your application without attachments.", "تم إيقاف رفع المستندات مؤقتًا لحين تجهيز فحص للبرمجيات الضارة وآلية حذف موثوقة. يمكنك إرسال طلبك دون مرفقات.")}</span></div>
          <section className="teacher-upload-fields">
            <h3>{t(lang, "Private application attachments", "مرفقات طلب الانضمام الخاصة")}</h3>
            <p>{t(lang, "Certificates and experience evidence: PDF/JPG/PNG, 5 MB per file, 20 MB total. Files remain private and quarantined until malware scanning is complete.", "الشهادات وإثباتات الخبرة: PDF أو JPG أو PNG، بحد أقصى 5 ميجابايت للملف و20 ميجابايت إجمالًا. الملفات خاصة وتظل معزولة حتى اكتمال فحص الأمان.")}</p>
            <label className="field-label">{t(lang, "Qualifications and certificates", "المؤهلات والشهادات")}<input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" multiple onChange={event => { const files = Array.from(event.currentTarget.files ?? []); setSelectedUploads(current => [...current.filter(item => item.documentType !== "qualification"), ...files.map(file => ({ file, documentType: "qualification" as const }))]); event.currentTarget.value = ""; }} /></label>
            <label className="field-label">{t(lang, "Experience certificates", "شهادات الخبرة")}<input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" multiple onChange={event => { const files = Array.from(event.currentTarget.files ?? []); setSelectedUploads(current => [...current.filter(item => item.documentType !== "experience"), ...files.map(file => ({ file, documentType: "experience" as const }))]); event.currentTarget.value = ""; }} /></label>
            <label className="field-label">{t(lang, "Introduction / sample teaching video (MP4/WebM, max 100 MB)", "فيديو تعريفي أو عينة شرح (MP4 أو WebM، حتى 100 ميجابايت)")}<input type="file" accept="video/mp4,video/webm,.mp4,.webm" onChange={event => { const file = event.currentTarget.files?.[0]; setSelectedUploads(current => [...current.filter(item => item.documentType !== "intro_video"), ...(file ? [{ file, documentType: "intro_video" as const }] : [])]); event.currentTarget.value = ""; }} /></label>
            {selectedUploads.map((item, index) => <div className="teacher-upload-selected" key={index}>{item.file.name} · {(item.file.size / (1024 * 1024)).toFixed(1)} MB <button type="button" className="small-action" onClick={() => setSelectedUploads(current => current.filter((_, i) => i !== index))}>{t(lang, "Remove", "إزالة")}</button></div>)}
          </section>
          <label className="checkbox-line teacher-consent-line"><input required type="checkbox" checked={form.contactConsent} onChange={event => setField("contactConsent", event.target.checked)} />{t(lang, "I agree that Mihwar may use my details to review my application and contact me about joining.", "أوافق على استخدام بياناتي لمراجعة الطلب والتواصل معي بشأن الانضمام.")}</label>

          <div className="teacher-honeypot" aria-hidden="true"><label>Leave this field empty<input tabIndex={-1} autoComplete="off" value={form.website} onChange={event => setField("website", event.target.value)} /></label></div>
          <button type="submit" className="button button-primary" disabled={application.isPending || finalizeUpload.isPending || form.subjects.length === 0 || form.curricula.length === 0 || !form.contactConsent || selectedUploads.filter(item => item.documentType !== "intro_video").length > 5 || selectedUploads.filter(item => item.documentType !== "intro_video").reduce((sum, item) => sum + item.file.size, 0) > 20 * 1024 * 1024 || selectedUploads.some(item => item.file.size > (item.documentType === "intro_video" ? 100 : 5) * 1024 * 1024)}>
            {(application.isPending || finalizeUpload.isPending) ? t(lang, "Sending files securely…", "جارٍ إرسال الملفات بأمان…") : t(lang, "Send application", "إرسال طلب الانضمام")}<Arrow size={16} />
          </button>
          {(application.error || uploadError) && <p className="form-feedback form-error" role="alert">{uploadError || t(lang, "We couldn't send your application. Please check the form and try again shortly.", "تعذر إرسال الطلب. راجع البيانات وحاول مرة أخرى بعد قليل.")}</p>}
        </form>
        <p className="teacher-existing-account">{t(lang, "Already have a Mihwar teacher account?", "عندك حساب مدرس على محور بالفعل?")} <a href="/teacher">{t(lang, "Sign in to your portal", "سجّل الدخول لبوابتك")}</a></p>
      </section>}
    </main>
  </SiteShell>;
}
