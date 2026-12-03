import { useState } from "react";
import { ArrowRight, BookOpen, Folder, FolderOpen, LibraryBig } from "lucide-react";
import SiteShell from "@/components/SiteShell";
import { t } from "@/lib/i18n";
import type { SharedPageProps } from "@/pages/Home";

const AUTHORS = [
  { id: "ghazali", ar: "أبو حامد الغزالي", en: "Abu Hamid Al-Ghazali", noteAr: "الفكر الإسلامي والفلسفة والتزكية", noteEn: "Islamic thought, philosophy and spiritual ethics" },
  { id: "aqqad", ar: "عباس محمود العقاد", en: "Abbas Mahmoud Al-Aqqad", noteAr: "الأدب والفكر والسير", noteEn: "Literature, thought and biographies" },
  { id: "mahfouz", ar: "نجيب محفوظ", en: "Naguib Mahfouz", noteAr: "الرواية والأدب العربي", noteEn: "Arabic novels and literature" },
  { id: "taha-hussein", ar: "طه حسين", en: "Taha Hussein", noteAr: "الأدب والنقد والفكر", noteEn: "Literature, criticism and thought" },
] as const;

export default function LiteraryLibraryPage(props: SharedPageProps) {
  const { lang } = props;
  const [selectedAuthor, setSelectedAuthor] = useState<string | null>(null);
  const selected = AUTHORS.find((author) => author.id === selectedAuthor);
  return (
    <SiteShell {...props}>
      <main className="min-h-[75vh] bg-[#071815] px-4 py-10 text-[#F5F1E7] sm:px-7">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl border border-[#B99A62]/40 bg-[#B99A62]/10 text-[#E5C98E]"><LibraryBig size={24} /></span>
            <div>
              <p className="text-xs font-bold tracking-[.2em] text-[#D8B979]">{t(lang, "MIHWAR · READING COLLECTIONS", "مِحور · مجموعات القراءة")}</p>
              <h1 className="mt-1 text-3xl font-extrabold">{t(lang, "Literary Library", "المكتبة الأدبية")}</h1>
            </div>
          </div>
          <p className="mb-8 max-w-3xl text-sm leading-8 text-[#C5D3CB]">{t(lang, "Browse dedicated author folders. Each collection will contain verified editions and reading material as they are added.", "تصفح مجلدات مستقلة لكل كاتب. ستُضاف داخل كل مجموعة الطبعات والمواد القرائية بعد مراجعة النسخ ومصادرها.")}</p>
          {selected ? (
            <section className="rounded-2xl border border-[#B99A62]/35 bg-[#10241F] p-6">
              <button type="button" onClick={() => setSelectedAuthor(null)} className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-[#E5C98E] hover:text-white"><ArrowRight size={17} />{t(lang, "All authors", "كل الكتّاب")}</button>
              <div className="flex items-center gap-3"><FolderOpen className="text-[#E5C98E]" size={27}/><div><h2 className="text-2xl font-bold">{lang === "ar" ? selected.ar : selected.en}</h2><p className="mt-1 text-xs text-[#B8C9BE]">{lang === "ar" ? selected.noteAr : selected.noteEn}</p></div></div>
              <div className="mt-7 rounded-xl border border-dashed border-[#789084]/40 bg-[#081A16] p-7 text-center">
                <BookOpen className="mx-auto mb-3 text-[#D8B979]" size={28}/>
                <p className="font-bold">{t(lang, "This author folder is ready", "مجلد الكاتب جاهز للتجهيز")}</p>
                <p className="mt-2 text-sm leading-7 text-[#B8C9BE]">{t(lang, "No books have been published in this folder yet. Verified editions will appear here after their source and usage rights are checked.", "لا توجد كتب منشورة داخل هذا المجلد حتى الآن. ستظهر النسخ بعد التحقق من مصدرها وحقوق إتاحتها.")}</p>
              </div>
            </section>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {AUTHORS.map((author) => (
                <button key={author.id} type="button" onClick={() => setSelectedAuthor(author.id)} className="group flex min-h-36 items-center gap-4 rounded-2xl border border-[#B99A62]/25 bg-gradient-to-br from-[#142A23] to-[#0B1B17] p-5 text-start transition hover:-translate-y-1 hover:border-[#D8B979]/70 hover:bg-[#18352B]">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-[#B99A62]/10 text-[#E5C98E]"><Folder size={27}/></span>
                  <span className="min-w-0 flex-1"><strong className="block text-lg text-[#F7F1E5]">{lang === "ar" ? author.ar : author.en}</strong><small className="mt-2 block text-xs leading-6 text-[#B8C9BE]">{lang === "ar" ? author.noteAr : author.noteEn}</small></span>
                  <ArrowRight className="shrink-0 text-[#D8B979] transition group-hover:translate-x-1" size={18}/>
                </button>
              ))}
              <a href="/books-suite" className="flex min-h-36 items-center gap-4 rounded-2xl border border-dashed border-[#4A8C7A]/50 bg-[#0D2921] p-5 transition hover:border-[#65B99E]">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-[#1D5947] text-[#B9F3D7]"><LibraryBig size={26}/></span>
                <span><strong className="block text-lg text-white">{t(lang, "MIHWAR Publications", "إصدارات مِحور")}</strong><small className="mt-2 block text-xs leading-6 text-[#B8C9BE]">{t(lang, "Open the seven original MIHWAR volumes in their existing reader.", "افتح كتب مِحور السبعة في قارئها الحالي.")}</small></span>
              </a>
            </div>
          )}
          <p className="mt-8 text-xs leading-6 text-[#8FA79A]">{t(lang, "Collection note: the author folders are organizational shelves, not a claim that copyrighted books are available for download. Only public-domain, licensed or otherwise authorized material will be added.", "تنويه: مجلدات الكتّاب للتنظيم فقط، ولا تعني أن الكتب المحمية متاحة للتنزيل. لن نضيف إلا المواد المتاحة قانونيًا للملكية العامة أو المرخصة أو المصرح بها.")}</p>
        </div>
      </main>
    </SiteShell>
  );
}
