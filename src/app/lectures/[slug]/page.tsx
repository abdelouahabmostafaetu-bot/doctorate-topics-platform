import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { STATIC_LECTURE_UNIVERSITIES } from "@/lib/static-lectures";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const university = await prisma.university.findUnique({ where: { slug } });
  if (!university) return {};
  return {
    title: `تخصصات ماستر ${university.nameAr} — DocMath DZ`,
    description: `تخصصات ماستر الرياضيات في ${university.nameAr} ودروس كل تخصص ومقاييسه.`,
    alternates: { canonical: `https://docmathdz.dev/lectures/${slug}` },
  };
}

// صفحة جامعة داخل قسم المحاضرات — تخصصات الماستر فقط، والضغط على تخصص يفتح مقاييسه
export default async function UniversityLecturesPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const university = await prisma.university.findUnique({
    where: { slug },
    include: {
      lectureSpecialties: {
        where: { level: { in: ["M1", "M2"] } },
        orderBy: [{ level: "asc" }, { name: "asc" }],
        include: {
          modules: {
            where: { level: { in: ["M1", "M2"] } },
            include: { _count: { select: { resources: true } } },
          },
        },
      },
    },
  });
  if (!university) {
    const su = STATIC_LECTURE_UNIVERSITIES.find((x) => x.slug === slug);
    if (!su) notFound();
    return (
      <main className="mx-auto max-w-3xl px-5 py-10">
        <Link href="/lectures" className="text-[11px] text-muted-foreground transition-colors hover:text-primary">
          ← كل الجامعات
        </Link>
        <header className="mt-6">
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">{su.nameAr}</h1>
          <p className="mt-1 text-[11px] text-muted-foreground">تخصصات الماستر · {su.city}</p>
        </header>
        <ul className="mt-10 grid gap-3 sm:grid-cols-2">
          {su.specialties.map((s) => (
            <li key={s.slug}>
              <Link href={`/lectures/${slug}/${s.slug}`} className="block rounded-xl border border-border/50 px-4 py-3.5 transition-colors hover:border-primary/50">
                <span className="block text-[13px] font-medium text-foreground">{s.name}</span>
                <span className="mt-1 block text-[10px] text-muted-foreground/80">
                  {s.level === "M1" ? "ماستر 1" : "ماستر 2"} · {s.modules.length} مقياس ·{" "}
                  {s.modules.reduce((a, m) => a + m.files.length, 0)} ملف
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    );
  }

  const specialties = university.lectureSpecialties
    .map((s) => ({
      ...s,
      files: s.modules.reduce((a, m) => a + m._count.resources, 0),
    }))
    .filter((s) => s.modules.length > 0);

  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <Link
        href="/lectures"
        className="text-[11px] text-muted-foreground transition-colors hover:text-primary"
      >
        ← كل الجامعات
      </Link>

      <header className="mt-6 flex items-center gap-4">
        {university.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={university.logoUrl}
            alt={university.nameAr}
            className="h-16 w-16 shrink-0 rounded-xl object-contain"
          />
        ) : (
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-xl font-semibold text-primary">
            {university.nameAr.slice(0, 1)}
          </span>
        )}
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            {university.nameAr}
          </h1>
          <p className="mt-1 text-[11px] text-muted-foreground">
            تخصصات الماستر
            {university.city ? ` · ${university.city}` : ""}
          </p>
        </div>
      </header>

      {specialties.length > 0 ? (
        <ul className="mt-10 grid gap-3 sm:grid-cols-2">
          {specialties.map((s) => (
            <li key={s.id}>
              <Link
                href={`/lectures/${slug}/${s.slug}`}
                className="block rounded-xl border border-border/50 px-4 py-3.5 transition-colors hover:border-primary/50"
              >
                <span className="block text-[13px] font-medium text-foreground">
                  {s.name}
                </span>
                <span className="mt-1 block text-[10px] text-muted-foreground/80">
                  {s.level === "M1" ? "ماستر 1" : "ماستر 2"} ·{" "}
                  {s.modules.length} مقياس · {s.files} ملف
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-14 text-center text-[11px] text-muted-foreground">
          لا تخصصات ماستر مضافة لهذه الجامعة بعد
        </p>
      )}
    </main>
  );
}
