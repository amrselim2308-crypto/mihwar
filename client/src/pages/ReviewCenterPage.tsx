import React from "react";
import { BookOpen, Calculator, Languages, Cpu, FlaskConical, Globe2, FileText, Presentation, ClipboardList, ArrowUpRight, GraduationCap } from "lucide-react";
import { Link } from "wouter";
import SiteShell from "@/components/SiteShell";
import type { SharedPageProps } from "./Home";

type Resource = { label: string; file: string; icon?: React.ElementType };
type Subject = { name: string; folder: string; slug: string; icon: React.ElementType; resources: Resource[] };

const gradeFiveSubjects: Subject[] = [
  { name: "الرياضيات", folder: "math-g5", slug: "Math", icon: Calculator, resources: [
    { label: "الكتاب الرئيسي", file: "MIHWAR_Math_Grade5_Masterbook.pdf" }, { label: "التدريبات", file: "MIHWAR_Math_Grade5_Practice.pdf" }, { label: "الامتحانات", file: "MIHWAR_Math_Grade5_Exams.pdf" }, { label: "الإجابات النموذجية", file: "MIHWAR_Math_Grade5_Answer_Key.pdf" }, { label: "شرح الدروس", file: "MIHWAR_Math_Grade5_Lessons.pptx" }, { label: "حل المشكلات", file: "MIHWAR_Math_Grade5_Problem_Solving.pdf" }, { label: "الرياضيات المرئية", file: "MIHWAR_Math_Grade5_Visual_Math.pdf" }, { label: "خريطة التغطية", file: "MIHWAR_Math_Grade5_Coverage.xlsx" }
  ]},
  { name: "اللغة الإنجليزية", folder: "english-g5", slug: "English", icon: Languages, resources: [
    { label: "الكتاب الرئيسي", file: "MIHWAR_English_Grade5_Masterbook.pdf" }, { label: "التدريبات", file: "MIHWAR_English_Grade5_Practice.pdf" }, { label: "الإجابات النموذجية", file: "MIHWAR_English_Grade5_Answer_Key.pdf" }, { label: "شرح الدروس", file: "MIHWAR_English_Grade5_Lessons.pptx" }, { label: "كتاب القواعد", file: "MIHWAR_English_Grade5_Grammar_Book.pdf" }, { label: "كتاب المفردات", file: "MIHWAR_English_Grade5_Vocabulary_Book.pdf" }, { label: "خريطة التغطية", file: "MIHWAR_English_Grade5_Coverage.xlsx" }
  ]},
  { name: "العلوم", folder: "science-g5", slug: "Science", icon: FlaskConical, resources: [
    { label: "الكتاب الرئيسي", file: "MIHWAR_Science_Grade5_Masterbook.pdf" }, { label: "التدريبات", file: "MIHWAR_Science_Grade5_Practice.pdf" }, { label: "الامتحانات", file: "MIHWAR_Science_Grade5_Exams.pdf" }, { label: "الإجابات النموذجية", file: "MIHWAR_Science_Grade5_Answer_Key.pdf" }, { label: "شرح الدروس", file: "MIHWAR_Science_Grade5_Lessons.pptx" }, { label: "معمل التجارب", file: "MIHWAR_Science_Grade5_Experiments_Lab.pdf" }, { label: "العلوم المرئية", file: "MIHWAR_Science_Grade5_Visual_Science.pdf" }, { label: "خريطة التغطية", file: "MIHWAR_Science_Grade5_Coverage.xlsx" }
  ]},
  { name: "تكنولوجيا المعلومات والاتصالات", folder: "ict-g5", slug: "ICT", icon: Cpu, resources: [
    { label: "الكتاب الرئيسي", file: "MIHWAR_ICT_Grade5_Masterbook.pdf" }, { label: "التدريبات", file: "MIHWAR_ICT_Grade5_Practice.pdf" }, { label: "الامتحانات", file: "MIHWAR_ICT_Grade5_Exams.pdf" }, { label: "الإجابات النموذجية", file: "MIHWAR_ICT_Grade5_Answer_Key.pdf" }, { label: "شرح الدروس", file: "MIHWAR_ICT_Grade5_Lessons.pptx" }, { label: "السلامة الرقمية", file: "MIHWAR_ICT_Grade5_Digital_Safety.pdf" }, { label: "المعمل العملي", file: "MIHWAR_ICT_Grade5_Practical_Lab.pdf" }, { label: "خريطة التغطية", file: "MIHWAR_ICT_Grade5_Coverage.xlsx" }
  ]},
  { name: "الدراسات الاجتماعية", folder: "social-g5", slug: "SocialStudies", icon: Globe2, resources: [
    { label: "الكتاب الرئيسي", file: "MIHWAR_SocialStudies_Grade5_Masterbook.pdf" }, { label: "التدريبات", file: "MIHWAR_SocialStudies_Grade5_Practice.pdf" }, { label: "الامتحانات", file: "MIHWAR_SocialStudies_Grade5_Exams.pdf" }, { label: "الإجابات النموذجية", file: "MIHWAR_SocialStudies_Grade5_Answer_Key.pdf" }, { label: "شرح الدروس", file: "MIHWAR_SocialStudies_Grade5_Lessons.pptx" }, { label: "مستكشف التاريخ", file: "MIHWAR_SocialStudies_Grade5_History_Explorer.pdf" }, { label: "أطلس الخرائط", file: "MIHWAR_SocialStudies_Grade5_Maps_Atlas.pdf" }, { label: "خريطة التغطية", file: "MIHWAR_SocialStudies_Grade5_Coverage.xlsx" }
  ]}
];

