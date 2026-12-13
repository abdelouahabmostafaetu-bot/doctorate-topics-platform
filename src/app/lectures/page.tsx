import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { STATIC_LECTURE_UNIVERSITIES } from "@/lib/static-lectures";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "محاضرات ودروس الماستر — DocMath DZ",
  description:
    "دروس ومحاضرات ماستر الرياضيات في الجامعات الجزائرية، مصنفة حسب الجامعة والتخصص والمقياس.",
  alternates: { canonical: "https://docmathdz.dev/lectures" },
};

// صفحة المحاضرات والدروس — ماستر فقط (M1/M2)، كل الجامعات بشعاراتها وتخصصاتها
export default async function LecturesPage() {
  const universities = await prisma.university.findMany({
    orderBy: { nameAr: "asc" },
    include: {
      lectureSpecialties: {
        where: { level: { in: ["M1", "M2"] } },
        include: {
          modules: {
            where: { level: { in: ["M1", "M2"] } },
            include: { _count: { select: { resources: true } } },
          },
        },
      },
    },
  });

  const withContent = universities
    .map((u) => {
      const specialties = u.lectureSpecialties.filter((s) => s.modules.length > 0);
      const files = specialties.reduce(
        (sum, s) => sum + s.modules.reduce((a, m) => a + m._count.resources, 0),
        0,
      );
      return { ...u, specialties, files };
    })
    .filter((u) => u.specialties.length > 0);

  const staticUnis = STATIC_LECTURE_UNIVERSITIES.filter(
    (su) => !withContent.some((u) => u.slug === su.slug),
  ).map((su) => ({
    id: `static-${su.slug}`,
    slug: su.slug,
    nameAr: su.nameAr,
    city: su.city,
    logoUrl: su.logoUrl,
    specialties: su.specialties,
    files: su.specialties.reduce(
      (sum, s) => sum + s.modules.reduce((a, m) => a + m.files.length, 0),
      0,
    ),
  }));
  const all = [...withContent, ...staticUnis].sort((a, b) =>
    a.nameAr.localeCompare(b.nameAr, "ar"),
  );

  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <header className="flex flex-col items-center text-center">
        <p className="text-[11px] font-medium tracking-[0.18em] text-primary/80">
          LECTURES
        </p>
        <h1 className="mt-1.5 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          محاضرات ودروس الماستر
        </h1>
        <p className="mx-auto mt-2 max-w-md text-[11px] leading-6 text-muted-foreground">
          دروس ماستر الرياضيات في الجامعات الجزائرية — اختر جامعتك ثم التخصص
          والمقياس وحمّل الدروس والأعمال الموجهة.
        </p>
        <span className="mt-5 h-px w-16 bg-gradient-to-l from-transparent via-primary/40 to-transparent" />
      </header>

      {all.length > 0 ? (
        <ul className="mt-10 grid gap-3 sm:grid-cols-2">
          {all.map((u) => (
            <li key={u.id}>
              <Link
                href={`/lectures/${u.slug}`}
                className="flex items-center gap-3 rounded-xl border border-border/50 px-4 py-3.5 transition-colors hover:border-primary/50"
              >
                {u.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={u.logoUrl}
                    alt={u.nameAr}
                    className="h-11 w-11 shrink-0 rounded-lg object-contain"
                  />
                ) : (
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-semibold text-primary">
                    {u.nameAr.slice(0, 1)}
                  </span>
                )}
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-medium text-foreground">
                    {u.nameAr}
                  </span>
                  <span className="block text-[10px] text-muted-foreground/80">
                    {u.specialties.length} تخصص · {u.files} ملف
                    {u.city ? ` · ${u.city}` : ""}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-14 text-center text-[11px] text-muted-foreground">
          قسم المحاضرات قيد التجهيز — عُد إلينا قريبًا
        </p>
      )}
    </main>
  );
}
