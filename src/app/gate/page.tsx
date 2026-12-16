"use client";

import { useState } from "react";

export default function GatePage() {
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/gate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key }),
      });
      if (res.ok) {
        const next =
          new URLSearchParams(window.location.search).get("next") || "/";
        window.location.href = next.startsWith("/") ? next : "/";
        return;
      }
      const data = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;
      setError(data?.error || "المفتاح غير صحيح");
    } catch {
      setError("حدث خطأ، حاول مجددًا");
    } finally {
      setBusy(false);
    }
  }

  const mailto =
    "mailto:support@docmathdz.dev?subject=" +
    encodeURIComponent("طلب secret key لدخول DocMath DZ") +
    "&body=" +
    encodeURIComponent(
      "السلام عليكم،\nأطلب secret key خاصًا بي لدخول موقع DocMath DZ.\nالاسم:\nالجامعة والتخصص:\nسبب الطلب:\n",
    );

  return (
    <main
      dir="rtl"
      lang="ar"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        overflowY: "auto",
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0b1f3a",
        color: "#f5efe0",
        fontFamily: "system-ui, sans-serif",
        padding: 24,
      }}
    >
      <div style={{ width: "100%", maxWidth: 380, textAlign: "center" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/icon.png"
          alt="DocMath DZ"
          width={72}
          height={72}
          style={{ margin: "0 auto 16px", borderRadius: 16 }}
        />
        <h1 style={{ fontSize: 26, margin: "0 0 8px" }}>DocMath DZ</h1>
        <p style={{ opacity: 0.85, margin: "0 0 24px" }}>
          هذا الموقع مغلق حاليًا. أدخل secret key للدخول.
        </p>
        <form onSubmit={submit}>
          <input
            type="password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="أدخل secret key"
            autoComplete="off"
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: "12px 14px",
              borderRadius: 10,
              border: "1px solid #c9a227",
              background: "#10294d",
              color: "#f5efe0",
              fontSize: 16,
              textAlign: "center",
              marginBottom: 12,
            }}
          />
          {error ? (
            <p style={{ color: "#ff9d9d", margin: "0 0 12px" }}>{error}</p>
          ) : null}
          <button
            type="submit"
            disabled={busy || !key}
            style={{
              width: "100%",
              padding: "12px 14px",
              borderRadius: 10,
              border: "none",
              background: "#c9a227",
              color: "#0b1f3a",
              fontSize: 16,
              fontWeight: 700,
              cursor: "pointer",
              marginBottom: 12,
            }}
          >
            {busy ? "جارٍ التحقق…" : "دخول"}
          </button>
        </form>
        <a
          href={mailto}
          style={{
            display: "block",
            width: "100%",
            boxSizing: "border-box",
            padding: "12px 14px",
            borderRadius: 10,
            border: "1px solid #c9a227",
            color: "#f5efe0",
            textDecoration: "none",
            fontSize: 16,
          }}
        >
          اطلب secret key خاص بك الآن
        </a>
      </div>
    </main>
  );
}
