"use client";

import { useEffect, useState } from "react";

// الرقم المؤكد من صاحب الموقع — يُنسخ دون مسافات.
const CCP = "00799999002781033371";
const DISPLAY_CCP = "0079 9999 0027 8103 3371";
const BYBIT_UID = "552933150";

type CopyTarget = "ccp" | "bybit";

export function CcpBox() {
  const [status, setStatus] = useState<{ target: CopyTarget | null; state: "idle" | "copied" | "error" }>({
    target: null,
    state: "idle",
  });

  useEffect(() => {
    if (status.state === "idle") return;
    const timer = window.setTimeout(() => setStatus({ target: null, state: "idle" }), 3000);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function copyValue(target: CopyTarget, value: string) {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(value);
      setStatus({ target, state: "copied" });
      // تسجيل نسخ CCP بالاسم في لوحة الإدارة؛ نسخ Bybit عدّاد إجمالي فقط.
      void fetch("/api/coffee-stat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: target === "ccp" ? "copy" : "copy_count" }),
        keepalive: true,
      }).catch(() => {});
    } catch {
      // يظل الرقم ظاهرًا للنسخ اليدوي إذا منع المتصفح الوصول للحافظة.
      setStatus({ target, state: "error" });
    }
  }

  return (
    <section className="coffee-support" aria-labelledby="coffee-support-title">
      <h2 id="coffee-support-title">دعم الموقع</h2>
      <p>لمن يرغب في دعم استمرار الموقع، يمكنه المساهمة عبر الحساب البريدي الجاري أو Bybit.</p>

      <div className="coffee-support__item">
        <span className="coffee-support__label">حساب CCP / BaridiMob</span>
        <bdi className="coffee-support__number" dir="ltr">{DISPLAY_CCP}</bdi>
        <button
          type="button"
          className="coffee-support__copy"
          onClick={() => copyValue("ccp", CCP)}
        >
          {status.target === "ccp" && status.state === "copied" ? "تم نسخ الرقم ✓" : "نسخ رقم الحساب"}
        </button>
        <span className="coffee-support__status" role="status" aria-live="polite">
          {status.target === "ccp" && status.state === "error"
            ? "تعذر النسخ، يمكنك نسخ الرقم يدويًا."
            : status.target === "ccp" && status.state === "copied"
              ? "تم نسخ رقم الحساب."
              : ""}
        </span>
      </div>

      <div className="coffee-support__item coffee-support__item--divider">
        <span className="coffee-support__label">Bybit Pay (UID) — للدعم الدولي</span>
        <bdi className="coffee-support__number" dir="ltr">{BYBIT_UID}</bdi>
        <button
          type="button"
          className="coffee-support__copy"
          onClick={() => copyValue("bybit", BYBIT_UID)}
        >
          {status.target === "bybit" && status.state === "copied" ? "تم نسخ UID ✓" : "نسخ Bybit UID"}
        </button>
        <span className="coffee-support__status" role="status" aria-live="polite">
          {status.target === "bybit" && status.state === "error"
            ? "تعذر النسخ، يمكنك نسخ الرقم يدويًا."
            : status.target === "bybit" && status.state === "copied"
              ? "تم نسخ رقم Bybit UID."
              : ""}
        </span>
      </div>
    </section>
  );
}
