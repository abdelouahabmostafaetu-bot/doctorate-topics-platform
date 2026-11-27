// محدّد معدّل الطلبات بنظام النافذة المنزلقة في الذاكرة (Edge & Node compatible)
// خفيف جدًا ومناسب لبيئة 0.5 CPU / 512 MB RAM مع تنظيف تلقائي وحد أقصى للمفاتيح.

const MAX_KEYS = 4_000;
const SWEEP_INTERVAL_MS = 60_000;
const MAX_RETENTION_MS = 60 * 60_000; // أطول نافذة مستخدمة (ساعة للتسجيل)

type SlidingStore = {
  hits: Map<string, number[]>;
  lastSweep: number;
};

const globalRef = globalThis as unknown as {
  __slidingRateLimitStore?: SlidingStore;
};

const state: SlidingStore = (globalRef.__slidingRateLimitStore ??= {
  hits: new Map<string, number[]>(),
  lastSweep: 0,
});

function sweep(now: number) {
  if (
    now - state.lastSweep < SWEEP_INTERVAL_MS &&
    state.hits.size <= MAX_KEYS
  ) {
    return;
  }
  state.lastSweep = now;
  const cutoff = now - MAX_RETENTION_MS;

  for (const [key, timestamps] of state.hits) {
    const recent = timestamps.filter((t) => t > cutoff);
    if (recent.length === 0) {
      state.hits.delete(key);
    } else if (recent.length !== timestamps.length) {
      state.hits.set(key, recent);
    }
  }

  // حماية الذاكرة (512 MB RAM): حذف أقدم المفاتيح إذا امتلأ الجدول تحت هجوم
  if (state.hits.size > MAX_KEYS) {
    const overflow = state.hits.size - MAX_KEYS;
    let removed = 0;
    for (const key of state.hits.keys()) {
      state.hits.delete(key);
      removed += 1;
      if (removed >= overflow) break;
    }
  }
}

/** استخراج عنوان IP الحقيقي للعميل (`cf-connecting-ip` -> `x-forwarded-for` -> `x-real-ip`) */
export function extractClientIp(
  headers: Pick<Headers, "get"> | null | undefined,
): string {
  if (!headers) return "unknown";
  const cf = headers.get("cf-connecting-ip")?.trim();
  if (cf) return cf.slice(0, 64);
  const xff = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (xff) return xff.slice(0, 64);
  const real = headers.get("x-real-ip")?.trim();
  if (real) return real.slice(0, 64);
  return "unknown";
}

export type RateLimitDecision = {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
};

/**
 * فحص وتسجيل طلب واحد بنافذة منزلقة (`limit` طلبات خلال `windowMs` ملّي ثانية).
 */
export function slidingWindowLimit(
  key: string,
  limit: number,
  windowMs: number,
): RateLimitDecision {
  const now = Date.now();
  sweep(now);

  const windowStart = now - windowMs;
  const prev = state.hits.get(key);
  const active = prev ? prev.filter((t) => t > windowStart) : [];

  if (active.length >= limit) {
    state.hits.set(key, active);
    const oldest = active[0] ?? now;
    const retryAfterSec = Math.max(
      1,
      Math.ceil((oldest + windowMs - now) / 1000),
    );
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  active.push(now);
  state.hits.set(key, active);
  return {
    allowed: true,
    remaining: Math.max(0, limit - active.length),
    retryAfterSec: 0,
  };
}

/** فحص النافذة المنزلقة دون تسجيل ضربة جديدة (لنماذج الدخول والتسجيل) */
export function isRateLimited(
  key: string,
  limit: number,
  windowMs = 60 * 60_000,
): { limited: boolean; retryAfterSec: number } {
  const now = Date.now();
  sweep(now);
  const windowStart = now - windowMs;
  const prev = state.hits.get(key);
  if (!prev || prev.length === 0) {
    return { limited: false, retryAfterSec: 0 };
  }
  const active = prev.filter((t) => t > windowStart);
  if (active.length === 0) {
    state.hits.delete(key);
    return { limited: false, retryAfterSec: 0 };
  }
  state.hits.set(key, active);
  if (active.length < limit) {
    return { limited: false, retryAfterSec: 0 };
  }
  const oldest = active[0] ?? now;
  return {
    limited: true,
    retryAfterSec: Math.max(1, Math.ceil((oldest + windowMs - now) / 1000)),
  };
}

/** تسجيل ضربة في النافذة المنزلقة */
export function recordHit(key: string, windowMs: number): void {
  const now = Date.now();
  sweep(now);
  const windowStart = now - windowMs;
  const active = (state.hits.get(key) ?? []).filter((t) => t > windowStart);
  active.push(now);
  state.hits.set(key, active);
}

/** مسح عدّاد المفتاح بعد نجاح العملية */
export function clearHits(key: string): void {
  state.hits.delete(key);
}

/** التحقق من خطأ إعادة توجيه Next.js */
export function isRedirectError(error: unknown): boolean {
  const digest = (error as { digest?: unknown })?.digest;
  return typeof digest === "string" && digest.startsWith("NEXT_REDIRECT");
}
