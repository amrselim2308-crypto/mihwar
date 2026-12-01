import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "wouter";
import { ArrowUpLeft, ArrowUpRight, Globe2, KeyRound, Lock, Mail, ShieldAlert, Sparkles, User } from "lucide-react";
import { t, type Language } from "@/lib/i18n";

type Mode = "login" | "register" | "forgot" | "reset" | "verify";
type LoginPageProps = { lang: Language; setLang: (language: Language) => void };

function localizeAuthError(message: string, lang: Language) {
  if (lang === "ar") return message;
  const knownErrors: Array<[string, string]> = [
    ["تحقق من البريد الإلكتروني وكلمة المرور.", "Check your email address and password."],
    ["قاعدة البيانات غير متاحة حالياً.", "The authentication service is temporarily unavailable."],
    ["قاعدة البيانات غير متاحة.", "The authentication service is temporarily unavailable."],
    ["محاولات كثيرة. حاول لاحقاً.", "Too many attempts. Please try again later."],
    ["أدخل اسماً صحيحاً وبريداً صالحاً وكلمة مرور من 12 حرفاً على الأقل تحتوي حرفاً كبيراً وصغيراً ورقماً.", "Enter a valid name and email address, and a password of at least 12 characters with uppercase, lowercase and a number."],
    ["هذا البريد مسجل بالفعل.", "This email address is already registered."],
    ["تم قفل الحساب مؤقتاً بسبب محاولات فاشلة متكررة.", "Your account is temporarily locked after repeated failed attempts."],
    ["البريد الإلكتروني أو كلمة المرور غير صحيحة.", "The email address or password is incorrect."],
    ["رمز المصادقة متعددة العوامل غير صحيح.", "The multi-factor authentication code is incorrect."],
    ["رمز المصادقة غير صحيح.", "The authentication code is incorrect."],
    ["الجلسة غير صالحة.", "Your session is invalid. Please sign in again."],
    ["يجب تسجيل الدخول.", "Please sign in to continue."],
    ["خدمة البريد الإلكتروني غير مهيأة لاستعادة الحساب.", "Email delivery is not configured for account recovery."],
    ["رمز الاستعادة وكلمة مرور قوية مطلوبان.", "A reset token and a strong password are required."],
    ["رمز الاستعادة غير صالح أو منتهي.", "This password reset link is invalid or has expired."],
    ["تعذر تحديث كلمة المرور حالياً.", "We couldn't update your password right now."],
    ["رمز التأكيد مطلوب.", "A verification token is required."],
    ["رمز التأكيد غير صالح أو منتهي.", "This verification link is invalid or has expired."],
    ["تعذر تأكيد البريد الإلكتروني حالياً.", "We couldn't verify your email address right now."],
    ["تعذر إنشاء الحساب. حاول مرة أخرى.", "We couldn't create your account. Please try again."],
    ["تعذر تسجيل الدخول حالياً.", "We couldn't sign you in right now."],
    ["تعذر إتمام العملية.", "We couldn't complete the request."],
    ["حدث خطأ غير متوقع.", "An unexpected error occurred."],
    ["تعذر تأكيد البريد الإلكتروني.", "We couldn't verify your email address."],
    ["رابط تأكيد البريد غير صالح.", "This email verification link is invalid."],
    ["إذا كان البريد مسجلاً فسيتم إرسال تعليمات الاستعادة.", "If the address is registered, reset instructions will be sent."],
    ["تم تغيير كلمة المرور. يمكنك تسجيل الدخول الآن.", "Your password has been changed. You can now sign in."],
    ["تم تأكيد بريدك الإلكتروني بنجاح.", "Your email address has been verified."],
  ];
  return knownErrors.find(([arabic]) => message.includes(arabic))?.[1] ?? message;
}

