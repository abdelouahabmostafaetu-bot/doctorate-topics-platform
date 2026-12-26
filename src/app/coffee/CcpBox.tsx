"use client";

import { useEffect, useState } from "react";

// الرقم المؤكد من صاحب الموقع — يُنسخ دون مسافات.
const CCP = "00799999002781033371";
const DISPLAY_CCP = "0079 9999 0027 8103 3371";

export function CcpBox() {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");

  useEffect(() => {
    if (status === "idle") return;
    const timer = window.setTimeout(() => setStatus("idle"), 3000);
    return () => window.clearTimeout(timer);
  }, [status]);

  function markCcpCopied() {
    try {
      localStorage.setItem("dm-support-ccp-copied", "1");
    } catch {
      // ignore storage errors
    }
  }

  async function copyValue() {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(CCP);
      setStatus("copied");
      markCcpCopied();
      // تسجيل نسخ CCP بالاسم في لوحة الإدارة.
      void fetch("/api/coffee-stat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "copy" }),
        keepalive: true,
      }).catch(() => {});
    } catch {
      // يظل الرقم ظاهرًا للنسخ اليدوي إذا منع المتصفح الوصول للحافظة.
      setStatus("error");
    }
  }

  return (
    <section className="coffee-support" aria-labelledby="coffee-support-title">
      <h2 id="coffee-support-title">دعم الموقع</h2>
      <p>لمن يرغب في دعم استمرار الموقع، يمكنه المساهمة عبر الحساب البريدي الجاري.</p>
      <p>
        <small>
          الموقع مجاني، لكن النطاق والاستضافة والخادم وخدمات التخزين الكبيرة تستهلك موارد تأخذ
          مبالغ مالية. كل التبرعات تخدم الموقع.
        </small>
      </p>

      <div className="coffee-support__item">
        <span className="coffee-support__label">حساب CCP / BaridiMob</span>
        <bdi className="coffee-support__number" dir="ltr" onCopy={markCcpCopied}>
          {DISPLAY_CCP}
        </bdi>
        <button
          type="button"
          className="coffee-support__copy"
          onClick={copyValue}
        >
          {status === "copied" ? "تم نسخ الرقم ✓" : "نسخ رقم الحساب"}
        </button>
        <span className="coffee-support__status" role="status" aria-live="polite">
          {status === "error"
            ? "تعذر النسخ، يمكنك نسخ الرقم يدويًا."
            : status === "copied"
              ? "تم نسخ رقم الحساب."
              : ""}
        </span>
      </div>

    </section>
  );
}
