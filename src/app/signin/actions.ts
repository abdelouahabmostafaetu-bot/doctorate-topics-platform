"use server";

// تسجيل الدخول باسم المستخدم وكلمة المرور
// محمي بـ: Cloudflare Turnstile (ضد الروبوتات) + حد المحاولات (ضد تخمين كلمات المرور)
import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { safeInternalPath } from "@/lib/safe-redirect";
import { verifyTurnstile } from "@/lib/turnstile";
import { getRequestMeta } from "@/lib/request-meta";
import {
  clearHits,
  isRateLimited,
  isRedirectError,
  recordHit,
} from "@/lib/rate-limit";

export type AuthFormState = { error?: string };

// 5 محاولات فاشلة كحد أقصى لكل IP كل 10 دقائق
const SIGNIN_LIMIT = 5;
const SIGNIN_WINDOW_MS = 10 * 60_000;

// Turnstile يُضيف حقلًا مخفيًا اسمه cf-turnstile-response داخل النموذج.
// نقرأ الاسمين احتياطًا (الحقل المخفي الخاص بنا + حقل Turnstile القياسي).
function readTurnstileToken(formData: FormData): string | undefined {
  const fromWidget = formData.get("cf-turnstile-response");
  const fromHidden = formData.get("cf-turnstile-token");
  const token =
    (typeof fromWidget === "string" && fromWidget) ||
    (typeof fromHidden === "string" && fromHidden) ||
    "";
  return token || undefined;
}

export async function loginAction(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const username = ((formData.get("username") as string) || "").trim();
  const password = (formData.get("password") as string) || "";
  const callbackUrl = safeInternalPath(formData.get("callbackUrl"));

  if (!username || !password) {
    return { error: "يرجى إدخال اسم المستخدم وكلمة المرور" };
  }

  const ip = (await getRequestMeta()).ip ?? "unknown";

  // التحقق من أن الزائر إنسان (يُتخطى تلقائيًا إن لم تُضبط مفاتيح Turnstile)
  const human = await verifyTurnstile(readTurnstileToken(formData), ip);
  if (!human.ok) {
    return {
      error: "تعذّر التحقق من أنك إنسان — أعد تحميل الصفحة وحاول مجددًا",
    };
  }

  // حد المحاولات ضد التخمين الآلي
  const rateKey = `signin:${ip}`;
  const gate = isRateLimited(rateKey, SIGNIN_LIMIT, SIGNIN_WINDOW_MS);
  if (gate.limited) {
    const minutes = Math.ceil(gate.retryAfterSec / 60);
    return {
      error: `محاولات كثيرة متتالية — انتظر ${minutes} دقيقة ثم أعد المحاولة`,
    };
  }

  try {
    await signIn("credentials", {
      username,
      password,
      redirectTo: callbackUrl,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      recordHit(rateKey, SIGNIN_WINDOW_MS);
      return { error: "اسم المستخدم أو كلمة المرور غير صحيحة" };
    }
    // إعادة التوجيه بعد النجاح تمر من هنا — نمسح عداد المحاولات ثم نعيد رميها
    if (isRedirectError(error)) clearHits(rateKey);
    throw error;
  }
  return {};
}

export async function googleSignInAction(callbackUrl = "/") {
  await signIn("google", { redirectTo: safeInternalPath(callbackUrl) });
}