export default function LoginPage({ lang, setLang }: LoginPageProps) {
  const copy = (english: string, arabic: string) => t(lang, english, arabic);
  const isArabic = lang === "ar";
  const [mode, setMode] = useState<Mode>(() => {
    if (window.location.pathname === "/reset-password") return "reset";
    if (window.location.pathname === "/verify-email") return "verify";
    return "login";
  });
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [adminSetupToken, setAdminSetupToken] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [mfaRequired, setMfaRequired] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const resetToken = useMemo(() => new URLSearchParams(window.location.search).get("token") || "", []);
  const next = useMemo(() => {
    const requested = new URLSearchParams(window.location.search).get("next") || "/";
    return requested.startsWith("/") && !requested.startsWith("//") && !requested.includes("\\") ? requested : "/";
  }, []);

  useEffect(() => {
    if (mode !== "verify") return;
    if (!resetToken) {
      setError("رابط تأكيد البريد غير صالح.");
      return;
    }
    let active = true;
    fetch("/api/auth/email-verification/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ token: resetToken }),
    }).then(async response => {
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "تعذر تأكيد البريد الإلكتروني.");
      if (active) setNotice("تم تأكيد بريدك الإلكتروني بنجاح.");
    }).catch(err => {
      if (active) setError(err instanceof Error ? err.message : "تعذر تأكيد البريد الإلكتروني.");
    });
    return () => { active = false; };
  }, [mode, resetToken]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const endpoint = mode === "forgot"
        ? "/api/auth/password-reset/request"
        : mode === "reset"
          ? "/api/auth/password-reset/confirm"
          : `/api/auth/${mode}`;
      const body = mode === "forgot"
        ? { email }
        : mode === "reset"
          ? { token: resetToken, password }
          : { name, email, password, mfaCode, ...(mode === "register" && adminSetupToken ? { adminSetupToken } : {}) };
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) {
        const message = typeof result.error === "string" ? result.error : "تعذر إتمام العملية.";
        if (mode === "login" && (message.includes("المصادقة") || /multi.factor/i.test(message))) {
          setMfaRequired(true);
        }
        throw new Error(message);
      }
      if (mode === "forgot") {
        setNotice("إذا كان البريد مسجلاً فسيتم إرسال تعليمات الاستعادة.");
      } else if (mode === "reset") {
        setNotice("تم تغيير كلمة المرور. يمكنك تسجيل الدخول الآن.");
        setMode("login");
        setPassword("");
      } else {
        window.location.assign(next);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع.");
    } finally {
      setBusy(false);
    }
  }

  const modeTitle = mode === "login"
    ? copy("Sign in", "تسجيل الدخول")
    : mode === "register"
      ? copy("Create an account", "إنشاء حساب جديد")
      : mode === "forgot"
        ? copy("Reset your password", "استعادة كلمة المرور")
        : mode === "reset"
          ? copy("Choose a new password", "تعيين كلمة مرور جديدة")
          : copy("Verify your email", "تأكيد البريد الإلكتروني");
  const modeDescription = mode === "login"
    ? copy("Sign in to continue your lessons and learning journey.", "ادخل إلى حسابك لمتابعة دروسك ورحلتك التعليمية.")
    : mode === "register"
      ? copy("Join Mihwar and explore teachers and learning resources.", "انضم إلى مِحور واستكشف المعلمين والموارد التعليمية.")
      : mode === "forgot"
        ? copy("Enter your email to receive a secure reset link.", "أدخل بريدك الإلكتروني لاستلام رابط آمن للاستعادة.")
        : mode === "reset"
          ? copy("Choose a strong password for your account.", "استخدم كلمة مرور قوية جديدة لحسابك.")
          : copy("Checking your verification link…", "جارٍ التحقق من رابط التأكيد…");

  return (
    <main className="min-h-screen bg-[#041210] relative flex items-center justify-center px-4 py-12 text-[#f3efe6] overflow-hidden" dir={isArabic ? "rtl" : "ltr"}>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#0d5b55]/30 via-[#041210]/90 to-[#020908] pointer-events-none" />
      <div className="absolute top-1/4 -right-24 w-96 h-96 bg-[#14b8a6]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -left-24 w-96 h-96 bg-[#f59e0b]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-md my-auto">
        <div className="mb-7 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-3 group transition-transform hover:scale-105">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0d5b55] to-[#14b8a6] text-white flex items-center justify-center font-extrabold text-2xl shadow-[0_0_24px_rgba(20,184,166,0.45)] border border-[#2dd4bf]/40" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 44 44" fill="none"><path d="M8 30.5C8 18.7 14.5 9 22 9s14 9.7 14 21.5" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round"/><path d="M13.5 31c1.1-6.7 4.1-11 8.5-11s7.4 4.3 8.5 11" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round"/><circle cx="22" cy="31.5" r="3.5" fill="#fef08a"/><path d="M22 35v4" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round"/></svg>
            </div>
            <div className={isArabic ? "text-right" : "text-left"}>
              <span className="text-3xl font-black tracking-tight text-white block leading-none">مِحور</span>
              <span className="text-[10px] font-bold tracking-[0.24em] text-[#a7f3d0] uppercase">MIHWAR</span>
            </div>
          </Link>
          <button
            type="button"
            className="language-button"
            onClick={() => setLang(isArabic ? "en" : "ar")}
            aria-label={copy("Switch language to Arabic", "تغيير اللغة إلى الإنجليزية")}
          >
            <Globe2 size={16} />
            <span>{isArabic ? "EN" : "عربي"}</span>
          </button>
        </div>

        <section className="rounded-3xl border border-[#2dd4bf]/30 bg-[#061a17]/85 backdrop-blur-xl p-6 sm:p-8 shadow-[0_20px_55px_rgba(0,0,0,0.6)]">
          <div className="mb-6 text-center">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#6ee7b7] tracking-wider mb-2">
              <Sparkles size={14} className="text-[#fef08a]" />
              <span>{copy("Learning and opportunity", "بوابة التعليم والمستقبل")}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold bg-gradient-to-r from-white via-[#fef08a] to-[#f59e0b] bg-clip-text text-transparent">
              {modeTitle}
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-[#cbd5e1]">{modeDescription}</p>
          </div>

          {(mode === "login" || mode === "register") && <div className="mb-6 grid grid-cols-2 rounded-2xl bg-[#031411]/80 p-1.5 border border-[#2dd4bf]/20 text-sm font-bold">
            <button type="button" onClick={() => { setMode("login"); setError(""); setNotice(""); }} className={`rounded-xl py-2.5 transition-all duration-200 ${mode === "login" ? "bg-gradient-to-r from-[#0d5b55] to-[#14b8a6] text-white shadow-lg border border-[#5eead4]/40" : "text-[#8bb5a6] hover:text-white"}`}>
              {copy("Sign in", "تسجيل الدخول")}
            </button>
            <button type="button" onClick={() => { setMode("register"); setError(""); setNotice(""); }} className={`rounded-xl py-2.5 transition-all duration-200 ${mode === "register" ? "bg-gradient-to-r from-[#0d5b55] to-[#14b8a6] text-white shadow-lg border border-[#5eead4]/40" : "text-[#8bb5a6] hover:text-white"}`}>
              {copy("Create account", "حساب جديد")}
            </button>
          </div>}

          {mode !== "verify" && <form onSubmit={submit} className="space-y-4">
            {mode === "register" && <div>
              <label className="block text-xs font-bold text-[#a7f3d0] mb-1.5">{copy("Full name", "الاسم الكامل")}</label>
              <div className="relative">
                <div className={`absolute inset-y-0 ${isArabic ? "right-0 pr-3.5" : "left-0 pl-3.5"} flex items-center pointer-events-none text-[#2dd4bf]`}><User size={17} /></div>
                <input required minLength={2} maxLength={160} value={name} onChange={event => setName(event.target.value)} autoComplete="name" className={`w-full rounded-xl border border-[#2dd4bf]/30 bg-[#082622]/90 ${isArabic ? "pr-10 pl-4" : "pl-10 pr-4"} py-3 text-sm text-white placeholder-[#719889] outline-none transition focus:border-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8]`} placeholder={copy("Your full name", "اسمك الكامل")} />
              </div>
            </div>}

            {(mode === "login" || mode === "register" || mode === "forgot") && <div>
              <label className="block text-xs font-bold text-[#a7f3d0] mb-1.5">{copy("Email address", "البريد الإلكتروني")}</label>
              <div className="relative">
                <div className={`absolute inset-y-0 ${isArabic ? "right-0 pr-3.5" : "left-0 pl-3.5"} flex items-center pointer-events-none text-[#2dd4bf]`}><Mail size={17} /></div>
                <input required type="email" value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" className={`w-full rounded-xl border border-[#2dd4bf]/30 bg-[#082622]/90 ${isArabic ? "pr-10 pl-4" : "pl-10 pr-4"} py-3 text-sm text-white placeholder-[#719889] outline-none transition focus:border-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8]`} placeholder="name@example.com" dir="ltr" />
              </div>
            </div>}

            {(mode === "login" || mode === "register" || mode === "reset") && <div>
              <label className="block text-xs font-bold text-[#a7f3d0] mb-1.5">{copy("Password", "كلمة المرور")}</label>
              <div className="relative">
                <div className={`absolute inset-y-0 ${isArabic ? "right-0 pr-3.5" : "left-0 pl-3.5"} flex items-center pointer-events-none text-[#2dd4bf]`}><Lock size={17} /></div>
                <input required type="password" minLength={mode === "register" || mode === "reset" ? 12 : 1} value={password} onChange={event => setPassword(event.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} className={`w-full rounded-xl border border-[#2dd4bf]/30 bg-[#082622]/90 ${isArabic ? "pr-10 pl-4" : "pl-10 pr-4"} py-3 text-sm text-white placeholder-[#719889] outline-none transition focus:border-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8]`} placeholder={mode === "register" || mode === "reset" ? copy("12+ characters, upper- and lowercase, and a number", "12 حرفًا على الأقل مع حرف كبير وآخر صغير ورقم") : copy("Password", "كلمة المرور")} dir="ltr" />
              </div>
            </div>}

            {mode === "login" && mfaRequired && <div>
              <label className="block text-xs font-bold text-[#a7f3d0] mb-1.5">{copy("Multi-factor authentication code", "رمز المصادقة متعددة العوامل")}</label>
              <input required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={mfaCode} onChange={event => setMfaCode(event.target.value)} className="w-full rounded-xl border border-[#2dd4bf]/30 bg-[#082622]/90 px-4 py-3 text-sm text-white outline-none" placeholder="123456" dir="ltr" />
            </div>}

            {mode === "register" && <details className="rounded-xl border border-[#2dd4bf]/20 bg-[#051a17]/60 p-3.5">
              <summary className="cursor-pointer text-xs font-bold text-[#fef08a] flex items-center gap-2">
                <KeyRound size={14} />
                <span>{copy("Set up a platform administrator (owner only)", "إعداد حساب مدير المنصة (للمالك فقط)")}</span>
              </summary>
              <div className="mt-3">
                <label className="block text-xs font-bold text-[#a7f3d0] mb-1">{copy("Bootstrap token", "رمز التأسيس الأمني")}</label>
                <input type="password" value={adminSetupToken} onChange={event => setAdminSetupToken(event.target.value)} autoComplete="off" className="w-full rounded-lg border border-[#2dd4bf]/30 bg-[#082622] px-3 py-2 text-xs text-white placeholder-[#719889] outline-none focus:border-[#38bdf8]" placeholder="ADMIN_SETUP_TOKEN" dir="ltr" />
                <p className="mt-2 text-[10.5px] leading-relaxed text-[#94a3b8]">{copy("Use the one-time setup token configured on the server. Never share it.", "استخدم رمز الإعداد لمرة واحدة الموجود في إعداد الخادم، ولا تشاركه.")}</p>
              </div>
            </details>}

            {error && <div role="alert" className="flex items-center gap-2 rounded-xl bg-red-950/60 border border-red-500/40 px-4 py-3 text-xs font-medium text-red-200"><ShieldAlert size={16} className="text-red-400 flex-none" /><span>{localizeAuthError(error, lang)}</span></div>}
            {notice && <p role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 px-4 py-3 text-xs text-emerald-100">{localizeAuthError(notice, lang)}</p>}

            <button disabled={busy} className="w-full rounded-full bg-gradient-to-r from-[#14b8a6] to-[#0d9488] hover:brightness-110 py-3.5 text-sm font-bold text-white transition-all shadow-[0_0_24px_rgba(20,184,166,0.45)] border border-[#5eead4]/50 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer">
              {busy
                ? copy("Please wait…", "جارٍ التحقق…")
                : mode === "login"
                  ? copy("Sign in to Mihwar", "دخول إلى مِحور")
                  : mode === "register"
                    ? copy("Create your account", "إنشاء الحساب ومتابعة التعلم")
                    : mode === "forgot"
                      ? copy("Send reset link", "إرسال رابط الاستعادة")
                      : copy("Change password", "تغيير كلمة المرور")}
            </button>
            {mode === "login" && <button type="button" onClick={() => { setMode("forgot"); setError(""); setNotice(""); }} className="w-full text-xs font-bold text-[#a7f3d0] hover:text-white">{copy("Forgot password?", "نسيت كلمة المرور؟")}</button>}
            {(mode === "forgot" || mode === "reset") && <button type="button" onClick={() => { setMode("login"); setError(""); setNotice(""); }} className="w-full text-xs font-bold text-[#a7f3d0] hover:text-white">{copy("Back to sign in", "العودة إلى تسجيل الدخول")}</button>}
          </form>}

          {mode === "verify" && (error || notice) && <p role={error ? "alert" : "status"} className={`rounded-xl border px-4 py-3 text-xs ${error ? "border-red-500/40 bg-red-950/50 text-red-200" : "border-emerald-500/30 bg-emerald-950/30 text-emerald-100"}`}>{localizeAuthError(error || notice, lang)}</p>}
          <p className="mt-5 text-center text-[11px] leading-relaxed text-[#94a3b8]">{copy("For your security, use a private device and never share your sign-in details.", "لحماية حسابك، استخدم جهازًا خاصًا ولا تشارك بيانات تسجيل الدخول.")}</p>
        </section>

        <div className="mt-6 text-center">
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#a7f3d0] hover:text-white transition-colors">
            {isArabic ? <ArrowUpRight size={15} /> : <ArrowUpLeft size={15} />}
            <span>{copy("Back to home", "العودة إلى الصفحة الرئيسية")}</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
