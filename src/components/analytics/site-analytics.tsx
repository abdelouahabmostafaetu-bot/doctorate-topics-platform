"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { HEARTBEAT_INTERVAL_MS, IDLE_MS, SESSION_TIMEOUT_MS } from "@/lib/analytics/calculations";

const OPT_OUT = "dm_analytics_optout";
const SESSION = "dm_analytics_session";
const LAST_ACTIVE = "dm_analytics_last_active";
const EVENTS = ["pointerdown", "keydown", "scroll", "touchstart"] as const;

export function SiteAnalytics() {
  const path = usePathname();
  useEffect(() => {
    if (!path || path.startsWith("/admin") || path.startsWith("/private/")) return;
    let stopped = false;
    let inFlight = false;
    let continuous = false;
    let lastActivity = Date.now();
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
    const disabled = () => {
      try { return localStorage.getItem(OPT_OUT) === "1" || nav.globalPrivacyControl === true || nav.doNotTrack === "1"; }
      catch { return true; }
    };
    const session = () => {
      const previous = Number(sessionStorage.getItem(LAST_ACTIVE) || 0);
      let id = sessionStorage.getItem(SESSION);
      if (!id || Date.now() - previous > SESSION_TIMEOUT_MS) {
        id = crypto.randomUUID();
        sessionStorage.setItem(SESSION, id);
      }
      sessionStorage.setItem(LAST_ACTIVE, String(Date.now()));
      return id;
    };
    const ping = async () => {
      if (stopped || disabled() || document.visibilityState !== "visible" || inFlight) return;
      if (Date.now() - lastActivity > IDLE_MS) { continuous = false; return; }
      let id: string;
      try { id = session(); } catch { return; }
      inFlight = true;
      try {
        const res = await fetch("/api/site-analytics", {
          method: "POST", keepalive: true,
          headers: { "X-Analytics-Event": continuous ? "tick" : "start", "X-Analytics-Session": id },
        });
        continuous = res.ok;
      } catch { continuous = false; }
      finally { inFlight = false; }
    };
    const active = () => { lastActivity = Date.now(); };
    const visibility = () => {
      continuous = false;
      if (document.visibilityState === "visible") { active(); void ping(); }
    };
    const preference = () => { continuous = false; if (!disabled()) void ping(); };
    void ping();
    const timer = setInterval(() => void ping(), HEARTBEAT_INTERVAL_MS);
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("dm-analytics-preference", preference);
    for (const event of EVENTS) window.addEventListener(event, active, { passive: true });
    return () => {
      stopped = true; clearInterval(timer);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("dm-analytics-preference", preference);
      for (const event of EVENTS) window.removeEventListener(event, active);
    };
  }, [path]);
  return null;
}

export function AnalyticsPreference() {
  useEffect(() => {
    const button = document.getElementById("analytics-preference") as HTMLButtonElement | null;
    if (!button) return;
    const show = () => {
      try { button.textContent = localStorage.getItem(OPT_OUT) === "1" ? "السماح بالإحصاءات على هذا المتصفح" : "إيقاف إحصاءات الزيارات على هذا المتصفح"; }
      catch { button.textContent = "إعدادات المتصفح تمنع حفظ تفضيل الإحصاءات"; button.disabled = true; }
    };
    const change = () => {
      try {
        const off = localStorage.getItem(OPT_OUT) !== "1";
        localStorage.setItem(OPT_OUT, off ? "1" : "0");
        if (off) {
          sessionStorage.removeItem(SESSION); sessionStorage.removeItem(LAST_ACTIVE);
          void fetch("/api/site-analytics", { method: "POST", headers: { "X-Analytics-Event": "optout" } }).catch(() => {});
        }
        show(); window.dispatchEvent(new Event("dm-analytics-preference"));
      } catch { show(); }
    };
    show(); button.addEventListener("click", change);
    return () => button.removeEventListener("click", change);
  }, []);
  return <button id="analytics-preference" type="button" className="rounded-md border border-primary px-4 py-2 text-sm font-medium text-primary hover:bg-primary/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">إعدادات إحصاءات الزيارات</button>;
}
