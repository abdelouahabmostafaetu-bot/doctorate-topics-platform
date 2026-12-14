import Link from "next/link";
import type { Metadata } from "next";
import { CsNav } from "@/components/informatique/cs-nav";
import {
  INFORMATIQUE_SPECIALTIES,
  INFORMATIQUE_TOPICS,
  INFORMATIQUE_UNIVERSITIES,
} from "@/lib/static-informatique-topics";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "الإعلام الآلي — مواضيع مسابقات الدكتوراه في الجزائر | DocMath DZ",
  description:
    "قسم الإعلام الآلي داخل DocMath DZ: مواضيع مسابقات دكتوراه الإعلام الآلي في الجزائر بقارئ PDF رسمي، مصنفة حسب الجامعة والسنة والتخصص، مع الحلول حيث توفرت.",
  alternates: { canonical: "https://docmathdz.dev/informatique" },
};

// الصفحة الرئيسية لقسم الإعلام الآلي — مرآة الصفحة الرئيسية لـ DocMath DZ
// لكن محتواها إعلام آلي: بطل، إحصاءات، تخصصات، جامعات، أحدث المواضيع.
export default function InformatiqueHomePage() {
  const latest = [...INFORMATIQUE_TOPICS].sort((a, b) => b.year - a.year).slice(0, 4);
  const withSolutions = INFORMATIQUE_TOPICS.filter((t) => t.hasSolution).length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <CsNav current="/informatique" />

      <section className="text-center">
        <p className="text-sm font-medium text-primary">قسم جديد داخل DocMath DZ</p>
        <h1 className="mt-2 text-3xl font-bold leading-relaxed md:text-4xl">
          أرشيف مواضيع <span className="text-primary">دكتوراه الإعلام الآلي</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
          مواضيع مسابقات الالتحاق بالدكتوراه في الإعلام الآلي بالجزائر — ملفات PDF
          رسمية من مواقع الجامعات بقارئ مباشر، مع بحث وتصفية حسب الجامعة والسنة
          والتخصص، والحلول النموذجية حيث توفرت.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link href="/informatique/topics" className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
            تصفّح مواضيع الإعلام الآلي
          </Link>
          <Link href="/dz-news" className="rounded-full border px-5 py-2.5 text-sm transition hover:border-primary hover:text-primary">
            إعلانات المسابقات
          </Link>
          <Link href="/lectures" className="rounded-full border px-5 py-2.5 text-sm transition hover:border-primary hover:text-primary">
            دروس الماستر
          </Link>
        </div>
      </section>

      <section aria-label="إحصاءات القسم" className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { value: INFORMATIQUE_TOPICS.length, label: "موضوعًا رسميًا" },
          { value: withSolutions, label: "مع الحل النموذجي" },
          { value: INFORMATIQUE_UNIVERSITIES.length, label: "جامعة" },
          { value: INFORMATIQUE_SPECIALTIES.length, label: "تخصصًا" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border bg-card p-5 text-center">
            <div className="text-3xl font-bold text-primary">{stat.value}</div>
            <div className="mt-1 text-sm text-muted-foreground">{stat.label}</div>
          </div>
        ))}
      </section>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        عينة تجريبية أولى من مصادر جامعية رسمية، وتتوسع جامعة بعد جامعة.
      </p>

      <section className="mt-12">
        <h2 className="text-xl font-bold">التخصصات</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-4">
          {INFORMATIQUE_SPECIALTIES.map((specialty) => {
            const count = INFORMATIQUE_TOPICS.filter((t) => t.specialty === specialty.slug).length;
            return (
              <Link
                key={specialty.slug}
                href={`/informatique/topics?specialty=${specialty.slug}`}
                className="rounded-2xl border bg-card p-4 transition hover:border-primary hover:shadow-md"
              >
                <div className="font-semibold">{specialty.nameAr}</div>
                <div className="mt-1 text-xs text-muted-foreground" dir="ltr">{specialty.name}</div>
                <div className="mt-2 text-xs text-primary">{count > 0 ? `${count} موضوع` : "قريبًا"}</div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mt-12">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">أحدث المواضيع</h2>
          <Link href="/informatique/topics" className="text-sm text-primary hover:underline">كل المواضيع ←</Link>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {latest.map((topic) => (
            <Link key={topic.slug} href={`/informatique/topics/${topic.slug}`} className="rounded-2xl border bg-card p-5 transition hover:border-primary hover:shadow-md">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>{topic.universityAr}</span><span aria-hidden>·</span><span>{topic.year}</span>
                {topic.hasSolution && <span className="rounded-full bg-primary/10 px-2 py-0.5 font-bold text-primary">مع الحل</span>}
              </div>
              <div className="mt-2 font-semibold leading-relaxed">{topic.module}</div>
              <div className="mt-1 text-sm text-muted-foreground">{topic.specialtyAr}</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-bold">الجامعات</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {INFORMATIQUE_UNIVERSITIES.map((university) => (
            <Link
              key={university.name}
              href={`/informatique/topics?university=${encodeURIComponent(university.name)}`}
              className="rounded-full border px-4 py-2 text-sm transition hover:border-primary hover:text-primary"
            >
              {university.nameAr}
            </Link>
          ))}
          <Link href="/informatique/universities" className="rounded-full border border-dashed px-4 py-2 text-sm text-muted-foreground transition hover:border-primary hover:text-primary">
            كل الجامعات ←
          </Link>
        </div>
      </section>

      <section className="mt-12 rounded-2xl border bg-card p-6 text-center">
        <h2 className="text-lg font-bold">مسابقات قادمة وإعلانات</h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
          إعلانات مسابقات الدكتوراه ومواعيدها وقوائم المقبولين تجدها في قسم
          إعلانات DocMath DZ، ودروس الماستر في قسم المحاضرات والمكتبة.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Link href="/dz-news" className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">إعلانات المسابقات</Link>
          <Link href="/library" className="rounded-full border px-5 py-2.5 text-sm transition hover:border-primary hover:text-primary">المكتبة</Link>
          <Link href="/" className="rounded-full border px-5 py-2.5 text-sm transition hover:border-primary hover:text-primary">قسم الرياضيات</Link>
        </div>
      </section>
    </div>
  );
}
