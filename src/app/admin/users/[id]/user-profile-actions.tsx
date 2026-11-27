"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type UserRole = "USER" | "ADMIN" | "SUPER_ADMIN";

export function UserProfileActions({
  userId,
  userName,
  role,
  blocked,
  ipToCopy,
  viewerRole,
  isSelf,
}: {
  userId: string;
  userName: string;
  role: UserRole;
  blocked: boolean;
  ipToCopy: string | null;
  viewerRole: UserRole;
  isSelf: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [copiedKey, setCopiedKey] = useState<"id" | "ip" | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const canChangeRole =
    viewerRole === "SUPER_ADMIN" && role !== "SUPER_ADMIN" && !isSelf;
  const canBlock =
    role !== "SUPER_ADMIN" &&
    !isSelf &&
    (viewerRole === "SUPER_ADMIN" || role === "USER");

  async function copyText(value: string, key: "id" | "ip") {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore
    }
  }

  async function handleRoleChange(nextRole: "USER" | "ADMIN") {
    const label = nextRole === "ADMIN" ? "مدير (ADMIN)" : "مستخدم عادي (USER)";
    if (!window.confirm(`تغيير دور "${userName}" إلى ${label}؟`)) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role: nextRole }),
      });
      if (!res.ok) {
        setErrorMsg("تعذر تغيير دور المستخدم.");
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleBlock() {
    const nextBlocked = !blocked;
    if (
      !window.confirm(
        nextBlocked ? `حظر "${userName}"؟` : `فك الحظر عن "${userName}"؟`,
      )
    ) {
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, blocked: nextBlocked }),
      });
      if (!res.ok) {
        setErrorMsg("تعذر تحديث حالة الحظر.");
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border bg-card p-4 shadow-sm">
      <h3 className="text-xs font-bold text-muted-foreground">
        ⚡ إجراءات إدارية سريعة · Quick Actions
      </h3>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void copyText(userId, "id")}
          className="rounded-lg border px-3 py-1.5 text-xs font-medium transition hover:border-primary/50 hover:text-primary"
        >
          {copiedKey === "id" ? "✅ تم نسخ المعرّف" : "📋 نسخ المعرّف (ID)"}
        </button>

        {ipToCopy && (
          <button
            type="button"
            onClick={() => void copyText(ipToCopy, "ip")}
            className="rounded-lg border px-3 py-1.5 text-xs font-medium transition hover:border-primary/50 hover:text-primary"
          >
            {copiedKey === "ip" ? "✅ تم نسخ الـ IP" : `🌐 نسخ الـ IP (${ipToCopy})`}
          </button>
        )}

        {canChangeRole && (
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              void handleRoleChange(role === "ADMIN" ? "USER" : "ADMIN")
            }
            className="rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary transition hover:bg-primary/20 disabled:opacity-50"
          >
            {role === "ADMIN"
              ? "⬇️ إعادة إلى مستخدم عادي"
              : "🛡️ ترقية إلى مدير (ADMIN)"}
          </button>
        )}

        {canBlock && (
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleToggleBlock()}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition disabled:opacity-50 ${
              blocked
                ? "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20"
                : "bg-red-500/10 text-red-600 hover:bg-red-500/20"
            }`}
          >
            {blocked ? "✅ فك الحظر عن الحساب" : "⛔ حظر الحساب"}
          </button>
        )}
      </div>
      {errorMsg && <p className="mt-2 text-xs text-red-500">{errorMsg}</p>}
    </section>
  );
}