const gradeGroups = [
  { title: "المرحلة الابتدائية", grades: [{ label: "الصف الخامس", active: true }, { label: "الصف السادس", active: false }] },
  { title: "المرحلة الإعدادية", grades: [{ label: "الصف الأول", active: false }, { label: "الصف الثاني", active: false }, { label: "الصف الثالث", active: false }] },
  { title: "المرحلة الثانوية", grades: [{ label: "الصف الأول", active: false }, { label: "الصف الثاني", active: false }, { label: "الصف الثالث", active: false }] }
];

export default function ReviewCenterPage({ lang, setLang, user, onLogin }: SharedPageProps) {
  const ar = lang === "ar";
  return <SiteShell lang={lang} setLang={setLang} user={user} onLogin={onLogin}>
    <main className="min-h-screen bg-[#F7F8F5] text-[#183B35]">
      <section className="bg-gradient-to-l from-[#123F38] via-[#17645A] to-[#21877A] text-white px-5 py-14">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-2 text-sm font-bold text-[#D4EDE2]"><GraduationCap size={18}/> مِحور التعليمية</div>
          <h1 className="mt-4 text-3xl sm:text-5xl font-black">مراجعات محور التعليمية</h1>
          <p className="mt-4 max-w-2xl text-base sm:text-lg leading-8 text-[#E4F2EC]">مراجعات منظمة حسب المرحلة والصف والمادة، مع الكتب والتدريبات والامتحانات والإجابات ومواد الشرح.</p>
        </div>
      </section>
      <div className="max-w-6xl mx-auto px-4 py-10 space-y-10">
        <section className="grid md:grid-cols-3 gap-4">
          {gradeGroups.map(group => <div key={group.title} className="rounded-2xl border border-[#D9E5DC] bg-white p-5 shadow-sm">
            <h2 className="font-extrabold text-lg mb-4">{group.title}</h2>
            <div className="flex flex-wrap gap-2">{group.grades.map(grade => <span key={grade.label} className={grade.active ? "rounded-full bg-[#DDF3E7] text-[#176345] px-3 py-2 text-sm font-bold" : "rounded-full bg-[#F0F2EF] text-[#78837B] px-3 py-2 text-sm"}>{grade.label}{grade.active ? " · متاح الآن" : " · قريبًا"}</span>)}</div>
          </div>)}
        </section>
        <section className="space-y-5">
          <div><div className="text-xs font-bold tracking-wide text-[#23816B]">المحتوى المتاح حاليًا</div><h2 className="text-2xl font-black mt-1">الصف الخامس الابتدائي</h2><p className="text-sm text-[#60736A] mt-2">اختر المادة ثم افتح المورد المطلوب. الملفات تُفتح مباشرة من مكتبة محور.</p></div>
          <div className="grid lg:grid-cols-2 gap-5">
            {gradeFiveSubjects.map(subject => { const Icon = subject.icon; return <article key={subject.folder} className="rounded-2xl border border-[#D9E5DC] bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3 mb-4"><span className="w-11 h-11 rounded-xl bg-[#E5F3EA] text-[#176345] flex items-center justify-center"><Icon size={22}/></span><div><h3 className="font-extrabold text-lg">{subject.name}</h3><p className="text-xs text-[#718078]">الصف الخامس الابتدائي</p></div></div>
              <div className="grid sm:grid-cols-2 gap-2">{subject.resources.map(resource => <a key={resource.file} href={`/${subject.folder}/${resource.file}`} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-2 rounded-xl border border-[#E4EAE5] bg-[#FAFCFA] px-3 py-3 text-sm font-semibold hover:border-[#78B99A] hover:bg-[#F0F8F2] transition-colors"><span className="flex items-center gap-2"><FileText size={16} className="text-[#36816A]"/>{resource.label}</span><ArrowUpRight size={15} className="shrink-0"/></a>)}</div>
            </article>})}
          </div>
        </section>
        <section className="rounded-2xl bg-[#EAF3EC] border border-[#D2E4D6] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"><div><h2 className="font-extrabold text-lg">مراجعات الصفوف الأخرى</h2><p className="text-sm text-[#60736A] mt-1">سيتم إظهار كل صف بمجرد تجهيز مواده واعتماد روابطه، دون عرض ملفات غير متاحة.</p></div><Link href="/" className="text-sm font-bold text-[#176345] underline underline-offset-4">العودة للرئيسية</Link></section>
      </div>
    </main>
  </SiteShell>;
}
