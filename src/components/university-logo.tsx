"use client";

import { useState } from "react";
import { Building2 } from "lucide-react";

export function UniversityLogo({
  src,
  alt,
  boxClass,
  fallbackClass,
  iconClass,
}: {
  src: string;
  alt: string;
  boxClass: string;
  fallbackClass: string;
  iconClass: string;
}) {
  const [failed, setFailed] = useState(false);

  const effectiveSrc = /^https?:\/\//i.test(src)
    ? "/api/logo?u=" + encodeURIComponent(src)
    : src;

  if (failed) {
    return (
      <span className={fallbackClass}>
        <Building2 className={iconClass} />
      </span>
    );
  }

  return (
    <span className={boxClass}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={effectiveSrc}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        className="h-full w-full object-contain p-0.5"
        onError={() => setFailed(true)}
      />
    </span>
  );
}
