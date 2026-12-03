import { useState, type FormEvent } from "react";
import { Link } from "wouter";
import SiteShell from "@/components/SiteShell";
import type { SharedPageProps } from "@/pages/Home";
import { trpc } from "@/lib/trpc";

export default function MarketplaceInquiryPage(props: SharedPageProps) {
  const [kind, setKind] = useState<"seller" | "buyer">("buyer");
  const [category, setCategory] = useState("student_supplies");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("مصر");
  const [city, setCity] = useState("");
  const [details, setDetails] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const submit = trpc.marketplace.submitInquiry.useMutation();
  const isAr = props.lang === "ar";
  const reset = () => { setFullName(""); setPhone(""); setEmail(""); setCity(""); setDetails(""); setConsent(false); };
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    submit.mutate({ inquiryType: kind, category, fullName, phone, email, country, city, details, contactConsent: true, website }, { onSuccess: reset });
  };
  return <SiteShell {...props}>
    <main className="mx-auto max-w-3xl px-4 py-10 sm:py-14 space-y-7">
      <div className="space-y-3">
        <Link href="/marketplace" className="text-sm font-bold text-teal-700 hover:underline">← {isAr ? "العودة إلى سوق محور" : "Back to Mihwar Market"}</Link>
        <p className="text-xs font-bold tracking-widest text-amber-700">{isAr ? "سوق محور · تواصل الأعمال" : "MIHWAR MARKET · BUSINESS INQUIRIES"}</p>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">{isAr ? "انضم إلى سوق محور أو اطلب منتجًا" : "Join Mihwar Market or request a product"}</h1>
        <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">{isAr ? "سجّل بيانات اهتمامك، وسيتم حفظ الطلب لمراجعته والتواصل معك. هذه استمارة اهتمام وليست طلب شراء مؤكدًا أو عملية دفع." : "Submit your interest to be reviewed and contacted. This is an inquiry only, not a confirmed order or payment."}</p>
      </div>
      {submit.isSuccess ? <div role="status" className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100">{isAr ? "تم استلام طلبك وحفظه للمراجعة. شكرًا لاهتمامك بمحور." : "Your inquiry has been received and saved for review. Thank you."}</div> : null}
      <form onSubmit={onSubmit} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:p-7 space-y-5">
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => setKind("buyer")} className={`rounded-xl border px-3 py-3 text-sm font-bold ${kind === "buyer" ? "border-teal-700 bg-teal-700 text-white" : "border-slate-300 dark:border-slate-600"}`}>{isAr ? "أنا مشتري / أبحث عن منتج" : "Buyer / Product request"}</button>
          <button type="button" onClick={() => setKind("seller")} className={`rounded-xl border px-3 py-3 text-sm font-bold ${kind === "seller" ? "border-teal-700 bg-teal-700 text-white" : "border-slate-300 dark:border-slate-600"}`}>{isAr ? "أنا بائع / مورد" : "Seller / Supplier"}</button>
        </div>
        <label className="block space-y-2 text-sm font-bold">{isAr ? "القسم" : "Category"}
          <select value={category} onChange={e => setCategory(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-transparent p-3 dark:border-slate-600">
            <option value="agritech">{isAr ? "الزراعة والتكنولوجيا الزراعية" : "Agriculture & Agritech"}</option>
            <option value="student_supplies">{isAr ? "مستلزمات الطلاب والتعليم" : "Student & Education Supplies"}</option>
            <option value="books">{isAr ? "كتب ومراجع" : "Books & References"}</option>
            <option value="tools_equipment">{isAr ? "أدوات ومعدات" : "Tools & Equipment"}</option>
            <option value="other">{isAr ? "أخرى" : "Other"}</option>
          </select>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-2 text-sm font-bold">{isAr ? "الاسم بالكامل" : "Full name"}<input required minLength={2} maxLength={160} value={fullName} onChange={e => setFullName(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-transparent p-3 dark:border-slate-600" /></label>
          <label className="space-y-2 text-sm font-bold">{isAr ? "رقم الهاتف" : "Phone"}<input required minLength={8} maxLength={32} type="tel" value={phone} onChange={e => setPhone(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-transparent p-3 dark:border-slate-600" /></label>
          <label className="space-y-2 text-sm font-bold">{isAr ? "البريد الإلكتروني (اختياري)" : "Email (optional)"}<input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-transparent p-3 dark:border-slate-600" /></label>
          <label className="space-y-2 text-sm font-bold">{isAr ? "الدولة" : "Country"}<input required value={country} onChange={e => setCountry(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-transparent p-3 dark:border-slate-600" /></label>
          <label className="space-y-2 text-sm font-bold sm:col-span-2">{isAr ? "المدينة" : "City"}<input required value={city} onChange={e => setCity(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-transparent p-3 dark:border-slate-600" /></label>
        </div>
        <label className="block space-y-2 text-sm font-bold">{kind === "seller" ? (isAr ? "عرّفنا بنشاطك والمنتجات التي توفرها" : "Describe your business and products") : (isAr ? "اكتب المنتج أو الكمية أو المواصفات المطلوبة" : "Describe the product, quantity or specifications")}<textarea required minLength={15} maxLength={3000} rows={5} value={details} onChange={e => setDetails(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-transparent p-3 dark:border-slate-600" /></label>
        <div aria-hidden="true" className="hidden"><label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={e => setWebsite(e.target.value)} /></label></div>
        <label className="flex items-start gap-3 text-sm leading-6"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} required className="mt-1" /><span>{isAr ? "أوافق على استخدام بيانات التواصل للرد على هذا الاستفسار." : "I agree that my contact details may be used to respond to this inquiry."}</span></label>
        {submit.error ? <p role="alert" className="text-sm font-bold text-red-600">{isAr ? "تعذر حفظ الطلب الآن. حاول مرة أخرى لاحقًا." : "Could not save your inquiry. Please try again later."}</p> : null}
        <button disabled={!consent || submit.isPending} type="submit" className="w-full rounded-xl bg-teal-700 px-5 py-3.5 font-extrabold text-white disabled:opacity-50">{submit.isPending ? (isAr ? "جارٍ الإرسال…" : "Submitting…") : (isAr ? "إرسال طلب الاهتمام" : "Submit inquiry")}</button>
      </form>
    </main>
  </SiteShell>;
}
