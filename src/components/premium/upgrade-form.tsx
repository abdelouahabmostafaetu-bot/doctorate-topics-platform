"use client";

import { useRef, useState } from "react";

const CCP = "00799999002781033371";
const FREE_ACTIVATION_SUBJECT = "طلب تفعيل مجاني لحساب Premium — DocMath DZ";
const FREE_ACTIVATION_BODY = [
  "السلام عليكم،",
  "",
  "الاسم واللقب: ",
  "الجامعة: ",
  "لماذا تحتاج موقع DocMath DZ: ",
  "",
  "شكرًا لكم.",
].join("\n");
const GMAIL_COMPOSE_URL =
  "https://mail.google.com/mail/?view=cm&fs=1" +
  `&to=${encodeURIComponent("support@docmathdz.dev")}` +
  `&su=${encodeURIComponent(FREE_ACTIVATION_SUBJECT)}` +
  `&body=${encodeURIComponent(FREE_ACTIVATION_BODY)}`;

export function UpgradeForm({
  defaultEmail,
  defaultName,
}: {
  defaultEmail: string;
  defaultName: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [email, setEmail] = useState(defaultEmail);
  const [name, setName] = useState(defaultName);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  async function copy(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      setTimeout(() => setCopied(""), 1800);
    } catch {
      setCopied("");
    }
  }

  function pick(f: File | null) {
    setFile(f);
    setPreview(f && f.type.startsWith("image/") ? URL.createObjectURL(f) : null);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return setError("ارفع صورة وصل الدفع أولًا.");
    setBusy(true);
    setError("");
    try {
      const fd = new FormData();
      fd.set("receipt", file);
      fd.set("email", email);
      fd.set("name", name);
      const res = await fetch("/api/premium/request", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "تعذّر إرسال الوصل، حاول مجددًا.");
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذّر إرسال الوصل.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <h2 className="mt-8 flex items-center gap-2 text-lg font-extrabold">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-xs text-white">1</span>
        ادفع عبر بريدي موب BaridiMob
      </h2>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 py-2">
        <div>
          <div className="text-xs text-muted-foreground">رقم حساب CCP — حوّل 500 دج</div>
          <div dir="ltr" className="font-mono text-lg font-extrabold tracking-wide">{CCP}</div>
        </div>
        <button type="button" onClick={() => copy(CCP, "ccp")} className="rounded-full bg-red-600 px-5 py-2 text-sm font-bold text-white transition hover:bg-red-500">
          {copied === "ccp" ? "تم النسخ ✓" : "نسخ الرقم"}
        </button>
      </div>
      <p className="mt-3 text-sm leading-7 text-muted-foreground">
        افتح تطبيق <b className="text-foreground">بريدي موب</b>، اختر التحويل إلى حساب CCP، الصق الرقم أعلاه وحوّل <b className="text-foreground">500 دج</b>. احتفظ بصورة وصل التحويل، ثم أرسلها هنا.
      </p>

      <h2 className="mt-8 flex items-center gap-2 text-lg font-extrabold">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-xs text-white">2</span>
        أرسل وصل الدفع
      </h2>
      <form onSubmit={submit} className="mt-3">
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0] ?? null); }}
          className="cursor-pointer rounded-3xl border border-dashed border-border/70 p-6 text-center transition hover:border-red-500"
        >
          <div className="text-3xl">🧾</div>
          <p className="mt-1 text-sm text-muted-foreground">
            <b className="text-foreground">اضغط هنا لرفع صورة الوصل</b>
            <br />أو اسحبها وأفلتها هنا (صورة أو PDF، حتى 3MB)
          </p>
          {file && <p className="mt-2 break-all text-sm font-bold text-amber-500">📎 {file.name}</p>}
          {preview && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="معاينة الوصل" className="mx-auto mt-3 max-h-56 max-w-full rounded-2xl object-contain" />
          )}
        </div>
        <input ref={inputRef} type="file" accept="image/*,.pdf" hidden onChange={(e) => pick(e.target.files?.[0] ?? null)} />
        <label className="mt-4 block text-sm font-bold">
          بريد حسابك الإلكتروني
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required dir="ltr" className="mt-1 w-full border-b border-border bg-transparent px-1 py-2 text-left outline-none focus:border-red-500" placeholder="you@example.com" />
        </label>
        <label className="mt-4 block text-sm font-bold">
          الاسم الكامل (كما في الحساب)
          <input value={name} onChange={(e) => setName(e.target.value)} type="text" className="mt-1 w-full border-b border-border bg-transparent px-1 py-2 outline-none focus:border-red-500" placeholder="مثال: محمد بن أحمد" />
        </label>
        {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
        <button disabled={busy || done} className="mt-5 w-full rounded-full bg-gradient-to-l from-amber-200 via-yellow-400 to-amber-500 py-3.5 text-base font-black text-amber-950 shadow-[0_6px_24px_rgba(245,197,66,.3)] transition hover:-translate-y-0.5 disabled:opacity-60">
          {done ? "تم إرسال الوصل ✓" : busy ? "جارٍ الإرسال…" : "إرسال الوصل وتفعيل حسابي 👑"}
        </button>
        {done && (
          <div className="mt-4 text-center text-sm leading-7">
            ✅ <b className="text-green-500">تم استلام وصلك.</b>
            <br />حسابك سيُفعَّل بعد أقل من ساعة واحدة فقط، وسنرسل لك رسالة في بريدك الإلكتروني عند التفعيل.
          </div>
        )}
      </form>

      <section className="mt-10 text-center">
        <div className="mx-auto mb-6 h-px max-w-md bg-gradient-to-l from-transparent via-red-500/40 to-transparent" />
        <p className="leading-8">
          <b>إذا لا يمكنك الدفع</b> تواصل معنا وسنفعّل لك الحساب مجانًا.
        </p>
        <p className="mt-1 text-sm leading-7 text-muted-foreground">
          اضغط زر الإرسال، سيفتح حسابك Gmail برسالة جاهزة إلى{" "}
          <span dir="ltr" className="font-bold text-red-500">support@docmathdz.dev</span>
          {" "}— املأ الاسم واللقب والجامعة ولماذا تحتاج موقع DocMath DZ، ثم أرسلها.
        </p>
        <a
          href={GMAIL_COMPOSE_URL}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-red-600 px-7 py-3 text-base font-black text-white transition hover:-translate-y-0.5 hover:bg-red-500"
        >
          إرسال طلب التفعيل المجاني عبر Gmail ✉️
        </a>
      </section>
    </div>
  );
}
