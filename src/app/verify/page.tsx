import { submitCodeAction, submitEmailAction } from "./actions";

export const metadata = { title: "التحقق من الحساب — DocMath DZ" };

const ERRORS: Record<string, string> = {
  code: "الرمز غير صحيح أو منتهٍ. سنتحقق الآن عبر إيميلك: أدخل إيميلك وسنرسل إليه رمزًا.",
  email: "نقبل إيميلات Gmail فقط — أدخل إيميلًا ينتهي بـ @gmail.com.",
  taken: "هذا الإيميل مربوط بحساب آخر، أدخل إيميلًا آخر.",
  send: "تعذّر إرسال الرمز إلى هذا الإيميل، تحقق منه وحاول بإيميل آخر.",
  rate: "محاولات كثيرة. سنتحقق الآن عبر إيميلك: أدخل إيميلك وسنرسل إليه رمزًا.",
};

export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; step?: string; error?: string; via?: string }>;
}) {
  const sp = await searchParams;
  const token = sp.token || "";
  const step = sp.step === "email" ? "email" : "code";
  return (
    <div dir="rtl" className="mx-auto w-full max-w-sm px-6 py-14">
      <h1 className="text-center text-xl font-bold tracking-tight">
        التحقق من حسابك
      </h1>
      {sp.error && ERRORS[sp.error] ? (
        <p className="mt-4 text-center text-sm text-destructive">{ERRORS[sp.error]}</p>
      ) : null}

      {step === "email" ? (
        <form action={submitEmailAction} className="mt-8 space-y-6 text-right">
          <input type="hidden" name="token" value={token} />
          <label className="block text-xs font-semibold text-muted-foreground">
            إيميلك
            <input
              name="email"
              type="email"
              dir="ltr"
              required
              autoComplete="email"
              placeholder="you@gmail.com"
              className="mt-1 w-full border-0 border-b bg-transparent px-0 py-2 text-sm font-normal text-foreground outline-none transition-colors focus:border-primary"
            />
          </label>
          <button
            type="submit"
            className="w-full rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90"
          >
            إرسال رمز التحقق إلى إيميلي
          </button>
        </form>
      ) : (
        <form action={submitCodeAction} className="mt-8 space-y-6 text-right">
          <input type="hidden" name="token" value={token} />
          <p className="text-center text-sm text-muted-foreground">
            {sp.via === "email"
              ? "أرسلنا رمزًا من 6 أرقام إلى إيميلك، أدخله هنا."
              : "أرسلنا إليك رمز تحقق من 6 أرقام، أدخله هنا."}
          </p>
          <label className="block text-xs font-semibold text-muted-foreground">
            رمز التحقق
            <input
              name="code"
              dir="ltr"
              required
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="123456"
              className="mt-1 w-full border-0 border-b bg-transparent px-0 py-2 text-center text-lg tracking-[0.4em] font-normal text-foreground outline-none transition-colors focus:border-primary"
            />
          </label>
          <button
            type="submit"
            className="w-full rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90"
          >
            تأكيد الرمز
          </button>
        </form>
      )}
    </div>
  );
}
