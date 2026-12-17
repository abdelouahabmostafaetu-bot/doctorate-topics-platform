"use client";
// زر En/ع — يحفظ اللغة في كعكة وسنة كاملة ثم يعيد التحميل لتطبيق الاتجاه
export function LocaleToggle({ locale }: { locale: "ar" | "en" }) {
  const next = locale === "en" ? "ar" : "en";
  function toggle() {
    document.cookie = `dm_locale=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    try { localStorage.setItem("dm_locale", next); } catch {}
    window.location.reload();
  }
  return (
    <button type="button" onClick={toggle} aria-label={next === "en" ? "Switch to English" : "التبديل إلى العربية"}
      title={next === "en" ? "English" : "العربية"}
      className="rounded-full border px-2.5 py-1 text-xs font-bold leading-none text-muted-foreground transition hover:border-primary hover:text-primary">
      {next === "en" ? "En" : "ع"}
    </button>
  );
}
