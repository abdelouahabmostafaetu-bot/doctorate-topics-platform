import type { Metadata } from "next";
import type { ReactNode } from "react";

// قسم الإعلام الآلي: متاح بالرابط المباشر بعد تسجيل الدخول،
// ويبقى خارج فهرسة محركات البحث (noindex + robots disallow).
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function InformatiqueLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
