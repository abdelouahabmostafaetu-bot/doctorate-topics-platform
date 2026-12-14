import Link from "next/link";
import type { Metadata } from "next";
import { CsNav } from "@/components/informatique/cs-nav";
import {
  INFORMATIQUE_TOPICS,
  INFORMATIQUE_UNIVERSITIES,
} from "@/lib/static-informatique-topics";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "جامعات الإعلام الآلي — مواضيع الدكتوراه | DocMath DZ",
  description:
    "جامعات جزائرية تتوفر مواضيع مسابقات دكتوراه الإعلام الآلي الخاصة بها في DocMath DZ، مصنفة حسب الجامعة والسنة والتخصص.",
  alternates: { canonical: "https://docmathdz.dev/informatique/universities" },
};

export default function InformatiqueUniversitiesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <CsNav current="/informatique/universities" />
      <h1 className="text-2xl font-bold md:text-3xl">جامعات الإعلام الآلي</h1>
      <p className="mt-2 text-muted-foreground">
        اختر جامعة لعرض مواضيع مسابقات دكتوراه الإعلام الآلي الخاصة بها. القسم
        تجريبي ويتوسع جامعة بعد جامعة من مصادر رسمية.
      </p>
      <div className="mt-6 grid gap-3 md:grid-cols-2">
        {INFORMATIQUE_UNIVERSITIES.map((university) => {
          const topics = INFORMATIQUE_TOPICS.filter((t) => t.university === university.name);
          const years = Array.from(new Set(topics.map((t) => t.year))).sort((a, b) => b - a);
          return (
            <Link
              key={university.name}
              href={`/informatique/topics?university=${encodeURIComponent(university.name)}`}
              className="rounded-2xl border bg-card p-5 transition hover:border-primary hover:shadow-md"
            >
              <div className="font-bold">{university.nameAr}</div>
              <div className="mt-1 text-sm text-muted-foreground" dir="ltr">{university.name}</div>
              <div className="mt-3 text-sm text-primary">
                {topics.length} موضوع · سنوات {years.join("، ")}
              </div>
            </Link>
          );
        })}
      </div>
      <p className="mt-8 text-center text-sm text-muted-foreground">
        جامعتك غير موجودة بعد؟{" "}
        <Link href="/informatique/news" className="text-primary hover:underline">تابع إعلانات مسابقات الإعلام الآلي</Link>
        {" "}أو عد إلى{" "}
        <Link href="/" className="text-primary hover:underline">قسم الرياضيات</Link>.
      </p>
    </div>
  );
}
