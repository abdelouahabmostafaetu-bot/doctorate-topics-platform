"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

// جدول الظهور التدريجي لكل مستخدم بعد الحذف:
// المرة 1: بعد دقيقتين (أو عند دخول صفحة جديدة)
// المرة 2: بعد 5 دقائق
// المرة 3: بعد 10 دقائق
// المرة 4 فما فوق: كل 30 دقيقة
// وإذا قام المستخدم بنسخ رقم CCP لا يظهر له الإشعار إطلاقًا.
const STATE_KEY = "dm-support-notice-state";
export const CCP_COPIED_KEY = "dm-support-ccp-copied";

const SHOW_DELAY_MS = 2_500;
const VISIBLE_DURATION_MS = 60_000;
const BACKOFF_MS = [
  2 * 60 * 1000,
  5 * 60 * 1000,
  10 * 60 * 1000,
  30 * 60 * 1000,
];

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

type NoticeState = {
  dismissCount: number;
  nextShowAt: number;
  dismissedPath: string;
};

function isExcludedPath(pathname: string | null): boolean {
  if (!pathname) return true;
  return HIDDEN_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function hasCopiedCcpLocal(): boolean {
  try {
    return localStorage.getItem(CCP_COPIED_KEY) === "1";
  } catch {
    return false;
  }
}

function readState(): NoticeState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return { dismissCount: 0, nextShowAt: 0, dismissedPath: "" };
    const parsed = JSON.parse(raw) as Partial<NoticeState>;
    return {
      dismissCount: Math.max(0, Number(parsed.dismissCount) || 0),
      nextShowAt: Number(parsed.nextShowAt) || 0,
      dismissedPath:
        typeof parsed.dismissedPath === "string" ? parsed.dismissedPath : "",
    };
  } catch {
    return { dismissCount: 0, nextShowAt: 0, dismissedPath: "" };
  }
}

function writeState(state: NoticeState) {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

function getBackoffMs(dismissCount: number): number {
  const idx = Math.min(
    Math.max(0, dismissCount - 1),
    BACKOFF_MS.length - 1,
  );
  return BACKOFF_MS[idx];
}

export function SupportNotice({ suppressed = false }: { suppressed?: boolean }) {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [cycle, setCycle] = useState(0);

  const excluded = suppressed || isExcludedPath(pathname);

  const scheduleNext = useCallback(
    (incrementDismiss: boolean) => {
      const prev = readState();
      const nextCount = incrementDismiss
        ? prev.dismissCount + 1
        : Math.max(1, prev.dismissCount);
      const delay = getBackoffMs(nextCount);
      writeState({
        dismissCount: nextCount,
        nextShowAt: Date.now() + delay,
        dismissedPath: pathname ?? "",
      });
      setVisible(false);
      setCycle((c) => c + 1);
    },
    [pathname],
  );

  useEffect(() => {
    if (excluded || hasCopiedCcpLocal()) {
      setVisible(false);
      return;
    }

    const st = readState();
    const now = Date.now();

    // في الحذف الأول فقط: يظهر بعد دقيقتين أو فورًا عند دخول أي صفحة جديدة
    const enteredNewPageAfterFirstDismiss =
      st.dismissCount === 1 &&
      Boolean(st.dismissedPath) &&
      st.dismissedPath !== (pathname ?? "");

    const remainingMs = enteredNewPageAfterFirstDismiss
      ? 0
      : Math.max(0, st.nextShowAt - now);

    const delayBeforeShow = remainingMs > 0 ? remainingMs : SHOW_DELAY_MS;

    let hideTimer: ReturnType<typeof setTimeout> | undefined;
    const showTimer = setTimeout(() => {
      if (hasCopiedCcpLocal()) return;
      setVisible(true);
      hideTimer = setTimeout(() => {
        scheduleNext(false);
      }, VISIBLE_DURATION_MS);
    }, delayBeforeShow);

    return () => {
      clearTimeout(showTimer);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, [excluded, pathname, cycle, scheduleNext]);

  if (excluded || !visible) return null;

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
            onClick={() => setVisible(false)}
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
            onClick={() => scheduleNext(true)}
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
