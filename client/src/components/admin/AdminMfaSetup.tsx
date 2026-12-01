import { useState, type FormEvent } from "react";
import { ShieldCheck, ShieldAlert } from "lucide-react";
import { t } from "@/lib/i18n";

type Props = {
  lang: "ar" | "en";
  enabled: boolean;
};

async function postJson(path: string, body: Record<string, string>) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Request failed");
  return result as { secret?: string; otpauthUrl?: string; success?: boolean };
}

export default function AdminMfaSetup({ lang, enabled }: Props) {
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [secret, setSecret] = useState("");
  const [otpauthUrl, setOtpauthUrl] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function beginSetup(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await postJson("/api/auth/mfa/setup", { password });
      if (!result.secret || !result.otpauthUrl) throw new Error("MFA setup response was incomplete");
      setSecret(result.secret);
      setOtpauthUrl(result.otpauthUrl);
      setPassword("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "تعذر إعداد المصادقة متعددة العوامل.");
    } finally {
      setBusy(false);
    }
  }

  async function confirmSetup(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await postJson("/api/auth/mfa/verify", { code });
      setSecret("");
      setOtpauthUrl("");
      setCode("");
      setNotice(t(lang, "MFA is enabled for this administrator account.", "تم تفعيل المصادقة متعددة العوامل لحساب الإدارة."));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "رمز المصادقة غير صحيح.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="dashboard-panel" aria-labelledby="admin-mfa-heading">
      <div className="panel-heading">
        <div>
          <span className="section-eyebrow">{t(lang, "ACCOUNT SECURITY", "أمان الحساب")}</span>
          <h2 id="admin-mfa-heading"><ShieldCheck size={20} /> {t(lang, "Administrator multi-factor authentication", "المصادقة متعددة العوامل للإدارة")}</h2>
        </div>
        <span className={`status-pill ${enabled ? "status-approved" : "status-pending"}`}>
          {enabled ? t(lang, "Enabled", "مفعّلة") : t(lang, "Not enabled", "غير مفعّلة")}
        </span>
      </div>
      {enabled ? (
        <p>{t(lang, "Your administrator account requires an authenticator code at sign-in.", "يتطلب حساب الإدارة رمز تطبيق المصادقة عند تسجيل الدخول.")}</p>
      ) : secret ? (
        <form onSubmit={confirmSetup} className="space-y-3">
          <p>{t(lang, "Add this key to your authenticator app, then enter its current six-digit code. This key is shown only during setup.", "أضف هذا المفتاح إلى تطبيق المصادقة، ثم أدخل الرمز الحالي المكوّن من ستة أرقام. يظهر المفتاح أثناء الإعداد فقط.")}</p>
          <label className="block text-sm">
            {t(lang, "Authenticator key", "مفتاح تطبيق المصادقة")}
            <input readOnly value={secret} className="mt-1 w-full rounded border px-3 py-2 font-mono" dir="ltr" />
          </label>
          <label className="block text-sm">
            {t(lang, "Provisioning URI", "رابط الإعداد")}
            <input readOnly value={otpauthUrl} className="mt-1 w-full rounded border px-3 py-2 font-mono text-xs" dir="ltr" />
          </label>
          <div className="flex gap-2">
            <input
              required
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              value={code}
              onChange={event => setCode(event.target.value)}
              className="rounded border px-3 py-2"
              aria-label={t(lang, "Six-digit authenticator code", "رمز تطبيق المصادقة")}
              dir="ltr"
            />
            <button type="submit" className="button button-primary" disabled={busy}>{t(lang, "Enable MFA", "تفعيل المصادقة")}</button>
          </div>
        </form>
      ) : (
        <form onSubmit={beginSetup} className="flex flex-wrap items-end gap-3">
          <label className="block text-sm">
            {t(lang, "Current password", "كلمة المرور الحالية")}
            <input required type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} className="mt-1 rounded border px-3 py-2" />
          </label>
          <button type="submit" className="button button-primary" disabled={busy}>{t(lang, "Set up MFA", "إعداد المصادقة")}</button>
        </form>
      )}
      {error && <p role="alert" className="mt-3 text-sm text-red-700"><ShieldAlert size={16} className="inline" /> {error}</p>}
      {notice && <p role="status" className="mt-3 text-sm text-emerald-700">{notice}</p>}
    </section>
  );
}
