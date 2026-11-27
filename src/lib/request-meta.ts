import { headers } from "next/headers";

export type RequestMeta = {
  ip: string | null;
  userAgent: string | null;
  country: string | null;
  city: string | null;
};

function cleanValue(value: string | null | undefined, maxLen = 256): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.toLowerCase() === "unknown") return null;
  return trimmed.slice(0, maxLen);
}

function decodeHeaderCity(raw: string | null | undefined): string | null {
  const cleaned = cleanValue(raw, 120);
  if (!cleaned) return null;
  try {
    return decodeURIComponent(cleaned).slice(0, 120);
  } catch {
    return cleaned;
  }
}

/**
 * يستخرج عنوان IP (`cf-connecting-ip` -> `x-forwarded-for` -> `x-real-ip`)،
 * سلسلة المتصفح (`user-agent`)، والدولة والمدينة من ترويسات الطلب.
 */
export function extractRequestMetaFromHeaders(
  hdrs: Pick<Headers, "get"> | null | undefined,
): RequestMeta {
  if (!hdrs) {
    return { ip: null, userAgent: null, country: null, city: null };
  }

  const cfIp = cleanValue(hdrs.get("cf-connecting-ip"), 64);
  const forwardedIp = cleanValue(
    hdrs.get("x-forwarded-for")?.split(",")[0],
    64,
  );
  const realIp = cleanValue(hdrs.get("x-real-ip"), 64);
  const ip = cfIp || forwardedIp || realIp || null;

  const userAgent = cleanValue(hdrs.get("user-agent"), 500);

  const rawCountry =
    cleanValue(hdrs.get("cf-ipcountry"), 8) ||
    cleanValue(hdrs.get("x-country-code"), 8) ||
    cleanValue(hdrs.get("x-geo-country"), 8) ||
    cleanValue(hdrs.get("x-appengine-country"), 8);
  const country =
    rawCountry && rawCountry !== "XX" && rawCountry !== "T1"
      ? rawCountry.toUpperCase()
      : null;

  const city =
    decodeHeaderCity(hdrs.get("cf-ipcity")) ||
    decodeHeaderCity(hdrs.get("x-city")) ||
    decodeHeaderCity(hdrs.get("x-geo-city")) ||
    decodeHeaderCity(hdrs.get("x-appengine-city"));

  return { ip, userAgent, country, city };
}

/** يستخرج بيانات الشبكة والجهاز من السياق الحالي في Server Actions / Route Handlers */
export async function getRequestMeta(): Promise<RequestMeta> {
  try {
    const hdrs = await headers();
    return extractRequestMetaFromHeaders(hdrs);
  } catch {
    return { ip: null, userAgent: null, country: null, city: null };
  }
}

export type ParsedDevice = {
  browser: string;
  os: string;
  device: "هاتف" | "جهاز لوحي" | "حاسوب" | "غير معروف";
};

/** تحليل خفيف وسريع لسلسلة User-Agent لعرض المتصفح ونظام التشغيل ونوع الجهاز */
export function parseUserAgent(ua: string | null | undefined): ParsedDevice {
  if (!ua) {
    return { browser: "غير معروف", os: "غير معروف", device: "غير معروف" };
  }

  let browser = "متصفح آخر";
  if (/Edg\//i.test(ua)) browser = "Microsoft Edge";
  else if (/OPR\/|Opera/i.test(ua)) browser = "Opera";
  else if (/SamsungBrowser\//i.test(ua)) browser = "Samsung Internet";
  else if (/Firefox\/|FxiOS\//i.test(ua)) browser = "Firefox";
  else if (/CriOS\/|Chrome\//i.test(ua) && !/Chromium\//i.test(ua)) browser = "Google Chrome";
  else if (/Chromium\//i.test(ua)) browser = "Chromium";
  else if (/Safari\//i.test(ua) && /Version\//i.test(ua)) browser = "Safari";

  let os = "نظام آخر";
  if (/Windows NT 10\.0/i.test(ua)) os = "Windows 10/11";
  else if (/Windows NT/i.test(ua)) os = "Windows";
  else if (/Android\s+([\d.]+)/i.test(ua)) {
    const ver = ua.match(/Android\s+([\d.]+)/i)?.[1];
    os = ver ? `Android ${ver}` : "Android";
  } else if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS / iPadOS";
  else if (/Mac OS X/i.test(ua)) os = "macOS";
  else if (/CrOS/i.test(ua)) os = "ChromeOS";
  else if (/Linux/i.test(ua)) os = "Linux";

  let device: ParsedDevice["device"] = "حاسوب";
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) {
    device = "جهاز لوحي";
  } else if (/Mobile|iPhone|iPod|Android|IEMobile|Opera Mini/i.test(ua)) {
    device = "هاتف";
  }

  return { browser, os, device };
}
