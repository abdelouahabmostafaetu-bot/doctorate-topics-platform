"use client";

// نموذج إنشاء حساب: حقول بخط سفلي فقط — بدون صناديق
import { useActionState, useEffect, useState } from "react";
import { registerAction, type SignupFormState } from "@/app/signup/actions";
import { TurnstileWidget } from "@/components/auth/turnstile-widget";
import { TeacherCourseOnboardingModal } from "@/components/auth/teacher-course-onboarding";

const initialState: SignupFormState = {};

const TURNSTILE_ENABLED = Boolean(
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
);
const VERIFY_ENABLED =
  process.env.NEXT_PUBLIC_APPWRITE_AUTH_ENABLED === "true";
// الهاتف مخفي مؤقتًا: لا مزود SMS بعد فلا تصل الرموز — يُعاد إظهاره
// بـ NEXT_PUBLIC_APPWRITE_PHONE_ENABLED=true بعد ربط المزود
const PHONE_ENABLED =
  process.env.NEXT_PUBLIC_APPWRITE_PHONE_ENABLED === "true";

export function SignupForm({ callbackUrl = "/" }: { callbackUrl?: string }) {
  const [state, formAction, pending] = useActionState(
    registerAction,
    initialState,
  );
  // رمز Turnstile الحالي — يبقى زر الإرسال معطّلًا حتى يصدر
  const [humanToken, setHumanToken] = useState<string | null>(null);

  // رموز Turnstile أحادية الاستعمال — صفّر الودجت بعد كل محاولة فاشلة
  // وإلا أرسلت المحاولة التالية رمزًا مستهلَكًا فيرفضه Cloudflare دائمًا
  useEffect(() => {
    if (!state.error) return;
    setHumanToken(null);
    const w = window as unknown as { turnstile?: { reset: () => void } };
    w.turnstile?.reset();
  }, [state.error]);

  const waitingForToken = TURNSTILE_ENABLED && !humanToken;
  const [verifyMethod, setVerifyMethod] = useState<"email" | "phone">("email");
  // قيم محفوظة في العميل حتى لا يضيع النموذج عند أي خطأ — كلمة المرور وحدها تُمسح
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [userType, setUserType] = useState<"student" | "teacher">("student");
  const [agree, setAgree] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);
  const [teacherModalOpen, setTeacherModalOpen] = useState(false);
  const [courseSubmitted, setCourseSubmitted] = useState(false);

  // استرجاع القيم التي أعادها الخادم مع الخطأ
  useEffect(() => {
    if (!state.values) return;
    setUsername(state.values.username);
    setUserType(state.values.userType === "teacher" ? "teacher" : "student");
    setVerifyMethod(
      PHONE_ENABLED && state.values.verifyMethod === "phone" ? "phone" : "email",
    );
    setContactEmail(state.values.contactEmail);
    setContactPhone(state.values.contactPhone);
    setAgree(state.values.agree);
    setPassword("");
    setConfirmPassword("");
  }, [state.values]);

  // تحقق فوري قبل الإرسال: كلمة المرور وGmail — دون فقدان أي حقل
  function validateBeforeSubmit(e: React.FormEvent<HTMLFormElement>) {
    const fail = (msg: string) => {
      e.preventDefault();
      setClientError(msg);
      setPassword("");
      setConfirmPassword("");
    };
    if (password.length < 6)
      return fail("كلمة المرور يجب أن تكون 6 أحرف على الأقل — أعد كتابة كلمة المرور فقط");
    if (password !== confirmPassword)
      return fail("كلمتا المرور غير متطابقتين — أعد كتابة كلمة المرور فقط");
    if (VERIFY_ENABLED && (!PHONE_ENABLED || verifyMethod === "email")) {
      const email = contactEmail.trim().toLowerCase();
      const at = email.lastIndexOf("@");
      if (at <= 0 || email.slice(at + 1) !== "gmail.com")
        return fail("نقبل إيميلات Gmail فقط — أدخل إيميلًا ينتهي بـ @gmail.com");
    }
    setClientError(null);
  }

  return (
    <>
    <form action={formAction} onSubmit={validateBeforeSubmit} className="w-full space-y-6 text-right">
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      {(clientError || state.error) && (
        <p className="text-center text-xs text-destructive">{clientError || state.error}</p>
      )}

      <label className="block text-xs font-semibold text-muted-foreground">
        اسم المستخدم
        <input
          name="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          dir="ltr"
          required
          minLength={3}
          maxLength={20}
          autoComplete="username"
          placeholder="username"
          className="mt-1 w-full border-0 border-b bg-transparent px-0 py-2 text-sm font-normal text-foreground outline-none transition-colors focus:border-primary"
        />
        <span className="mt-1 block text-xs font-normal text-muted-foreground">
          3–20 حرفًا لاتينيًا أو أرقامًا — بدون مسافات
        </span>
      </label>

      <label className="block text-xs font-semibold text-muted-foreground">
        كلمة المرور
        <input
          name="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          type="password"
          dir="ltr"
          required
          minLength={6}
          autoComplete="new-password"
          placeholder="••••••••"
          className="mt-1 w-full border-0 border-b bg-transparent px-0 py-2 text-sm font-normal text-foreground outline-none transition-colors focus:border-primary"
        />
      </label>

      <label className="block text-xs font-semibold text-muted-foreground">
        تأكيد كلمة المرور
        <input
          name="confirmPassword"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          type="password"
          dir="ltr"
          required
          minLength={6}
          autoComplete="new-password"
          placeholder="••••••••"
          className="mt-1 w-full border-0 border-b bg-transparent px-0 py-2 text-sm font-normal text-foreground outline-none transition-colors focus:border-primary"
        />
      </label>

      {VERIFY_ENABLED && (
        <fieldset>
          <legend className="text-xs font-semibold text-muted-foreground">
            التحقق من الحساب
          </legend>
          {!PHONE_ENABLED && (
            <input type="hidden" name="verifyMethod" value="email" />
          )}
          {PHONE_ENABLED && (
          <div className="mt-2 grid grid-cols-2 gap-3">
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-full border px-3 py-2 text-sm transition has-[:checked]:border-primary has-[:checked]:bg-primary/10 has-[:checked]:font-semibold">
              <input type="radio" name="verifyMethod" value="email" checked={verifyMethod === "email"} onChange={() => setVerifyMethod("email")} className="accent-[hsl(var(--primary))]" />
              بالإيميل
            </label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-full border px-3 py-2 text-sm transition has-[:checked]:border-primary has-[:checked]:bg-primary/10 has-[:checked]:font-semibold">
              <input type="radio" name="verifyMethod" value="phone" checked={verifyMethod === "phone"} onChange={() => setVerifyMethod("phone")} className="accent-[hsl(var(--primary))]" />
              برقم هاتف جزائري
            </label>
          </div>
          )}
          {!PHONE_ENABLED || verifyMethod === "email" ? (
            <label className="mt-4 block text-xs font-semibold text-muted-foreground">
              إيميلك
              <input name="contactEmail" type="email" dir="ltr" required autoComplete="email" placeholder="you@gmail.com" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className="mt-1 w-full border-0 border-b bg-transparent px-0 py-2 text-sm font-normal text-foreground outline-none transition-colors focus:border-primary" />
              <span className="mt-1 block text-xs font-normal text-muted-foreground">نقبل Gmail فقط — سنرسل إليه رمز تحقق من 6 أرقام</span>
            </label>
          ) : (
            <label className="mt-4 block text-xs font-semibold text-muted-foreground">
              رقم هاتفك الجزائري
              <input name="contactPhone" type="tel" dir="ltr" required autoComplete="tel" placeholder="05xxxxxxxx" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} className="mt-1 w-full border-0 border-b bg-transparent px-0 py-2 text-sm font-normal text-foreground outline-none transition-colors focus:border-primary" />
              <span className="mt-1 block text-xs font-normal text-muted-foreground">أرقام جزائرية فقط — سنرسل إليه رمز تحقق</span>
            </label>
          )}
        </fieldset>
      )}

      <fieldset>
        <legend className="text-xs font-semibold text-muted-foreground">
          صفتك
        </legend>
        <div className="mt-2 grid grid-cols-2 gap-3">
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-full border px-3 py-2 text-sm transition has-[:checked]:border-primary has-[:checked]:bg-primary/10 has-[:checked]:font-semibold">
            <input
              type="radio"
              name="userType"
              value="student"
              checked={userType === "student"}
              onChange={() => setUserType("student")}
              className="accent-[hsl(var(--primary))]"
            />
            طالب
          </label>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-full border px-3 py-2 text-sm transition has-[:checked]:border-primary has-[:checked]:bg-primary/10 has-[:checked]:font-semibold">
            <input
              type="radio"
              name="userType"
              value="teacher"
              checked={userType === "teacher"}
              onChange={() => {
                setUserType("teacher");
                if (!courseSubmitted) {
                  setTeacherModalOpen(true);
                }
              }}
              className="accent-[hsl(var(--primary))]"
            />
            أستاذ
          </label>
        </div>
        {userType === "teacher" && (
          <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/8 px-3 py-2 text-[11px]">
            {courseSubmitted ? (
              <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                ✓ تم إرسال طلب إعلان دورتك للإدارة
              </span>
            ) : (
              <>
                <span className="text-muted-foreground">
                  هل تقدّم دورة في الرياضيات؟ نضع إعلانك مجانًا
                </span>
                <button
                  type="button"
                  onClick={() => setTeacherModalOpen(true)}
                  className="shrink-0 font-bold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-300"
                >
                  تقديم دورة
                </button>
              </>
            )}
          </div>
        )}
      </fieldset>

      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="agree"
          checked={agree}
          onChange={(e) => setAgree(e.target.checked)}
          required
          className="accent-[hsl(var(--primary))]"
        />
        أوافق على شروط الاستخدام
      </label>

      {/* تحقق Cloudflare Turnstile — لا يظهر إلا بعد ضبط مفاتيحه */}
      <TurnstileWidget onTokenChange={setHumanToken} />

      <button
        type="submit"
        disabled={pending || waitingForToken}
        className="w-full rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90 disabled:opacity-50"
      >
        {pending
          ? "جارٍ إنشاء الحساب…"
          : waitingForToken
            ? "جارٍ التحقق من أنك إنسان…"
            : "إنشاء الحساب"}
      </button>
    </form>

    <TeacherCourseOnboardingModal
      open={teacherModalOpen}
      mode="signup"
      defaultProfessorName={username}
      onClose={() => setTeacherModalOpen(false)}
      onSkip={() => setTeacherModalOpen(false)}
      onSubmitted={() => setCourseSubmitted(true)}
    />
    </>
  );
}
