import type { Metadata } from "next";
import { CsNav } from "@/components/informatique/cs-nav";
import { INFORMATIQUE_LECTURES } from "@/lib/informatique-content";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "دروس ومحاضرات الإعلام الآلي | DocMath DZ",
  description:
    "دروس ومحاضرات الماستر في الإعلام الآلي بالجامعات الجزائرية للتحضير لمسابقات الدكتوراه.",
  alternates: { canonical: "https://docmathdz.dev/informatique/lectures" },
};

export default function InformatiqueLecturesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10" dir="rtl">
      <CsNav current="/informatique/lectures" />
      <h1 className="text-2xl font-bold md:text-3xl">
        📖 دروس ومحاضرات الإعلام الآلي
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        محاضرات ومطبوعات الماستر الخاصة بتخصصات الإعلام الآلي فقط — منفصلة تمامًا
        عن محاضرات الرياضيات.
      </p>

      {INFORMATIQUE_LECTURES.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed bg-card p-8 text-center">
          <p className="text-base font-semibold">
            قسم محاضرات الإعلام الآلي قيد التجهيز
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            ستُضاف هنا مطبوعات ودروس الماستر الرسمية في الخوارزميات، قواعد
            البيانات، الشبكات، الذكاء الاصطناعي، والأنظمة الموزعة.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {INFORMATIQUE_LECTURES.map((lec) => (
            <article key={lec.id} className="rounded-2xl border bg-card p-5">
              <div className="text-xs text-muted-foreground">
                🏛️ {lec.university} · {lec.module}
              </div>
              <h2 className="mt-1 font-bold">{lec.title}</h2>
              <a
                href={lec.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex text-xs font-semibold text-primary hover:underline"
              >
                فتح المحاضرة ↗
              </a>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
