"use client";

// نموذج تسجيل الدخول: حقول بيضاء مستديرة + زر عين لكلمة المرور
import { useActionState, useEffect, useState } from "react";
import { loginAction, type AuthFormState } from "@/app/signin/actions";
import { TurnstileWidget } from "@/components/auth/turnstile-widget";
import { PasswordInput } from "@/components/auth/password-input";
import { authButtonClass, authInputClass } from "@/components/auth/auth-styles";

const initialState: AuthFormState = {};

const TURNSTILE_ENABLED = Boolean(
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
);

export function LoginForm({ callbackUrl = "/" }: { callbackUrl?: string }) {
  const [state, formAction, pending] = useActionState(
    loginAction,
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

  return (
    <form action={formAction} className="w-full space-y-4 text-right">
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      {state.error && (
        <p className="text-center text-xs text-destructive">{state.error}</p>
      )}

      <input
        name="username"
        dir="ltr"
        required
        autoComplete="username"
        placeholder="اسم المستخدم"
        aria-label="اسم المستخدم"
        className={authInputClass}
      />

      <PasswordInput name="password" autoComplete="current-password" />

      {/* تحقق Cloudflare Turnstile — لا يظهر إلا بعد ضبط مفاتيحه */}
      <TurnstileWidget onTokenChange={setHumanToken} />

      <button
        type="submit"
        disabled={pending || waitingForToken}
        className={authButtonClass}
      >
        {pending
          ? "جارٍ الدخول…"
          : waitingForToken
            ? "جارٍ التحقق من أنك إنسان…"
            : "تسجيل الدخول"}
      </button>
    </form>
  );
}
