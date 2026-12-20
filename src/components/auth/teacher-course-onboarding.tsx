"use client";

import { useState, useTransition } from "react";
import { googleSignInAction } from "@/app/signin/actions";

type OnboardingStep = "role" | "offer" | "form" | "done";

function GoogleLogo({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.98.66-2.23 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09a6.6 6.6 0 0 1 0-4.18V7.07H2.18a11 11 0 0 0 0 9.86l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
      />
    </svg>
  );
}

export function TeacherCourseOnboardingModal({
  open,
  mode,
  defaultProfessorName = "",
  onClose,
  onSkip,
  onSubmitted,
  onContinueGoogle,
  googlePending = false,
}: {
  open: boolean;
  mode: "signup" | "google";
  defaultProfessorName?: string;
  onClose: () => void;
  onSkip: () => void;
  onSubmitted?: () => void;
  onContinueGoogle?: () => void;
  googlePending?: boolean;
}) {
  const [step, setStep] = useState<OnboardingStep>(
    mode === "google" ? "role" : "offer",
  );
  const [professorName, setProfessorName] = useState(defaultProfessorName);
  const [professorTitle, setProfessorTitle] = useState("");
  const [courseTitle, setCourseTitle] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [courseMode, setCourseMode] = useState("online_live");
  const [whatsapp, setWhatsapp] = useState("");
  const [priceNote, setPriceNote] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  function resetAndClose() {
    setError(null);
    setStep(mode === "google" ? "role" : "offer");
    onClose();
  }

  async function handleSubmitCourse(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/courses/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          professorName,
          professorTitle,
          courseTitle,
          specialty,
          mode: courseMode,
          whatsapp,
          priceNote,
          description,
          source: mode === "google" ? "google_signin" : "signup",
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "تعذّر إرسال الطلب، حاول مرة أخرى.");
        return;
      }
      setStep("done");
      onSubmitted?.();
    } catch {
      setError("حدث خطأ في الاتصال، حاول مرة أخرى.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={resetAndClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-border bg-card shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden
          className="h-1 w-full bg-gradient-to-l from-emerald-500/80 via-primary/70 to-transparent"
        />

        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              {step === "role"
                ? "الدخول بحساب Google"
                : step === "offer"
                  ? "دعوة خاصة للأساتذة"
                  : step === "form"
                    ? "نموذج إعلان دورة مجاني"
                    : "تم إرسال الطلب ✓"}
            </span>
            <button
              type="button"
              onClick={resetAndClose}
              aria-label="إغلاق"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border/80 text-xs text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              ✕
            </button>
          </div>

          {/* الخطوة 0 (خاص بـ Google): هل أنت طالب أم أستاذ؟ */}
          {step === "role" && (
            <div className="mt-4 text-center">
              <h2 className="text-lg font-bold text-foreground">
                هل أنت طالب أم أستاذ؟
              </h2>
              <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
                اختر صفتك قبل المتابعة بحسابك على Google لنقدم لك التجربة
                المناسبة.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={googlePending}
                  onClick={() => onContinueGoogle?.()}
                  className="group flex flex-col items-center gap-2 rounded-2xl border border-border bg-background/60 p-4 transition hover:-translate-y-0.5 hover:border-primary/50 hover:bg-primary/5 disabled:opacity-60"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-500/12 text-xl">
                    🎓
                  </span>
                  <span className="text-sm font-bold text-foreground">
                    {googlePending ? "جارٍ التوجيه..." : "طالب"}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    دخول مباشر بحساب قوقل
                  </span>
                </button>

                <button
                  type="button"
                  disabled={googlePending}
                  onClick={() => setStep("offer")}
                  className="group flex flex-col items-center gap-2 rounded-2xl border border-emerald-500/35 bg-emerald-500/5 p-4 transition hover:-translate-y-0.5 hover:border-emerald-500 hover:bg-emerald-500/10 disabled:opacity-60"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500/15 text-xl">
                    👨‍🏫
                  </span>
                  <span className="text-sm font-bold text-foreground">
                    أستاذ
                  </span>
                  <span className="text-[11px] text-emerald-700 dark:text-emerald-300">
                    متابعة كأستاذ رياضيات
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* الخطوة 1: عرض إعلان الدورة المجاني (نعم / لا) */}
          {step === "offer" && (
            <div className="mt-4">
              <h2 className="text-lg font-bold leading-snug text-foreground">
                هل تقدّم دورات في الرياضيات؟
              </h2>
              <p className="mt-2.5 text-sm leading-7 text-foreground/90">
                يمكنك تقديم دورات في الرياضيات في موقعنا، حيث سنضع{" "}
                <strong className="text-emerald-600 dark:text-emerald-400">
                  إعلانًا خاصًا بدورتك مجانًا
                </strong>
                .
              </p>

              <div className="mt-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/8 p-3.5 text-xs leading-6 text-foreground/90">
                <p className="font-semibold text-emerald-700 dark:text-emerald-300">
                  الموقع سيكون وسيطًا بينك وبين الطلبة فقط
                </p>
                <p className="mt-0.5 text-muted-foreground">
                  نحن لن نأخذ أي شيء من ثمن الدورة — فقط نضع الإعلان، والتواصل
                  والاتفاق والدفع يتم مباشرة بينك وبين الطلبة.
                </p>
              </div>

              <div className="mt-5 grid gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep("form")}
                  className="inline-flex h-11 w-full items-center justify-center rounded-full bg-emerald-600 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-500"
                >
                  نعم، أريد تقديم دورة
                </button>

                <button
                  type="button"
                  disabled={googlePending}
                  onClick={() => {
                    if (mode === "google") {
                      onContinueGoogle?.();
                    } else {
                      onSkip();
                      resetAndClose();
                    }
                  }}
                  className="inline-flex h-10 w-full items-center justify-center rounded-full border border-border bg-transparent px-5 text-xs font-semibold text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-60"
                >
                  {mode === "google"
                    ? googlePending
                      ? "جارٍ التوجيه إلى Google..."
                      : "لا، المتابعة والدخول بحساب Google"
                    : "لا، أكمل إنشاء الحساب عاديًا"}
                </button>
              </div>
            </div>
          )}

          {/* الخطوة 2: نموذج تفاصيل الدورة */}
          {step === "form" && (
            <div className="mt-3">
              <h2 className="text-base font-bold text-foreground">
                معلومات دورتك في الرياضيات
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                سيُرسل النموذج مباشرة إلى إدارة الموقع لمراجعته ونشر إعلانك
                مجانًا.
              </p>

              <form onSubmit={handleSubmitCourse} className="mt-4 grid gap-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1 text-xs">
                    <span className="font-semibold">اسم الأستاذ *</span>
                    <input
                      required
                      value={professorName}
                      onChange={(e) => setProfessorName(e.target.value)}
                      placeholder="د. / أ. الاسم الكامل"
                      className="h-10 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                    />
                  </label>
                  <label className="grid gap-1 text-xs">
                    <span className="font-semibold">الصفة / الجامعة</span>
                    <input
                      value={professorTitle}
                      onChange={(e) => setProfessorTitle(e.target.value)}
                      placeholder="أستاذ جامعي / دكتور..."
                      className="h-10 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                    />
                  </label>
                </div>

                <label className="grid gap-1 text-xs">
                  <span className="font-semibold">عنوان الدورة *</span>
                  <input
                    required
                    value={courseTitle}
                    onChange={(e) => setCourseTitle(e.target.value)}
                    placeholder="مثال: تحضير مسابقة الدكتوراه — الجبر الخطي"
                    className="h-10 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                  />
                </label>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1 text-xs">
                    <span className="font-semibold">التخصص</span>
                    <input
                      value={specialty}
                      onChange={(e) => setSpecialty(e.target.value)}
                      placeholder="التحليل، الجبر، الاحتمالات..."
                      className="h-10 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                    />
                  </label>
                  <label className="grid gap-1 text-xs">
                    <span className="font-semibold">نمط الدورة</span>
                    <select
                      value={courseMode}
                      onChange={(e) => setCourseMode(e.target.value)}
                      className="h-10 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                    >
                      <option value="online_live">مباشر عن بُعد</option>
                      <option value="recorded">دروس مسجلة</option>
                      <option value="hybrid">حضوري + عن بُعد</option>
                      <option value="onsite">حضوري</option>
                    </select>
                  </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1 text-xs">
                    <span className="font-semibold">رقم واتساب أو رابط *</span>
                    <input
                      required
                      dir="ltr"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="0550123456"
                      className="h-10 rounded-xl border border-input bg-background px-3 text-left text-xs outline-none focus:border-primary"
                    />
                  </label>
                  <label className="grid gap-1 text-xs">
                    <span className="font-semibold">ثمن الدورة (اختياري)</span>
                    <input
                      value={priceNote}
                      onChange={(e) => setPriceNote(e.target.value)}
                      placeholder="مثال: 4,500 دج"
                      className="h-10 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                    />
                  </label>
                </div>

                <label className="grid gap-1 text-xs">
                  <span className="font-semibold">شرح الدورة وتفاصيلها *</span>
                  <textarea
                    required
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="اكتب شرحًا للدورة، الفئة المستهدفة، عدد الحصص، المحاور، والتوقيت..."
                    className="rounded-xl border border-input bg-background p-3 text-xs leading-6 outline-none focus:border-primary"
                  />
                </label>

                {error && (
                  <p className="text-xs font-medium text-rose-500">{error}</p>
                )}

                <div className="mt-1 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStep("offer")}
                    className="h-10 rounded-full border border-border px-4 text-xs font-semibold text-muted-foreground transition hover:text-foreground"
                  >
                    رجوع
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="h-10 flex-1 rounded-full bg-emerald-600 px-5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-500 disabled:opacity-60"
                  >
                    {submitting ? "جارٍ إرسال الطلب..." : "إرسال طلب الدورة"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* الخطوة 3: تأكيد الإرسال + استكمال الدخول */}
          {step === "done" && (
            <div className="mt-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-2xl text-emerald-600 dark:text-emerald-400">
                ✓
              </div>
              <h2 className="mt-3 text-base font-bold text-foreground">
                تم إرسال طلب دورتك بنجاح!
              </h2>
              <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
                {mode === "google"
                  ? "وصل طلبك إلى الإدارة لمراجعته ونشر إعلانك مجانًا. يمكنك الآن استكمال تسجيل الدخول بحسابك على Google."
                  : "وصل طلبك إلى الإدارة لمراجعته ونشر إعلانك مجانًا. يمكنك الآن إكمال إنشاء حسابك والدخول بشكل عادي."}
              </p>

              {mode === "google" ? (
                <button
                  type="button"
                  disabled={googlePending}
                  onClick={() => onContinueGoogle?.()}
                  className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground shadow-sm transition hover:opacity-90 disabled:opacity-60"
                >
                  <GoogleLogo size={17} />
                  <span>
                    {googlePending
                      ? "جارٍ التوجيه إلى Google..."
                      : "استكمال الدخول بحساب Google"}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="mt-5 inline-flex h-10 w-full items-center justify-center rounded-full bg-primary px-5 text-xs font-bold text-primary-foreground shadow-sm transition hover:opacity-90"
                >
                  متابعة إنشاء الحساب
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function GoogleSignInWithOnboarding({
  callbackUrl = "/",
}: {
  callbackUrl?: string;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function proceedToGoogle() {
    startTransition(async () => {
      await googleSignInAction(callbackUrl);
    });
  }

  return (
    <>
      <div className="mt-8">
        <button
          type="button"
          onClick={() => setOpen(true)}
          disabled={pending}
          className="flex w-full items-center justify-center gap-2 rounded-full border bg-transparent px-4 py-2 text-sm font-semibold transition hover:bg-accent disabled:opacity-60"
        >
          <GoogleLogo size={17} />
          {pending ? "جارٍ التوجيه إلى Google..." : "المتابعة بحساب Google"}
        </button>
      </div>

      <TeacherCourseOnboardingModal
        open={open}
        mode="google"
        onClose={() => setOpen(false)}
        onSkip={proceedToGoogle}
        onContinueGoogle={proceedToGoogle}
        googlePending={pending}
      />
    </>
  );
}
