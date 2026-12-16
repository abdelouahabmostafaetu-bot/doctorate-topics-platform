// بوابة الموقع: مفتاح سري واحد عند الأدمن فقط، يُقرأ من متغير البيئة
// SITE_SECRET_KEY (خادمي فقط، لا يوضع في الكود أبدًا).
// الكوكي يحمل HMAC مشتقًا من المفتاح، لا المفتاح نفسه.

export const GATE_COOKIE = "dm_gate";
export const GATE_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 يومًا

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function gateToken(secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode("docmathdz-gate-v1"));
  return toHex(sig);
}

export function timingSafeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const ba = enc.encode(a);
  const bb = enc.encode(b);
  let diff = ba.length ^ bb.length;
  const len = Math.max(ba.length, bb.length);
  for (let i = 0; i < len; i++) {
    diff |= (ba[i] ?? 0) ^ (bb[i] ?? 0);
  }
  return diff === 0;
}

export async function isGateCookieValid(
  cookieValue: string | undefined,
): Promise<boolean> {
  const secret = process.env.SITE_SECRET_KEY;
  if (!secret || !cookieValue) return false;
  const expected = await gateToken(secret);
  return timingSafeEqual(cookieValue, expected);
}
