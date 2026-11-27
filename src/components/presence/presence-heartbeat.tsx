"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// نبضة تواجد سريعة ومقتصدة: كل 75 ثانية فقط عندما يكون المستخدم مسجّلًا والتبويب مرئيًا
const PING_INTERVAL_MS = 75 * 1000; // 75 ثانية (ضمن نطاق 60–90 ثانية)
const MIN_PATH_CHANGE_GAP_MS = 15 * 1000;
const IDLE_TIMEOUT_MS = 15 * 60 * 1000;
const ACTIVITY_EVENTS = [
  "pointerdown",
  "keydown",
  "scroll",
  "touchstart",
] as const;

let disabledForSession = false;

function isSkippedAuthPath(pathname: string | null): boolean {
  if (!pathname) return false;
  return (
    pathname === "/signin" ||
    pathname.startsWith("/signin/") ||
    pathname === "/signup" ||
    pathname.startsWith("/signup/") ||
    pathname.startsWith("/private/")
  );
}

export function PresenceHeartbeat({
  authenticated = false,
}: {
  authenticated?: boolean;
}) {
  const pathname = usePathname();
  const lastPingAt = useRef(0);
  const lastPingPath = useRef<string | null>(null);
  const lastActivityAt = useRef(Date.now());

  useEffect(() => {
    if (!authenticated || disabledForSession || isSkippedAuthPath(pathname)) {
      return;
    }

    let stopped = false;
    let intervalId: ReturnType<typeof setInterval> | undefined;

    const markActive = () => {
      lastActivityAt.current = Date.now();
    };

    const stopForever = () => {
      disabledForSession = true;
      stopped = true;
      if (intervalId) clearInterval(intervalId);
    };

    const ping = async (force = false) => {
      if (stopped || disabledForSession) return;
      if (document.visibilityState !== "visible") return;

      const path = window.location.pathname;
      if (isSkippedAuthPath(path)) return;

      const now = Date.now();
      if (now - lastActivityAt.current > IDLE_TIMEOUT_MS) return;

      const samePath = lastPingPath.current === path;
      const withinWindow = now - lastPingAt.current < PING_INTERVAL_MS;
      if (!force && samePath && withinWindow) return;
      if (!samePath && now - lastPingAt.current < MIN_PATH_CHANGE_GAP_MS) return;

      lastPingAt.current = now;
      lastPingPath.current = path;

      try {
        const res = await fetch("/api/presence", {
          method: "POST",
          keepalive: true,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            path,
            title: document.title.split("\u2014")[0].trim().slice(0, 200),
          }),
        });
        if (res.headers.get("x-presence") === "anonymous") {
          stopForever();
        }
      } catch {
        // النبضة ليست عملية حرجة
      }
    };

    void ping();
    intervalId = setInterval(() => void ping(), PING_INTERVAL_MS);

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        markActive();
        void ping();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    for (const evt of ACTIVITY_EVENTS) {
      window.addEventListener(evt, markActive, { passive: true });
    }

    return () => {
      stopped = true;
      if (intervalId) clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      for (const evt of ACTIVITY_EVENTS) {
        window.removeEventListener(evt, markActive);
      }
    };
  }, [authenticated, pathname]);

  return null;
}
