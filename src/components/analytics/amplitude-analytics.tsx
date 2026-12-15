"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Amplitude Startup Scholarship project (public client key, safe in browser).
const AMPLITUDE_API_KEY = "2db2eee7925fa92b5264519f657c6d8f";
const OPT_OUT = "dm_analytics_optout";

type AmplitudeWindow = Window & {
  amplitude?: {
    init: (key: string, options?: Record<string, unknown>) => void;
    track: (event: string, properties?: Record<string, unknown>) => void;
  };
};

function sectionOf(path: string): string {
  if (path === "/") return "home";
  if (path.startsWith("/topics")) return "topics";
  if (path.startsWith("/lectures")) return "lectures";
  if (path.startsWith("/world")) return "world";
  if (path.startsWith("/dz-news")) return "dz-news";
  if (path.startsWith("/library")) return "library";
  if (path.startsWith("/search")) return "search";
  if (path.startsWith("/signin") || path.startsWith("/signup") || path.startsWith("/verify")) return "auth";
  if (path.startsWith("/universities")) return "universities";
  if (path.startsWith("/specialties")) return "specialties";
  return path.split("/")[1] || "other";
}

function classifyClick(href: string, text: string): string | null {
  const t = text.trim().toLowerCase();
  if (/\.pdf($|\?)/.test(href) || href.includes("/download")) return "Download Clicked";
  if (href.includes("/signup") || href.includes("/signin")) return "Auth Clicked";
  if (href.includes("/topics/")) return "Topic Clicked";
  if (href.includes("/lectures")) return "Lecture Clicked";
  if (t.includes("الحل") || t.includes("solution")) return "Solution Clicked";
  if (t.includes("بحث") || t.includes("search")) return "Search Clicked";
  return null;
}

export function AmplitudeAnalytics() {
  const path = usePathname();
  const ready = useRef(false);
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
    try {
      if (localStorage.getItem(OPT_OUT) === "1" || nav.globalPrivacyControl === true || nav.doNotTrack === "1") return;
    } catch {
      return;
    }
    const w = window as AmplitudeWindow;
    const init = () => {
      if (!w.amplitude || ready.current) return;
      w.amplitude.init(AMPLITUDE_API_KEY, {
        autocapture: false,
        defaultTracking: false,
      });
      ready.current = true;
      if (lastPath.current) {
        w.amplitude.track("Page Viewed", {
          path: lastPath.current,
          section: sectionOf(lastPath.current),
        });
      }
    };
    if (w.amplitude) {
      init();
    } else if (!document.querySelector('script[data-amplitude-sdk="1"]')) {
      const script = document.createElement("script");
      script.src = "https://cdn.amplitude.com/libs/analytics-browser-2.11.1-min.js.gz";
      script.async = true;
      script.dataset.amplitudeSdk = "1";
      script.onload = init;
      document.head.appendChild(script);
    } else {
      const timer = setInterval(() => {
        if (w.amplitude) {
          clearInterval(timer);
          init();
        }
      }, 300);
      setTimeout(() => clearInterval(timer), 10000);
    }

    const onClick = (event: MouseEvent) => {
      const w2 = window as AmplitudeWindow;
      if (!ready.current || !w2.amplitude) return;
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest?.("a") as HTMLAnchorElement | null;
      const button = target?.closest?.("button") as HTMLButtonElement | null;
      const href = anchor?.getAttribute("href") || "";
      const text = (anchor?.textContent || button?.textContent || "").slice(0, 80);
      const name = classifyClick(href, text);
      if (!name) return;
      w2.amplitude.track(name, {
        path: window.location.pathname,
        section: sectionOf(window.location.pathname),
        target: href.slice(0, 200),
      });
    };
    document.addEventListener("click", onClick, { capture: true, passive: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  useEffect(() => {
    if (!path || path.startsWith("/admin") || path.startsWith("/private/")) return;
    lastPath.current = path;
    const w = window as AmplitudeWindow;
    if (ready.current && w.amplitude) {
      w.amplitude.track("Page Viewed", { path, section: sectionOf(path) });
    }
  }, [path]);

  return null;
}
