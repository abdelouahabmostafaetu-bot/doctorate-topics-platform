import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { STATIC_LECTURE_UNIVERSITIES } from "@/lib/static-lectures";

export const dynamic = "force-dynamic";

async function getSpecialty(slug: string, specialtySlug: string) {
  const university = await prisma.university.findUnique({ where: { slug } });
  if (!university) {
    const su = STATIC_LECTURE_UNIVERSITIES.find((x) => x.slug === slug);
    const ss = su?.specialties.find((x) => x.slug === specialtySlug);
    if (!su || !ss) return null;
    return {
      university: { nameAr: su.nameAr },
      specialty: {
        name: ss.name,
        level: ss.level,
        modules: ss.modules.map((m) => ({
          id: m.slug,
          name: m.name,
          slug: m.slug,
          semester: m.semester,
          _count: { resources: m.files.length },
        })),
      },
    };
  }
  const specialty = await prisma.lectureSpecialty.findFirst({
    where: {
      universityId: university.id,
      slug: specialtySlug,
      level: { in: ["M1", "M2"] },
    },
    include: {
      modules: {
        where: { level: { in: ["M1", "M2"] } },
        orderBy: [{ semester: "asc" }, { name: "asc" }],
        include: { _count: { select: { resources: true } } },
      },
    },
  });
  if (!specialty) return null;
  return { university, specialty };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; specialty: string }>;
}) {
  const { slug, specialty } = await params;
  const data = await getSpecialty(slug, specialty);
  if (!data) return {};
  return {
    title: `مقاييس ${data.specialty.name} — ${data.university.nameAr} — DocMath DZ`,
    description: `مقاييس تخصص ${data.specialty.name} في ${data.university.nameAr} ودروس كل مقياس.`,
    alternates: {
      canonical: `https://docmathdz.dev/lectures/${slug}/${specialty}`,
    },
  };
}

// صفحة تخصص — مقاييسه، والضغط على مقياس يفتح ملفاته وروابطه
export default async function SpecialtyLecturesPage({
  params,
}: {
  params: Promise<{ slug: string; specialty: string }>;
}) {
  const { slug, specialty: specialtySlug } = await params;
  const data = await getSpecialty(slug, specialtySlug);
  if (!data) notFound();
  const { university, specialty } = data;

  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <Link
        href={`/lectures/${slug}`}
        className="text-[11px] text-muted-foreground transition-colors hover:text-primary"
      >
        ← {university.nameAr}
      </Link>

      <header className="mt-6">
        <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          {specialty.name}
        </h1>
        <p className="mt-1 text-[11px] text-muted-foreground">
          {university.nameAr} ·{" "}
          {specialty.level === "M1" ? "ماستر 1" : "ماستر 2"}
        </p>
      </header>

      {specialty.modules.length > 0 ? (
        <ul className="mt-10 divide-y divide-border/40">
          {specialty.modules.map((m) => (
            <li key={m.id}>
              <Link
                href={`/lectures/${slug}/${specialtySlug}/${m.slug}`}
                className="group flex items-baseline justify-between gap-4 py-3.5"
              >
                <span className="min-w-0 text-[13px] font-medium text-foreground transition-colors group-hover:text-primary">
                  {m.name}
                </span>
                <span className="shrink-0 text-[10px] text-muted-foreground/80">
                  السداسي {m.semester} · {m._count.resources} ملف
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-14 text-center text-[11px] text-muted-foreground">
          لا مقاييس مضافة لهذا التخصص بعد
        </p>
      )}
    </main>
  );
}
