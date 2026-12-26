"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

// إشعار لطيف لدعم الموقع: يظهر لمدة طويلة (60 ثانية) خارج صفحات قراءة المواضيع،
// ويُحفظ إغلاقه لمدة 24 ساعة حتى لا يكون مزعجًا للمستخدم.
const STORAGE_KEY = "dm-support-notice-seen-at";
const SHOW_DELAY_MS = 2_500;
const VISIBLE_DURATION_MS = 60_000;
const COOLDOWN_MS = 24 * 60 * 60 * 1000;

const HIDDEN_PREFIXES = [
  "/topics",
  "/informatique/topics",
  "/international-theses/read",
  "/library/book",
  "/coffee",
  "/signin",
  "/signup",
  "/verify",
  "/admin",
  "/notes",
  "/review",
];

function isExcludedPath(pathname: string | null): boolean {
  if (!pathname) return true;
  return HIDDEN_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function markSeen() {
  try {
    localStorage.setItem(STORAGE_KEY, String(Date.now()));
  } catch {
    // ignore storage errors
  }
}

export function SupportNotice() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  const excluded = isExcludedPath(pathname);

  useEffect(() => {
    if (excluded) {
      setVisible(false);
      return;
    }

    let suppressed = false;
    try {
      const lastSeen = Number(localStorage.getItem(STORAGE_KEY) ?? "0");
      if (lastSeen && Date.now() - lastSeen < COOLDOWN_MS) {
        suppressed = true;
      }
    } catch {
      // ignore storage errors
    }

    if (suppressed) return;

    let hideTimer: ReturnType<typeof setTimeout> | undefined;
    const showTimer = setTimeout(() => {
      setVisible(true);
      hideTimer = setTimeout(() => {
        setVisible(false);
        markSeen();
      }, VISIBLE_DURATION_MS);
    }, SHOW_DELAY_MS);

    return () => {
      clearTimeout(showTimer);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, [excluded]);

  if (excluded || !visible) return null;

  function dismiss() {
    setVisible(false);
    markSeen();
  }

  return (
    <aside
      dir="rtl"
      role="status"
      aria-label="دعم الموقع"
      className="fixed bottom-4 left-4 right-4 z-40 sm:left-5 sm:right-auto sm:w-[340px]"
    >
      <div className="relative overflow-hidden rounded-2xl border border-amber-400/30 bg-card/95 shadow-lg shadow-black/30 backdrop-blur-md transition-all duration-300 hover:border-amber-400/50">
        {/* شريط لوني علوي رقيق متناسق مع ألوان القهوة في الموقع */}
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-gradient-to-l from-amber-500/80 via-amber-400/50 to-transparent"
        />

        <div className="flex items-start gap-3 p-3.5">
          <Link
            href="/coffee"
            onClick={dismiss}
            className="group flex min-w-0 flex-1 items-start gap-2.5 text-right"
          >
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-amber-400/30 bg-amber-500/10 text-sm transition-transform duration-200 group-hover:scale-105"
            >
              ☕
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 text-xs font-bold text-foreground transition-colors group-hover:text-amber-400">
                ادعم موقعنا
                <span
                  aria-hidden="true"
                  className="text-[11px] font-medium text-amber-400 transition-transform group-hover:-translate-x-0.5"
                >
                  ←
                </span>
              </span>
              <span className="mt-0.5 block text-[11px] leading-5 text-muted-foreground">
                دعمك للموقع يجعله مستمر أكثر
              </span>
            </span>
          </Link>

          <button
            type="button"
            onClick={dismiss}
            aria-label="إغلاق الإشعار"
            title="إغلاق"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs text-muted-foreground transition hover:bg-secondary hover:text-foreground"
          >
            ✕
          </button>
        </div>
      </div>
    </aside>
  );
}
