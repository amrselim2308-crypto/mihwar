import { LockKeyhole } from "lucide-react";
import { t, type Language } from "@/lib/i18n";

export function isFirstItem<T>(items: readonly T[], item: T): boolean {
  return items[0] === item;
}

export function LockedContentNotice({
  lang,
  compact = false,
}: {
  lang: Language;
  compact?: boolean;
}) {
  return (
    <div
      className={compact ? "content-lock compact" : "content-lock"}
      role="status"
      aria-label={t(lang, "This lesson is locked", "هذا الدرس مقفل")}
    >
      <span className="content-lock-icon"><LockKeyhole size={compact ? 14 : 18} /></span>
      <div>
        <strong>{t(lang, "Locked content", "محتوى مقفل")}</strong>
        {!compact && (
          <p>{t(lang, "Complete or unlock this lesson through the approved MIHWAR access plan.", "أتم أو افتح هذا الدرس من خلال خطة وصول مِحور المعتمدة.")}</p>
        )}
      </div>
    </div>
  );
}
