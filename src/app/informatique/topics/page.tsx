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
  title: "تصفح مواضيع دكتوراه الإعلام الآلي | DocMath DZ",
  description:
    "تصفح مواضيع مسابقات دكتوراه الإعلام الآلي في الجزائر مع البحث والتصفية حسب الجامعة والسنة والتخصص والحلول، بقارئ PDF رسمي.",
  alternates: { canonical: "https://docmathdz.dev/informatique/topics" },
};

type SearchParams = {
  q?: string;
  university?: string;
  year?: string;
  specialty?: string;
  solutions?: string;
};

// تصفح مواضيع الإعلام الآلي — مرآة تصفح مواضيع الرياضيات:
// بحث + فلاتر جامعة/سنة/تخصص/حلول + بطاقات مواضيع.
export default async function InformatiqueTopicsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const q = (params.q ?? "").trim().toLowerCase();
  const years = Array.from(new Set(INFORMATIQUE_TOPICS.map((t) => t.year))).sort((a, b) => b - a);

  const topics = INFORMATIQUE_TOPICS.filter((topic) => {
    if (params.university && topic.university !== params.university) return false;
    if (params.year && topic.year !== Number(params.year)) return false;
    if (params.specialty && topic.specialty !== params.specialty) return false;
    if (params.solutions === "1" && !topic.hasSolution) return false;
    if (q) {
      const haystack = `${topic.title} ${topic.module} ${topic.university} ${topic.universityAr} ${topic.specialtyAr}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  }).sort((a, b) => b.year - a.year);

  const selectClass =
    "min-h-[44px] rounded-xl border bg-background px-3 py-2 text-sm outline-none transition focus:border-primary";

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <CsNav current="/informatique/topics" />
      <h1 className="text-2xl font-bold md:text-3xl">تصفح مواضيع الإعلام الآلي</h1>
      <p className="mt-2 text-muted-foreground">
        {topics.length} موضوعًا رسميًا بقارئ PDF مباشر، مصنفة حسب الجامعة والسنة والتخصص.
      </p>

      <form method="get" className="mt-6 grid gap-3 rounded-2xl border bg-card p-4 md:grid-cols-5">
        <input
          type="search"
          name="q"
          defaultValue={params.q ?? ""}
          placeholder="ابحث: قواعد بيانات، شبكات، USTHB…"
          className={`${selectClass} md:col-span-2`}
        />
        <select name="university" defaultValue={params.university ?? ""} className={selectClass} aria-label="الجامعة">
          <option value="">كل الجامعات</option>
          {INFORMATIQUE_UNIVERSITIES.map((u) => (
            <option key={u.name} value={u.name}>{u.nameAr}</option>
          ))}
        </select>
        <select name="specialty" defaultValue={params.specialty ?? ""} className={selectClass} aria-label="التخصص">
          <option value="">كل التخصصات</option>
          {INFORMATIQUE_SPECIALTIES.map((s) => (
            <option key={s.slug} value={s.slug}>{s.nameAr}</option>
          ))}
        </select>
        <select name="year" defaultValue={params.year ?? ""} className={selectClass} aria-label="السنة">
          <option value="">كل السنوات</option>
          {years.map((year) => (
            <option key={year} value={year}>{year}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="solutions" value="1" defaultChecked={params.solutions === "1"} className="h-4 w-4" />
          مع الحل فقط
        </label>
        <div className="flex gap-2 md:col-span-4">
          <button type="submit" className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground">
            تصفية
          </button>
          <Link href="/informatique/topics" className="rounded-full border px-5 py-2 text-sm transition hover:border-primary hover:text-primary">
            إعادة تعيين
          </Link>
        </div>
      </form>

      {topics.length === 0 ? (
        <p className="mt-10 rounded-2xl border bg-card p-8 text-center text-muted-foreground">
          لا مواضيع مطابقة لهذه الفلاتر بعد. جرّب توسيع البحث، فالقسم يتوسع جامعة بعد جامعة.
        </p>
      ) : (
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {topics.map((topic) => (
            <Link
              key={topic.slug}
              href={`/informatique/topics/${topic.slug}`}
              className="rounded-2xl border bg-card p-5 transition hover:border-primary hover:shadow-md"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>{topic.universityAr}</span>
                <span aria-hidden>·</span>
                <span>{topic.year}</span>
                {topic.durationMinutes && (
                  <>
                    <span aria-hidden>·</span>
                    <span>{topic.durationMinutes} دقيقة</span>
                  </>
                )}
                {topic.hasSolution && (
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 font-bold text-primary">مع الحل</span>
                )}
                <span className="rounded-full border px-2 py-0.5">ملف PDF رسمي</span>
              </div>
              <div className="mt-2 font-semibold leading-relaxed" dir="auto">{topic.title}</div>
              <div className="mt-1 text-sm text-muted-foreground">
                {topic.specialtyAr} · {topic.module}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
