import crypto from "node:crypto";

// Appwrite Auth كخدمة تحقق ودخول اجتماعي خلف NextAuth — كل شيء معطّل
// افتراضيًا ولا يعمل إلا بضبط متغيرات البيئة، فيبقى الموقع كما هو اليوم.

export const APPWRITE_ENDPOINT = (
  process.env.APPWRITE_ENDPOINT || "https://fra.cloud.appwrite.io/v1"
).replace(/\/$/, "");
export const APPWRITE_PROJECT_ID =
  process.env.APPWRITE_PROJECT_ID || "6b095362000dbf6f722e";

export function appwriteAuthEnabled(): boolean {
  return (
    process.env.APPWRITE_AUTH_ENABLED === "true" &&
    Boolean(process.env.APPWRITE_API_KEY)
  );
}


// التحقق بالهاتف نائم افتراضيًا: لا مزود SMS مربوطًا بـ Appwrite بعد،
// فلا تصل الرموز. يُفعَّل لاحقًا بـ APPWRITE_PHONE_ENABLED=true
// مع NEXT_PUBLIC_APPWRITE_PHONE_ENABLED=true بعد ربط مزود SMS.
export function phoneVerificationEnabled(): boolean {
  return process.env.APPWRITE_PHONE_ENABLED === "true";
}

export type SocialProvider = "facebook" | "github" | "linkedin";
export const SOCIAL_PROVIDERS: SocialProvider[] = [
  "facebook",
  "github",
  "linkedin",
];
export function socialProviderEnabled(p: SocialProvider): boolean {
  return (
    process.env.NEXT_PUBLIC_APPWRITE_AUTH_ENABLED === "true" &&
    process.env[`NEXT_PUBLIC_APPWRITE_${p.toUpperCase()}_ENABLED`] === "true"
  );
}

// رقم جزائري فقط: +213 ثم 9 أرقام تبدأ بـ 5/6/7، أو الصيغة المحلية 0xxxxxxxxx
export function normalizeAlgerianPhone(raw: string): string | null {
  const cleaned = raw.replace(/[\s()-]/g, "");
  const intl = cleaned.startsWith("00213")
    ? `+213${cleaned.slice(5)}`
    : cleaned.startsWith("0")
      ? `+213${cleaned.slice(1)}`
      : cleaned;
  return /^\+213[567]\d{8}$/.test(intl) ? intl : null;
}

export function isValidEmail(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw.trim());
}

/** إيميلات التحقق: Gmail فقط، لمنع الإيميلات الوهمية والمؤقتة */
export function isGmailEmail(raw: string): boolean {
  const email = raw.trim().toLowerCase();
  if (!isValidEmail(email)) return false;
  const at = email.lastIndexOf("@");
  return email.slice(at + 1) === "gmail.com" && at > 0;
}

async function appwriteFetch(
  path: string,
  init: { method?: string; body?: unknown; session?: string; admin?: boolean },
): Promise<Record<string, unknown>> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "X-Appwrite-Project": APPWRITE_PROJECT_ID,
  };
  if (init.admin && process.env.APPWRITE_API_KEY) {
    headers["X-Appwrite-Key"] = process.env.APPWRITE_API_KEY;
  }
  if (init.session) headers["X-Appwrite-Session"] = init.session;
  const res = await fetch(`${APPWRITE_ENDPOINT}${path}`, {
    method: init.method || "POST",
    headers,
    body: init.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    throw new Error(
      typeof data.message === "string" ? data.message : `Appwrite ${res.status}`,
    );
  }
  return data;
}

export function newAppwriteUserId(): string {
  return crypto.randomBytes(10).toString("hex");
}

// إنشاء مستخدم ظل في Appwrite لغرض التحقق فقط
export async function createShadowUser(input: {
  userId: string;
  email?: string;
  phone?: string;
  name: string;
  password: string;
}): Promise<void> {
  await appwriteFetch("/users", {
    admin: true,
    body: {
      userId: input.userId,
      email: input.email,
      phone: input.phone,
      password: input.password,
      name: input.name,
    },
  });
}

