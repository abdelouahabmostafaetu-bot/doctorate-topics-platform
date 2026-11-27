"use client";

import { useEffect } from "react";

// تنظيف تلقائي لعامل الخدمة القديم (Service Worker) والكاش المرتبط به لدى الزوار العائدين
export function SwCleanup() {
  useEffect(() => {
    if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => {
          regs.forEach((r) => {
            void r.unregister();
          });
        })
        .catch(() => undefined);
    }
    if (typeof window !== "undefined" && "caches" in window) {
      window.caches
        .keys()
        .then((keys) => {
          keys.forEach((key) => {
            if (key.startsWith("docmath-")) {
              void window.caches.delete(key);
            }
          });
        })
        .catch(() => undefined);
    }
  }, []);

  return null;
}
