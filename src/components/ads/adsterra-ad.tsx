"use client";

import { useEffect, useRef } from "react";

/**
 * وحدتا Adsterra المعتمدتان فقط: Native Banner وBanner 300x250.
 * تُحقن السكربتات مرة واحدة عند اقتراب الوحدة من الشاشة، وتُنظَّف عند
 * مغادرة الصفحة حتى لا تتكرر أو تتعارض عند التنقل داخل Next.js.
 */

const NATIVE_CONTAINER_ID = "container-e328545ec1b280002c1808b9cc534e9b";
const NATIVE_SCRIPT_SRC =
  "https://bauval.org/21/e328545ec1b280002c1808b9cc534e9b";
const BANNER_SCRIPT_SRC =
  "https://bauval.org/22/7d7ebc1e5c3e8ec8eda424bd7dc8fce6";

type AdOptions = {
  key: string;
  format: string;
  height: number;
  width: number;
  params: Record<string, unknown>;
};

declare global {
  interface Window {
    atOptions?: AdOptions;
  }
}

function useLazyAdScript(
  hostRef: React.RefObject<HTMLDivElement | null>,
  inject: (host: HTMLDivElement) => void,
) {
  const injectedRef = useRef(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let observer: IntersectionObserver | null = null;

    const load = () => {
      if (injectedRef.current) return;
      injectedRef.current = true;
      inject(host);
    };

    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            load();
            observer?.disconnect();
          }
        },
        { rootMargin: "400px 0px" },
      );
      observer.observe(host);
    } else {
      load();
    }

    return () => {
      observer?.disconnect();
      // تنظيف ما حقنه السكربت حتى تبدأ الزيارة التالية للصفحة من الصفر
      host.replaceChildren();
      injectedRef.current = false;
    };
    // inject ثابتة لكل وحدة ولا تتغير بين التصييرات
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hostRef]);
}

function AdLabel() {
  return (
    <p className="mb-1 text-center text-[10px] leading-none text-muted-foreground/70">
      إعلان
    </p>
  );
}

export function AdsterraNativeAd({ className = "" }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useLazyAdScript(hostRef, (host) => {
    const container = document.createElement("div");
    container.id = NATIVE_CONTAINER_ID;
    host.appendChild(container);

    const script = document.createElement("script");
    script.async = true;
    script.setAttribute("fetchpriority", "high");
    script.dataset.cfasync = "false";
    script.src = NATIVE_SCRIPT_SRC;
    host.appendChild(script);
  });

  return (
    <aside aria-label="إعلان" className={className}>
      <AdLabel />
      <div ref={hostRef} className="min-h-[250px] w-full overflow-hidden" />
    </aside>
  );
}

export function AdsterraBannerAd({ className = "" }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useLazyAdScript(hostRef, (host) => {
    // atOptions عام يقرأه سكربت الوحدة عند تحميله، فيُضبط قبل حقنه مباشرة
    window.atOptions = {
      key: "7d7ebc1e5c3e8ec8eda424bd7dc8fce6",
      format: "iframe",
      height: 250,
      width: 300,
      params: {},
    };

    const script = document.createElement("script");
    script.dataset.cfasync = "false";
    script.src = BANNER_SCRIPT_SRC;
    host.appendChild(script);
  });

  return (
    <aside aria-label="إعلان" className={className}>
      <AdLabel />
      <div
        ref={hostRef}
        className="mx-auto flex h-[250px] w-[300px] max-w-full items-center justify-center overflow-hidden"
      />
    </aside>
  );
}