export async function updateShadowEmail(
  userId: string,
  email: string,
): Promise<void> {
  await appwriteFetch(`/users/${userId}/email`, {
    method: "PATCH",
    admin: true,
    body: { email },
  });
}

// إرسال رمز تحقق إلى الإيميل (Email OTP)
export async function sendEmailCode(userId: string, email: string) {
  return appwriteFetch("/account/tokens/email", { body: { userId, email } });
}

// إرسال رمز تحقق SMS إلى رقم جزائري
export async function sendPhoneCode(userId: string, phone: string) {
  return appwriteFetch("/account/tokens/phone", { body: { userId, phone } });
}

// التحقق من الرمز: إنشاء جلسة Appwrite بالرمز — نجاحها يعني صحة الرمز
export async function verifyCode(userId: string, secret: string) {
  return appwriteFetch("/account/sessions/token", { body: { userId, secret } });
}

// الأصل العام للموقع: خلف وكيل Appwrite يصل request.url بمضيف داخلي
// (r-…:3000) فيرفض Appwrite رابط النجاح. نأخذ المضيف العام من ترويسات
// الوكيل مع قائمة سماح صارمة حتى لا يُحقن مضيف غريب.
const PUBLIC_HOSTS = new Set(["docmathdz.dev", "www.docmathdz.dev"]);
export function publicOrigin(request: Request): string {
  const forwarded = (request.headers.get("x-forwarded-host") || "")
    .split(",")[0]
    .trim()
    .toLowerCase();
  const host = (request.headers.get("host") || "").trim().toLowerCase();
  for (const candidate of [forwarded, host]) {
    const hostname = candidate.split(":")[0];
    if (PUBLIC_HOSTS.has(hostname)) return `https://${hostname}`;
    if (hostname === "localhost" || hostname === "127.0.0.1") {
      return `http://${candidate}`;
    }
  }
  const envUrl = process.env.AUTH_URL || process.env.NEXTAUTH_URL || "";
  try {
    const parsed = new URL(/^https?:\/\//i.test(envUrl) ? envUrl : `https://${envUrl}`);
    if (PUBLIC_HOSTS.has(parsed.hostname)) return parsed.origin;
  } catch {
    // نتابع للاحتياطي
  }
  return "https://docmathdz.dev";
}

export function oauth2StartUrl(
  provider: SocialProvider,
  successUrl: string,
  failureUrl: string,
): string {
  // Appwrite يرفض رابط النجاح (400 Invalid success param) إن غاب project:
  // بدونه لا يعرف المشروع فلا يجد منصة الويب المسجلة للنطاق.
  const params = new URLSearchParams({
    project: APPWRITE_PROJECT_ID,
    success: successUrl,
    failure: failureUrl,
  });
  return `${APPWRITE_ENDPOINT}/account/sessions/oauth2/${provider}?${params}`;
}

// بعد عودة OAuth: تبادل userId+secret بجلسة ثم قراءة الحساب من الخادم
export async function fetchOAuthAccount(userId: string, secret: string) {
  const session = await verifyCode(userId, secret);
  const sessionSecret = String(session.secret || "");
  if (!sessionSecret) throw new Error("جلسة Appwrite غير صالحة");
  const account = await appwriteFetch("/account", {
    method: "GET",
    session: sessionSecret,
  });
  return account;
}

// رموز موقعة قصيرة العمر (جسر الدخول + حالة التحقق المعلقة)
function secretKey(): string {
  return process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "";
}
export function signToken(payload: Record<string, unknown>, ttlSec: number): string {
  const body = Buffer.from(
    JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + ttlSec }),
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", secretKey())
    .update(body)
    .digest("base64url");
  return `${body}.${sig}`;
}
export function verifyToken<T extends Record<string, unknown>>(
  token: string,
): T | null {
  const [body, sig] = token.split(".");
  if (!body || !sig || !secretKey()) return null;
  const expected = crypto
    .createHmac("sha256", secretKey())
    .update(body)
    .digest("base64url");
  if (
    sig.length !== expected.length ||
    !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
  ) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as T & {
      exp: number;
    };
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}
export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}
